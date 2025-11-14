import { Role, TokenType } from "@prisma/client";
import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";

import {
  RegisterUserSchemaTypeDto,
  LoginSchemaTypeDto,
  EmailRequestSchemaDto,
  TokenRequestSchemaDto,
  UpdatePasswordBodySchemaDto,
  UserIdRequestSchemaDto,
} from "@/schema/auth.schema";
import { SuccessResponseDto } from "@/schema/common.schema";

import { AuthService } from "@/services/auth.service";
import { UserService } from "@/services/user.service";

import { createAppError } from "@/utils/error.utils";

import { JwtPayload } from "@/types";
import { setRefreshTokenCookie } from "@/utils/cookie.utils";
import { BaseController } from "./base.controller";

export class AuthController extends BaseController {
  private readonly AuthService: AuthService;
  private readonly UserService: UserService;

  constructor() {
    super();
    this.AuthService = new AuthService();
    this.UserService = new UserService();
  }

  //#region user (register user, login, logout)
  public registerUserHandler = async (req: FastifyRequest, res: FastifyReply) => {
    return this.handleRequest<SuccessResponseDto>(
      req,
      res,
      async (): Promise<SuccessResponseDto> => {
        const signupPayload = req.body as RegisterUserSchemaTypeDto;

        const result = await this.AuthService.registerUser(signupPayload, req.server);

        // Set HttpOnly secure cookie
        setRefreshTokenCookie(req, res, result.refreshToken);

        // create token for user email verification and save in UserTokens table
        const token = await this.AuthService.createEmailVerificationToken(
          result.user.id,
          TokenType.email_verification
        );

        // send email for email verification
        await this.AuthService.sendVerificationEmail({
          userId: result.user.id,
          email: result.user.email,
          token: token,
          firstName: result.user.firstName,
          lastName: result.user.lastName,
          tokenType: TokenType.email_verification,
        });

        return {
          message: "User registered successfully",
          data: result,
          statusCode: 201,
        };
      }
    );
  };

  public loginHandler = async (req: FastifyRequest, res: FastifyReply) => {
    return this.handleRequest<SuccessResponseDto>(
      req,
      res,
      async (): Promise<SuccessResponseDto> => {
        const loginPayload = req.body as LoginSchemaTypeDto;
        const result = await this.AuthService.loginUser(loginPayload, req.server);

        // Set HttpOnly secure cookie
        setRefreshTokenCookie(req, res, result.refreshToken);

        return { data: result, message: "User logged in successfully" };
      }
    );
  };

  public logoutHandler = async (req: FastifyRequest, res: FastifyReply) => {
    return this.handleRequest<SuccessResponseDto>(
      req,
      res,
      async (): Promise<SuccessResponseDto> => {
        const { valid, value: refreshToken } = req.unsignCookie(req.cookies.refreshToken || "");

        if (!valid || !refreshToken) {
          throw createAppError({
            statusCode: 401,
            message: "Invalid or missing refresh token",
            code: "AUTH_INVALID_REFRESH_TOKEN",
          });
        }

        const result = await this.AuthService.logout(refreshToken);

        // Clear cookie
        res.clearCookie("refreshToken", { path: "/" });

        return { data: result };
      }
    );
  };
  //#endregion

  //#region token handling (refreshAccessTokenHandler, refreshTokenHandler)
  public refreshAccessTokenHandler = async (req: FastifyRequest, res: FastifyReply) => {
    return this.handleRequest<SuccessResponseDto>(
      req,
      res,
      async (): Promise<SuccessResponseDto> => {
        const { valid, value: refreshToken } = req.unsignCookie(req.cookies.refreshToken || "");

        if (!valid || !refreshToken) {
          throw createAppError({
            statusCode: 401,
            message: "Invalid or missing refresh token",
            code: "AUTH_INVALID_REFRESH_TOKEN",
          });
        }
        const { accessToken } = await this.AuthService.refreshAccessTokenService(
          refreshToken,
          req.server
        );

        return { data: { accessToken }, message: "Access token refreshed" };
      }
    );
  };

  public emailVerifyResendHandler = async (
    req: FastifyRequest,
    res: FastifyReply
  ): Promise<FastifyReply> => {
    return this.handleRequest<SuccessResponseDto>(
      req,
      res,
      async (): Promise<SuccessResponseDto> => {
        const tokenRequestSchemaDto = req.query as TokenRequestSchemaDto;

        const { token } = tokenRequestSchemaDto;

        await this.AuthService.refreshToken(token);

        return {
          message: "Token refreshed successfully. A new verification email has been sent.",
        };
      }
    );
  };
  //#endregion

  //#region email verification handling
  public emailVerificationInfoHandler = async (
    req: FastifyRequest,
    res: FastifyReply
  ): Promise<FastifyReply> => {
    return this.handleRequest<SuccessResponseDto>(
      req,
      res,
      async (): Promise<SuccessResponseDto> => {
        const emailVerificationTokenInfoSchemaDto = req.query as UserIdRequestSchemaDto;
        const { userId } = emailVerificationTokenInfoSchemaDto;

        if (!userId) {
          throw createAppError({
            statusCode: 404,
            message: "User not found",
            code: "AUTH_USER_NOT_FOUND",
          });
        }

        const data = await this.AuthService.getTokenExpiryInfoByUser(
          userId,
          TokenType.email_verification
        );

        return {
          ...data,
        };
      }
    );
  };

  public emailVerifyRequestHandler = async (
    req: FastifyRequest,
    res: FastifyReply
  ): Promise<FastifyReply> => {
    return this.handleRequest<SuccessResponseDto>(
      req,
      res,
      async (): Promise<SuccessResponseDto> => {
        const sendVerificationEmailSchemaDto = req.query as UserIdRequestSchemaDto;
        const { userId } = sendVerificationEmailSchemaDto;

        const user = await this.UserService.getUserByUserId(userId);

        // Check if user is active
        if (user.isActive === false) {
          throw createAppError({
            statusCode: 400,
            message: "User is not active at this moment.",
            code: "AUTH_USER_NOT_ACTIVE",
          });
        }

        // Check if user email is already verified
        if (user.emailVerifiedAt) {
          throw createAppError({
            statusCode: 400,
            message: "Email already verified",
            code: "AUTH_EMAIL_ALREADY_VERIFIED",
            details: {
              userId,
            },
          });
        }

        // Create email verification token
        const token = await this.AuthService.createEmailVerificationToken(
          user.id,
          TokenType.email_verification
        );

        // Send verification Email
        this.AuthService.sendVerificationEmail({
          userId: user.id,
          email: user.email,
          token,
          firstName: user.firstName,
          lastName: user.lastName,
          tokenType: TokenType.email_verification,
        });

        return {
          message: "Verification email sent successfully",
        };
      }
    );
  };

  public emailVerifyHandler = async (
    req: FastifyRequest,
    res: FastifyReply
  ): Promise<FastifyReply> => {
    return this.handleRequest<SuccessResponseDto>(
      req,
      res,
      async (): Promise<SuccessResponseDto> => {
        const verifyEmailSchemaDto = req.query as TokenRequestSchemaDto;
        const { token } = verifyEmailSchemaDto;

        if (!token) {
          throw createAppError({
            statusCode: 400,
            message: "Token not provided.",
            code: "AUTH_TOKEN_NOT_PROVIDED",
          });
        }

        await this.AuthService.verifyEmailToken(token);

        return {
          message: "Successfully verified email",
        };
      }
    );
  };
  //#endregion

  //#region reset password handling (sendForgotPasswordVerificationEmailHandler, resetPasswordHandler, updatePasswordHandler, resetPasswordVerificationHandler, verifyResetPasswordHandler)
  public passwordResentResendHandler = async (
    req: FastifyRequest,
    res: FastifyReply
  ): Promise<FastifyReply> => {
    return this.handleRequest<SuccessResponseDto>(
      req,
      res,
      async (): Promise<SuccessResponseDto> => {
        const { userId } = req.query as UserIdRequestSchemaDto;
        const user = await this.UserService.getUserByUserId(userId);

        if (!user) {
          throw createAppError({
            statusCode: 404,
            message: "User not found",
            code: "AUTH_USER_NOT_FOUND",
          });
        }

        const token = await this.AuthService.createEmailVerificationToken(
          user.id,
          TokenType.password_reset
        );

        await this.AuthService.sendResetPasswordEmail({
          userId: user.id,
          email: user.email,
          token: token,
          firstName: user.firstName,
          lastName: user.lastName,
          tokenType: TokenType.password_reset,
        });

        return {
          message: "Reset password email sent successfully",
        };
      }
    );
  };

  public passwordResetRequestHandler = async (
    req: FastifyRequest,
    res: FastifyReply
  ): Promise<FastifyReply> => {
    return this.handleRequest<SuccessResponseDto>(
      req,
      res,
      async (): Promise<SuccessResponseDto> => {
        const { email } = req.query as EmailRequestSchemaDto;
        const { user, reset_token } = await this.AuthService.resetPasswordRequestToken(email);

        if (!user) {
          throw createAppError({
            statusCode: 404,
            message: "User not found",
            code: "AUTH_USER_NOT_FOUND",
          });
        }

        await this.AuthService.sendResetPasswordEmail({
          userId: user.id,
          email: user.email,
          token: reset_token,
          firstName: user.firstName,
          lastName: user.lastName,
          tokenType: TokenType.password_reset,
        });

        return {
          data: {
            id: user.id,
          },
          message: "Reset password email sent successfully",
        };
      }
    );
  };

  public passwordResetHandler = async (
    req: FastifyRequest,
    res: FastifyReply
  ): Promise<FastifyReply> => {
    return this.handleRequest<SuccessResponseDto>(
      req,
      res,
      async (): Promise<SuccessResponseDto> => {
        const { token, password } = req.body as UpdatePasswordBodySchemaDto;
        await this.AuthService.resetPassword(token, password);
        return {
          message: "Password updated successfully",
        };
      }
    );
  };

  public passwordVerificationInfoHandler = async (
    req: FastifyRequest,
    res: FastifyReply
  ): Promise<FastifyReply> => {
    return this.handleRequest<SuccessResponseDto>(
      req,
      res,
      async (): Promise<SuccessResponseDto> => {
        const { userId } = req.query as UserIdRequestSchemaDto;

        return await this.AuthService.getTokenExpiryInfoByUser(userId, TokenType.password_reset);
      }
    );
  };

  public passwordVerifyHandler = async (
    req: FastifyRequest,
    res: FastifyReply
  ): Promise<FastifyReply> => {
    return this.handleRequest<SuccessResponseDto>(
      req,
      res,
      async (): Promise<SuccessResponseDto> => {
        const { token } = req.query as TokenRequestSchemaDto;

        await this.AuthService.verifyResetPasswordToken(token);

        return {
          message: "Reset password token verified successfully",
        };
      }
    );
  };
  //#endregion

  public getMyDetailsHandler = async (
    req: FastifyRequest,
    res: FastifyReply,
    fastify: FastifyInstance
  ) => {
    return this.handleRequest<SuccessResponseDto>(
      req,
      res,
      async (): Promise<SuccessResponseDto> => {
        const requestHeaderToken = fastify.getHeaderToken(req);
        const decoded = fastify.jwt.verify<JwtPayload>(requestHeaderToken);

        // decode the token and get the user details
        const data =
          typeof decoded === "object" && decoded !== null
            ? (decoded as {
                id: string;
                email: string;
                role: Role;
              })
            : null;

        if (!data) {
          throw createAppError({
            statusCode: 401,
            message: "Unauthorized",
            code: "AUTH_MISSING_OR_INVALID_AUTHORIZATION_HEADER",
          });
        }
        return {
          data,
          message: "User retrieved successfully",
        };
      }
    );
  };
}
