import { CREATE_TOKEN_EXPIRATION_DURATION_HOURS } from "@/config/settings";
import { TokenType } from "@prisma/client";
import { BaseService } from "./base.service";
import { getTimePeriod } from "@/utils/date.utils";
import { createAppError } from "@/utils/error.utils";
import { AppError } from "@/types/common.types";

export class UserTokenService extends BaseService {
  constructor() {
    super();
  }

  getUserToken = async (token: string) => {
    return await this.dbPrisma.userTokens.findUnique({
      where: { token },
      include: { user: true },
    });
  };

  createUserToken = async (token: string, userId: string, tokenType: TokenType) => {
    return await this.dbPrisma.userTokens.create({
      data: {
        userId,
        token,
        tokenType: tokenType,
        expiresAt: getTimePeriod(CREATE_TOKEN_EXPIRATION_DURATION_HOURS, "hours"), // 1 hour
      },
    });
  };

  updateUserTokenUsedByUserId = async (userId: string, tokenType: TokenType) => {
    await this.dbPrisma.userTokens.updateMany({
      where: {
        userId,
        tokenType: tokenType,
        used: false,
      },
      data: { used: true },
    });
  };

  updateUserTokenUsedByToken = async (token: string) => {
    await this.dbPrisma.userTokens.update({
      where: { token },
      data: { used: true },
    });
  };

  checkActiveEmailVerificationToken = async (userId: string) => {
    const now = new Date();
    try {
      const activeToken = await this.dbPrisma.userTokens.findFirst({
        where: {
          userId: userId,
          tokenType: TokenType.email_verification,
          used: false,
          expiresAt: {
            gt: now, // Greater than now means not expired
          },
        },
        orderBy: {
          createdAt: "desc", // Get the most recent active token
        },
        select: {
          expiresAt: true,
        },
      });

      return {
        tokenExists: activeToken ? true : false,
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw createAppError({
        statusCode: 500,
        message: "Internal server error",
        code: "INTERNAL_SERVER_ERROR",
      });
    }
  };
}
