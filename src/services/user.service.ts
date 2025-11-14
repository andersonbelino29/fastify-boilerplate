import { hashPassword } from "@/utils/hash.utils";
import { Prisma, Role, TokenType } from "@prisma/client";
import { BaseService } from "./base.service";
import { getPagination } from "@/utils/pagination";
import { RegisterUserSchemaTypeDto } from "@/schema/auth.schema";
import { GetAllUsersQuery, UpdateUserBodyTypeDto } from "@/schema/user.schema";
import { generateFilterError, createAppError } from "@/utils/error.utils";
import { AppError } from "@/types/common.types";
import { JsonValue } from "@prisma/client/runtime/library";

export class UserService extends BaseService {
  constructor() {
    super();
  }

  private readonly buildWhereClause = (
    filters?: Record<string, JsonValue>,
    searchTerm?: string
  ): Prisma.UserWhereInput => {
    const where: Prisma.UserWhereInput = { deletedAt: null };

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        switch (key) {
          case "emailVerifiedAt":
            if (typeof value === "boolean") {
              where.emailVerifiedAt = value ? { not: null } : null;
            } else {
              throw generateFilterError(key);
            }
            break;

          case "isActive":
            if (typeof value === "boolean") {
              where.isActive = value;
            } else {
              throw generateFilterError(key);
            }
            break;

          case "role":
            this.applyRoleFilter(where, value);
            break;

          default:
            (where[key as keyof Prisma.UserWhereInput] as JsonValue) = value;
        }
      });
    }
    if (searchTerm) {
      const mode: Prisma.QueryMode = "insensitive";

      where.OR = [
        { firstName: { contains: searchTerm, mode } },
        { lastName: { contains: searchTerm, mode } },
        { email: { contains: searchTerm, mode } },
      ];
    }

    return where;
  };

  private readonly applyRoleFilter = (where: Prisma.UserWhereInput, value: JsonValue) => {
    if (typeof value === "string") {
      if (!Object.values(Role).includes(value as Role)) {
        throw generateFilterError("role");
      }
      where.role = value as Role;
    } else if (Array.isArray(value)) {
      const roles = value.filter((r) => Object.values(Role).includes(r as Role));
      if (!roles.length) {
        throw generateFilterError("role");
      }
      where.role = { in: roles as Role[] };
    } else {
      throw generateFilterError("role");
    }
  };

  public getUsers = async ({
    page,
    limit,
    sortBy = "createdAt",
    sortOrder = "desc",
    searchTerm,
    filters,
  }: GetAllUsersQuery) => {
    try {
      const whereClause = this.buildWhereClause(filters, searchTerm);

      const [users, total] = await Promise.all([
        this.dbPrisma.user.findMany({
          where: whereClause,
          omit: {
            password: true,
          },
          include: {
            address: true,
          },
          orderBy: { [sortBy]: sortOrder },
          ...getPagination(page, limit),
        }),
        this.dbPrisma.user.count({ where: whereClause }),
      ]);

      return { users, total };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw createAppError({
        statusCode: 500,
        message: "Failed to retrieve users.",
        code: "INTERNAL_SERVER_ERROR",
      });
    }
  };

  public getUserByUserId = async (id: string, tx?: Prisma.TransactionClient) => {
    try {
      const userDb = tx ? tx.user : this.dbPrisma.user;

      const user = await userDb.findUnique({
        where: {
          id,
          deletedAt: null,
        },
        omit: {
          password: true,
        },
        include: {
          address: true,
        },
      });

      if (!user) {
        throw createAppError({
          statusCode: 404,
          message: "User not found.",
          code: "NOT_FOUND",
        });
      }
      return { ...user };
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

  public getUserByEmail = async (email: string) => {
    try {
      return await this.dbPrisma.user.findFirst({ where: { email, deletedAt: null } });
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw createAppError({
        statusCode: 500,
        message: "Internal server error.",
        code: "INTERNAL_SERVER_ERROR",
      });
    }
  };

  public createUser = async (data: RegisterUserSchemaTypeDto) => {
    try {
      const hashedPassword: string = await hashPassword(data.password);
      const checkExist = await this.getUserByEmail(data.email);
      if (checkExist) {
        throw createAppError({
          statusCode: 409,
          message: "User already exists.",
          code: "AUTH_USER_ALREADY_EXISTS",
        });
      }

      let addressInfo;
      if (data.address) {
        addressInfo = {
          city: data.address.city,
          state: data.address.state,
          country: data.address.country,
          fullAddressText: data.address.fullAddressText,
        };
      }

      return await this.dbPrisma.user.create({
        data: {
          ...data,
          address: addressInfo
            ? {
                create: { ...addressInfo },
              }
            : undefined,
          role: data.role ?? "USER",
          password: hashedPassword,
        },
      });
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

  public updateUserEmailVerifiedAt = async (userId: string) => {
    try {
      return await this.dbPrisma.user.update({
        where: {
          id: userId,
          deletedAt: null,
        },
        data: { emailVerifiedAt: new Date() },
      });
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw createAppError({
        statusCode: 500,
        message: "Failed to verify email.",
        code: "INTERNAL_SERVER_ERROR",
      });
    }
  };

  public getTokenExpiryInfoByUser = async (userId: string, tokenType: TokenType) => {
    try {
      return await this.dbPrisma.user.findUnique({
        where: {
          id: userId,
          deletedAt: null,
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          emailVerifiedAt: true,
          isActive: true,
          UserTokens: {
            where: {
              tokenType,
            },
            orderBy: {
              createdAt: "desc",
            },
            take: 1,
          },
        },
      });
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw createAppError({
        statusCode: 500,
        message: "Failed to retrieve token expiry info.",
        code: "INTERNAL_SERVER_ERROR",
      });
    }
  };

  public updateUser = async (
    userId: string,
    updatePayload: UpdateUserBodyTypeDto,
    tx?: Prisma.TransactionClient
  ) => {
    try {
      const userDb = tx ? tx.user : this.dbPrisma.user;

      const { firstName, lastName, isActive, role, phoneNumber, address } =
        updatePayload as UpdateUserBodyTypeDto;

      await this.getUserByUserId(userId, tx);

      return await userDb.update({
        where: { id: userId, deletedAt: null },
        data: {
          firstName,
          lastName,
          isActive,
          role,
          phoneNumber,
          ...(address && {
            address: {
              upsert: {
                update: {
                  country: address.country,
                  state: address.state,
                  city: address.city,
                },
                create: {
                  country: address.country,
                  state: address.state,
                  city: address.city,
                },
              },
            },
          }),
        },
      });
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw createAppError({
        statusCode: 500,
        message: "Failed to update user.",
        code: "INTERNAL_SERVER_ERROR",
      });
    }
  };

  public updateUserPasswordByID = async (userId: string, hashedPassword: string) => {
    try {
      await this.dbPrisma.user.update({
        where: { id: userId, deletedAt: null },
        data: { emailVerifiedAt: new Date(), password: hashedPassword },
      });
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw createAppError({
        statusCode: 500,
        message: "Failed to update password.",
        code: "INTERNAL_SERVER_ERROR",
      });
    }
  };

  public deleteUser = async (id: string) => {
    try {
      await this.getUserByUserId(id);

      return await this.dbPrisma.user.update({
        where: { id, deletedAt: null },
        data: {
          deletedAt: new Date(),
        },
        omit: {
          password: true,
        },
      });
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw createAppError({
        statusCode: 500,
        message: "Failed to delete user.",
        code: "INTERNAL_SERVER_ERROR",
      });
    }
  };

  public getUsersCount = async (whereClause?: Prisma.UserWhereInput) => {
    return this.dbPrisma.user.count({
      where: whereClause || undefined,
    });
  };

  public getUserCreationDatesFrom = async (fromDate: Date) => {
    return this.dbPrisma.user.findMany({
      where: {
        createdAt: {
          gte: fromDate,
        },
      },
      select: {
        createdAt: true,
      },
    });
  };
}
