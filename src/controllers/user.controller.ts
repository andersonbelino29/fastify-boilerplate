import { UserService } from "@/services/user.service";
import { createAppError } from "@/utils/error.utils";
import { FastifyReply, FastifyRequest } from "fastify";
import { BaseController } from "./base.controller";
import { SuccessResponseDto } from "@/schema/common.schema";
import { GetAllUsersQuery, UpdateUserPayloadSchema } from "@/schema/user.schema";
import { z } from "zod";
import { RegisterUserSchemaTypeDto } from "@/schema/auth.schema";
import { AuthService } from "@/services/auth.service";
import { TokenType } from "@prisma/client";
import { UserTokenService } from "@/services/userToken.service";

export class UserController extends BaseController {
  private readonly UserService: UserService;
  private readonly AuthService: AuthService;
  private readonly UserTokenService: UserTokenService;

  constructor() {
    super();
    this.UserService = new UserService();
    this.AuthService = new AuthService();
    this.UserTokenService = new UserTokenService();
  }

  public createUserHandler = async (req: FastifyRequest, res: FastifyReply) => {
    return this.handleRequest<SuccessResponseDto>(
      req,
      res,
      async (): Promise<SuccessResponseDto> => {
        const createUserPayload = req.body as RegisterUserSchemaTypeDto;

        const user = await this.UserService.createUser(createUserPayload);

        // create token for user email verification and save in UserTokens table
        const token = await this.AuthService.createEmailVerificationToken(
          user.id,
          TokenType.email_verification
        );

        // send email for email verification
        this.AuthService.sendVerificationEmail({
          userId: user.id,
          email: user.email,
          token: token,
          firstName: user.firstName,
          lastName: user.lastName,
          tokenType: TokenType.email_verification,
        }).catch((err) => {
          req.log.error({ err }, "Failed to send verification email");
        });

        return {
          message: "User created successfully",
          data: user,
        };
      }
    );
  };

  public getUserHandler = async (req: FastifyRequest, res: FastifyReply) => {
    return this.handleRequest<SuccessResponseDto>(
      req,
      res,
      async (): Promise<SuccessResponseDto> => {
        const userId = req.sessionUser.id;

        const user = await this.UserService.getUserByUserId(userId);

        return {
          data: user,
          message: "User retrieved successfully",
        };
      }
    );
  };

  public getAllUsersHandler = async (req: FastifyRequest, res: FastifyReply) => {
    return this.handleRequest<SuccessResponseDto>(
      req,
      res,
      async (): Promise<SuccessResponseDto> => {
        const { page, limit, sortBy, sortOrder, searchTerm, filters } =
          req.query as GetAllUsersQuery;

        const result = await this.UserService.getUsers({
          page,
          limit,
          sortBy,
          sortOrder,
          searchTerm,
          filters,
        });

        return {
          data: {
            users: result.users,
            meta: {
              total: result.total,
              page,
              limit,
            },
          },
          message: "Users retrieved successfully",
        };
      }
    );
  };

  public getUserByIdHandler = async (req: FastifyRequest, res: FastifyReply) => {
    return this.handleRequest<SuccessResponseDto>(
      req,
      res,
      async (): Promise<SuccessResponseDto> => {
        const { id } = req.params as { id: string };

        const user = await this.UserService.getUserByUserId(id);

        return {
          data: user,
          message: "User retrieved successfully",
        };
      }
    );
  };

  public updateUserHandler = async (req: FastifyRequest, res: FastifyReply) => {
    return this.handleRequest<SuccessResponseDto>(
      req,
      res,
      async (): Promise<SuccessResponseDto> => {
        const { id } = req.params as { id: string };
        const updates = req.body as z.infer<typeof UpdateUserPayloadSchema>;

        const user = await this.UserService.updateUser(id, updates);

        return {
          data: { ...user },
          message: "User updated successfully",
        };
      }
    );
  };

  public deleteUserHandler = async (req: FastifyRequest, res: FastifyReply) => {
    return this.handleRequest<SuccessResponseDto>(
      req,
      res,
      async (): Promise<SuccessResponseDto> => {
        const { id } = req.params as { id: string };
        const currentUserId = req.sessionUser.id;

        // Prevent deleting yourself
        if (id === currentUserId) {
          throw createAppError({
            statusCode: 400,
            message: "You can not delete your own account while logged in.",
            code: "CANNOT_DELETE_SELF",
          });
        }

        const result = await this.UserService.deleteUser(id);
        return {
          data: result,
          message: "User deleted successfully",
        };
      }
    );
  };

  public getEmailVerificationTokenStatus = async (req: FastifyRequest, res: FastifyReply) => {
    return this.handleRequest<SuccessResponseDto>(
      req,
      res,
      async (): Promise<SuccessResponseDto> => {
        const { id } = req.params as { id: string };

        const result = await this.UserTokenService.checkActiveEmailVerificationToken(id);

        return {
          status: "success",
          message: result.tokenExists
            ? "An active verification token exists."
            : "No active verification token found.",
          data: {
            tokenExists: result.tokenExists,
          },
        };
      }
    );
  };
}
