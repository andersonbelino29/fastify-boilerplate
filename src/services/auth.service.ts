import { Role, TokenType } from "@prisma/client";
import { FastifyInstance } from "fastify";

import {
  RegisterUserSchemaTypeDto,
  LoginSchemaTypeDto,
  UserAuthResponseSchemaDto,
} from "@/schema/auth.schema";

import { getFrontEndAppHostUrl } from "@/utils/environment.utils";
import { createAppError } from "@/utils/error.utils";
import { comparePassword, hashPassword } from "@/utils/hash.utils";
import { generateToken } from "@/utils/token.utils";

import { BaseService } from "./base.service";
// import { MailerService } from "./mailer.service";
import { MailerService } from "./nodemailer.service";
import { SessionService } from "./session.service";
import { UserService } from "./user.service";
import { UserTokenService } from "./userToken.service";
import { AppError } from "@/types/common.types";
import { generateEmailTemplate } from "@/template/authEmailTemplates";
import { resetPassword, emailVerification } from "@/config/emailConfigs";

export class AuthService extends BaseService {
  private readonly MailerService: MailerService;
  private readonly UserTokenService: UserTokenService;
  private readonly UserService: UserService;
  private readonly SessionService: SessionService;

  constructor() {
    super();
    this.MailerService = new MailerService();
    this.UserTokenService = new UserTokenService();
    this.UserService = new UserService();
    this.SessionService = new SessionService();
  }

  // Reusable private method to generate & store tokens
  private async generateTokensAndCreateSession(
    user: { id: string; email: string; role: Role | null },
    server: FastifyInstance
  ) {
    const accessToken = server.generateAccessToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });
    const refreshToken = server.generateRefreshToken({ id: user.id });

    await this.SessionService.createSession({ userId: user.id, refreshToken });

    return { accessToken, refreshToken };
  }

  //#region register user, login, logout
  public registerUser = async (userData: RegisterUserSchemaTypeDto, server: FastifyInstance) => {
    try {
      const user = await this.UserService.createUser(userData);

      const { accessToken, refreshToken } = await this.generateTokensAndCreateSession(
        { id: user.id, email: user.email, role: user.role },
        server
      );

      return {
        accessToken,
        refreshToken,
        user: {
          id: user?.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
        },
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw createAppError({
        statusCode: 500,
        message: "Failed to register user.",
        code: "AUTH_FAILED_TO_REGISTER_USER",
      });
    }
  };

  public loginUser = async (userData: LoginSchemaTypeDto, server: FastifyInstance) => {
    const { email, password } = userData;
    const user = await this.UserService.getUserByEmail(email);

    if (!user || !(await comparePassword(password, user.password))) {
      throw createAppError({
        statusCode: 401,
        message: "Email and password don’t match. Try again or reset your password.",
        code: "AUTH_INVALID_CREDENTIALS",
      });
    }

    const { accessToken, refreshToken } = await this.generateTokensAndCreateSession(
      { id: user.id, email: user.email, role: user.role },
      server
    );

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        emailVerifiedAt: user.emailVerifiedAt,
      },
    };
  };

  public logout = async (refreshToken: string) => {
    const session = await this.SessionService.getSessionByRefreshToken(refreshToken);

    if (!session) {
      throw createAppError({
        statusCode: 401,
        message: "Invalid or expired refresh token.",
        code: "AUTH_INVALID_REFRESH_TOKEN",
      });
    }

    await this.SessionService.deleteSession(session.id);

    return { message: "Logged out successfully" };
  };
  //#endregion

  //#region access token handling (verifyToken, refreshAccessTokenService, createEmailVerificationToken, verifyEmailToken)
  public refreshAccessTokenService = async (refreshToken: string, server: FastifyInstance) => {
    const decoded = server.verifyRefreshToken(refreshToken);

    if (!decoded) {
      throw createAppError({
        statusCode: 401,
        message: "Invalid refresh token",
        code: "AUTH_INVALID_REFRESH_TOKEN",
      });
    }

    // Find session in DB
    const session = await this.SessionService.getSessionByRefreshToken(refreshToken);

    if (!session || !session.isActive || new Date() > session.expiresAt) {
      throw createAppError({
        statusCode: 403,
        message: "Session expired or invalid",
        code: "AUTH_SESSION_EXPIRED_OR_INVALID",
      });
    }

    // Generate new access token
    const accessToken = server.generateAccessToken({
      id: session.user.id,
      email: session.user.email,
      role: session.user.role,
    });

    return { accessToken };
  };
  //#endregion

  //#region common handling for email and password verification
  /**
   * Verifies a token
   * @param token Token
   * @param tokenType Token type
   * @returns Token record
   * @description This function is used to verify a token
   */
  private verifyToken = async (token: string, tokenType: TokenType) => {
    const tokenRecord = await this.UserTokenService.getUserToken(token);

    if (!tokenRecord || tokenRecord.tokenType !== tokenType) {
      throw createAppError({
        statusCode: 498,
        message: "Invalid token.",
        code: "AUTH_INVALID_TOKEN",
      });
    }
    if (tokenRecord.expiresAt < new Date()) {
      throw createAppError({
        statusCode: 401,
        message: "Token is Expired.",
        code: "AUTH_TOKEN_EXPIRED",
      });
    }
    if (tokenRecord.used) {
      throw createAppError({
        statusCode: 403,
        message: "Token is Used.",
        code: "AUTH_TOKEN_USED",
      });
    }

    return tokenRecord;
  };

  /**
   * Refreshes a token
   * @param token Token
   * @returns Token record
   * @description This function is used to refresh a token
   */
  public refreshToken = async (token: string) => {
    const tokenRecord = await this.UserTokenService.getUserToken(token);

    // Not found the token
    if (!tokenRecord) {
      throw createAppError({
        statusCode: 498,
        message: "Invalid token.",
        code: "AUTH_INVALID_TOKEN",
      });
    }

    // check Token is expired or not
    if (tokenRecord.expiresAt > new Date()) {
      throw createAppError({
        statusCode: 401,
        message: "Token is not Expired.",
        code: "AUTH_TOKEN_NOT_EXPIRED",
      });
    }

    // check Token is used or not
    if (tokenRecord.used || tokenRecord.expiresAt > new Date()) {
      throw createAppError({
        statusCode: 403,
        message: "Token is Used.",
        code: "AUTH_TOKEN_USED",
      });
    }

    const newToken = await this.createEmailVerificationToken(
      tokenRecord.user.id,
      TokenType.email_verification
    );

    await this.sendVerificationEmail({
      userId: tokenRecord.user.id,
      email: tokenRecord.user.email,
      token: newToken,
      tokenType: TokenType.email_verification,
      firstName: tokenRecord.user.firstName,
      lastName: tokenRecord.user.lastName,
    });
  };

  /**
   * Gets the token expiry information for a user
   * @param userId User ID
   * @param tokenType Token type
   * @returns Token expiry information
   */
  public getTokenExpiryInfoByUser = async (userId: string, tokenType: TokenType) => {
    const user = await this.UserService.getTokenExpiryInfoByUser(userId, tokenType);

    if (!user) {
      throw createAppError({
        statusCode: 404,
        message: "User not found.",
        code: "AUTH_USER_NOT_FOUND",
      });
    }

    if (user && user.UserTokens.length === 0) {
      throw createAppError({
        statusCode: 400,
        message: "Active token not found for this user.",
        code: "AUTH_INVALID_TOKEN",
      });
    }

    if (!user.isActive) {
      throw createAppError({
        statusCode: 400,
        message: "User is not active at this moment.",
        code: "AUTH_USER_NOT_ACTIVE",
      });
    }

    const tokenRecord = user.UserTokens[0];

    return {
      message: "User email verification info fetched successfully",
      data: {
        user: {
          email: user.email,
          emailVerifiedAt: user.emailVerifiedAt,
        },
        expiresAt: tokenRecord.expiresAt,
        used: tokenRecord.used,
      },
    };
  };
  // #endregion

  //#region email verification token handling (createEmailVerificationToken, verifyEmailToken)
  /**
   * Creates a new email verification token for the user
   * @param userId User ID
   * @returns Token
   * @description This function is used to create a new email verification token for the user
   */
  public createEmailVerificationToken = async (userId: string, tokenType: TokenType) => {
    const token = generateToken();

    await this.UserTokenService.updateUserTokenUsedByUserId(userId, tokenType);

    await this.UserTokenService.createUserToken(token, userId, tokenType);

    return token;
  };

  /**
   * Verifies an email token
   * @param token Token
   * @description This function is used to verify an email token
   */
  public verifyEmailToken = async (token: string) => {
    const tokenRecord = await this.verifyToken(token, TokenType.email_verification);

    await this.UserService.updateUserEmailVerifiedAt(tokenRecord.userId);

    await this.UserTokenService.updateUserTokenUsedByToken(token);
  };

  /**
   * Sends a verification email to the user
   * @param userData User data
   * @description This function is used to send a verification email to the user
   */
  public sendVerificationEmail = async (userData: UserAuthResponseSchemaDto) => {
    const hostUrl = getFrontEndAppHostUrl();
    const verifyUrl = `${hostUrl}/auth/verify-email?token=${userData.token}`;

    const content = {
      to: userData.email,
      from: process.env.DEFAULT_FROM,
      subject: "Email Verification",
      html: generateEmailTemplate({
        // html is required for Nodemailer emails
        ...emailVerification,
        firstName: userData.firstName,
        lastName: userData.lastName,
        link: verifyUrl,
      }),
      // dynamicTemplateData: {             // Required for SendGrid
      //   firstName: userData.firstName,
      //   lastName: userData.lastName,
      //   email: userData.email,
      //   link: verifyUrl,
      // },
      // templateId: this.MailerService.sendGridEmailTemplate.emailVerification.templateId,           // templateId required for sendgrid
    };

    await this.MailerService.sendEmail(content);
  };
  //#endregion

  //#region reset password handling (resetPassword, confirmResetPassword, verifyResetPasswordToken)
  /**
   * Sends a reset password email to the user
   * @param userData User data
   * @description This function is used to send a reset password email to the user
   */
  public sendResetPasswordEmail = async (userData: UserAuthResponseSchemaDto) => {
    const hostUrl = getFrontEndAppHostUrl();
    const verifyUrl = `${hostUrl}/auth/reset-password?token=${userData.token}`;

    const content = {
      to: userData.email,
      from: process.env.DEFAULT_FROM,
      subject: "Reset Password",
      html: generateEmailTemplate({
        // html is required for Nodemailer emails
        ...resetPassword,
        firstName: userData.firstName,
        lastName: userData.lastName,
        link: verifyUrl,
      }),
      // dynamicTemplateData: {               // Required for SendGrid
      //   firstName: userData.firstName,
      //   lastName: userData.lastName,
      //   email: userData.email,
      //   link: verifyUrl,
      // },
      // templateId: this.MailerService.sendGridEmailTemplate.passwordReset.templateId,                         // templateId required for sendgrid
    };

    await this.MailerService.sendEmail(content);
  };

  /**
   * Resets a password
   * @param userEmail User email
   * @returns User
   * @description This function is used to reset a password request token
   */
  public resetPasswordRequestToken = async (userEmail: string) => {
    const user = await this.UserService.getUserByEmail(userEmail);

    if (!user) {
      throw createAppError({
        statusCode: 404,
        message: "User not found.",
        code: "AUTH_USER_NOT_FOUND",
      });
    }

    if (!user.isActive) {
      throw createAppError({
        statusCode: 400,
        message: "User is not active at this moment.",
        code: "AUTH_USER_NOT_ACTIVE",
      });
    }

    if (!user.emailVerifiedAt) {
      throw createAppError({
        statusCode: 400,
        message: "User is not verified at this moment.",
        code: "AUTH_EMAIL_NOT_VERIFIED",
      });
    }

    const reset_token = generateToken();

    await this.UserTokenService.createUserToken(reset_token, user.id, TokenType.password_reset);

    return { user, reset_token };
  };

  /**
   * Confirms a reset password
   * @param token Token
   * @param password Password
   * @description This function is used to set a new password based on the reset token
   */
  public resetPassword = async (token: string, password: string) => {
    const tokenRecord = await this.verifyToken(token, TokenType.password_reset);
    const hashedPassword = await hashPassword(password);

    await this.UserService.updateUserPasswordByID(tokenRecord.userId, hashedPassword);

    await this.UserTokenService.updateUserTokenUsedByToken(token);
  };

  /**
   * Verifies a reset password token
   * @param token Token
   * @description This function is used to verify a reset password token
   */
  public verifyResetPasswordToken = async (token: string) => {
    await this.verifyToken(token, TokenType.password_reset);
  };
  //#endregion
}
