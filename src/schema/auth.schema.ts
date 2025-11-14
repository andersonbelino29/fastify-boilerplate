import { strictObject } from "@/utils/zod.utils";
import { Role, TokenType } from "@prisma/client";
import { z } from "zod";
import {
  JWTSecurityOption,
  SuccessResponseDto,
  createErrorResponse,
  createSuccessResponseSchema,
  nameSchema,
  passwordSchema,
} from "./common.schema";

// Request Schema
export const TokenRequestSchema = strictObject({
  token: z.string(),
});

const UserIdRequestSchema = strictObject({
  userId: z.string().describe("user id"),
});

const EmailRequestSchema = strictObject({
  email: z
    .string()
    .email("Invalid email format")
    .regex(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, "Invalid email format"),
});

const UpdatePasswordBodySchema = strictObject({
  token: z.string(),
  password: passwordSchema,
});

export const RegisterUserSchema = strictObject({
  email: z
    .string()
    .email("Invalid email format")
    .transform((email) => email.toLowerCase()),
  password: passwordSchema,
  role: z.nativeEnum(Role).optional(),
  firstName: nameSchema("First name"),
  lastName: nameSchema("Last name"),
  phoneNumber: z.string().optional(),
  address: z
    .object({
      city: z.string().min(1),
      state: z.string().min(1),
      country: z.string().min(1),
      fullAddressText: z.string().optional(),
    })
    .optional(),
  isActive: z.boolean().default(true).optional(),
});

// Request Schema DTO

export type TokenRequestSchemaDto = z.infer<typeof TokenRequestSchema>;
export type UserIdRequestSchemaDto = z.infer<typeof UserIdRequestSchema>;
export type EmailRequestSchemaDto = z.infer<typeof EmailRequestSchema>;
export type UpdatePasswordBodySchemaDto = z.infer<typeof UpdatePasswordBodySchema>;

// Response Schema
const SignupResponseSchema = strictObject({
  accessToken: z.string().optional(),
  refreshToken: z.string().optional(),
  user: z.object({
    id: z.string(),
    email: z.string().email(),
    firstName: z.string(),
    lastName: z.string(),
    role: z.nativeEnum(Role).nullable(),
  }),
});

export const SignupRouteSchema = {
  body: RegisterUserSchema,
  response: {
    201: createSuccessResponseSchema(SignupResponseSchema),
    200: createSuccessResponseSchema(SignupResponseSchema, 201),
    500: createErrorResponse("Internal server error", "AUTH_FAILED_TO_REGISTER_USER", 500),
    404: createErrorResponse("Not found", "NOT_FOUND", 404),
    409: createErrorResponse("User already exists.", "ALREADY_EXISTS", 409),
  },
  tags: ["Auth"],
};
export type RegisterUserSchemaTypeDto = z.infer<typeof RegisterUserSchema>;

const LoginSchema = strictObject({
  email: z.string().email("Invalid email format"),
  password: passwordSchema,
});

const LoginResponseSchema = strictObject({
  accessToken: z.string(),
  refreshToken: z.string(),
  user: z.object({
    id: z.string(),
    email: z.string().email(),
    role: z.nativeEnum(Role).nullable(),
    emailVerifiedAt: z.date().nullable(),
  }),
});

export const LoginRouteSchema = {
  body: LoginSchema,
  response: {
    200: createSuccessResponseSchema(LoginResponseSchema),
    401: createErrorResponse(
      "Email and password don’t match. Try again or reset your password.",
      "AUTH_INVALID_CREDENTIALS",
      401
    ),
    404: createErrorResponse("Not found", "NOT_FOUND", 404),
    500: createErrorResponse("Internal server error", "AUTH_INTERNAL_SERVER_ERROR", 500),
  },
  tags: ["Auth"],
};

export type LoginSchemaTypeDto = z.infer<typeof LoginSchema>;

//#region common response schemas for email and password verification

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const UserAuthResponseSchema = strictObject({
  userId: z.string(),
  email: z.string(),
  token: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  tokenType: z.nativeEnum(TokenType),
});
export type UserAuthResponseSchemaDto = z.infer<typeof UserAuthResponseSchema>;
//#endregion

//#region EmailVerificationInfoResponseSchema
const EmailVerifyResponseSchema = {
  200: createSuccessResponseSchema(),
  400: createErrorResponse("Token not provided.", "AUTH_TOKEN_NOT_PROVIDED", 400),
  401: createErrorResponse("Token is not Expired.", "AUTH_TOKEN_NOT_EXPIRED", 401),
  403: createErrorResponse("Token is Used.", "AUTH_TOKEN_USED", 403),
  498: createErrorResponse("Invalid token.", "AUTH_INVALID_TOKEN", 498),
  500: createErrorResponse("Internal server error", "AUTH_INTERNAL_SERVER_ERROR", 500),
};

const EmailVerificationInfoSchema = strictObject({
  status: z.literal("success").default("success"),
  message: z.string().default("User email verification info fetched successfully"),
  data: z.object({
    user: z.object({
      email: z.string(),
      emailVerifiedAt: z.date().nullable().optional(),
    }),
    expiresAt: z.date(),
    used: z.boolean().default(false).describe("Token used"),
  }),
  statusCode: z.number().optional().default(200),
});
export type EmailVerificationInfoSchemaDto = z.infer<typeof EmailVerificationInfoSchema>;

const EmailVerifyRequestResponseSchema = {
  200: createSuccessResponseSchema(),
  400: z.union([
    createErrorResponse("User is not active at this moment.", "AUTH_USER_NOT_ACTIVE", 400),
    createErrorResponse("Email already verified", "AUTH_EMAIL_ALREADY_VERIFIED", 400),
  ]),
  404: createErrorResponse("User not found", "AUTH_USER_NOT_FOUND", 404),
  500: createErrorResponse("Internal server error", "AUTH_INTERNAL_SERVER_ERROR", 500),
};
const EmailVerificationInfoResponseSchema = {
  200: EmailVerificationInfoSchema.describe("Success Response") as z.ZodType<SuccessResponseDto>,
  400: z.union([
    createErrorResponse("Active token not found for this user.", "AUTH_INVALID_TOKEN", 400),
    createErrorResponse("User is not active at this moment.", "AUTH_USER_NOT_ACTIVE", 400),
  ]),
  404: createErrorResponse("User not found", "AUTH_USER_NOT_FOUND", 404),
  500: createErrorResponse("Internal server error", "AUTH_INTERNAL_SERVER_ERROR", 500),
};
const EmailVerifyResendResponseSchema = {
  200: createSuccessResponseSchema(),
  401: createErrorResponse("Token is not Expired.", "AUTH_TOKEN_NOT_EXPIRED", 401),
  403: createErrorResponse("Token is Used.", "AUTH_TOKEN_USED", 403),
  498: createErrorResponse("Invalid token.", "AUTH_INVALID_TOKEN", 498),
  500: createErrorResponse("Internal server error", "AUTH_INTERNAL_SERVER_ERROR", 500),
};

export const EmailVerifyRouteSchema = {
  querystring: TokenRequestSchema,
  response: EmailVerifyResponseSchema,
  tags: ["Auth"],
};

export const EmailVerificationInfoRouteSchema = {
  querystring: UserIdRequestSchema,
  response: EmailVerificationInfoResponseSchema,
  tags: ["Auth"],
  ...JWTSecurityOption,
};

export const EmailVerifyRequestRouteSchema = {
  querystring: UserIdRequestSchema,
  response: EmailVerifyRequestResponseSchema,
  tags: ["Auth"],
  ...JWTSecurityOption,
};

export const EmailVerifyResendRouteSchema = {
  querystring: TokenRequestSchema,
  response: EmailVerifyResendResponseSchema,
  tags: ["Auth"],
};
//#endregion

//#region PasswordResetResponseSchema
const PasswordResetResponseSchema = {
  200: createSuccessResponseSchema(),
  401: createErrorResponse("Token is not Expired.", "AUTH_TOKEN_NOT_EXPIRED", 401),
  403: createErrorResponse("Token is Used.", "AUTH_TOKEN_USED", 403),
  498: createErrorResponse("Invalid token.", "AUTH_INVALID_TOKEN", 498),
  500: createErrorResponse("Internal server error", "AUTH_INTERNAL_SERVER_ERROR", 500),
};

const PasswordResetRequestResponseSchema = {
  200: createSuccessResponseSchema(
    z.object({
      id: z.string(),
    })
  ),
  404: createErrorResponse("User not found", "AUTH_USER_NOT_FOUND", 404),
  500: createErrorResponse("Internal server error", "AUTH_INTERNAL_SERVER_ERROR", 500),
};

const PasswordResentResendResponseSchema = {
  200: createSuccessResponseSchema(),
  404: createErrorResponse("User not found", "AUTH_USER_NOT_FOUND", 404),
  500: createErrorResponse("Internal server error", "AUTH_INTERNAL_SERVER_ERROR", 500),
};

const PasswordVerificationInfoResponseSchema = {
  200: createSuccessResponseSchema(
    z.object({
      user: z.object({
        email: z.string(),
        emailVerifiedAt: z.date().nullable().optional(),
      }),
      expiresAt: z.date(),
      used: z.boolean().default(false).describe("Token used"),
    })
  ),
  400: z.union([
    createErrorResponse("Active token not found for this user.", "AUTH_INVALID_TOKEN", 400),
    createErrorResponse("User is not active at this moment.", "AUTH_USER_NOT_ACTIVE", 400),
  ]),
  404: createErrorResponse("User not found", "AUTH_USER_NOT_FOUND", 404),
  500: createErrorResponse("Internal server error", "AUTH_INTERNAL_SERVER_ERROR", 500),
};

const PasswordVerifyResponseSchema = {
  200: createSuccessResponseSchema(),
  401: createErrorResponse("Token is not Expired.", "AUTH_TOKEN_NOT_EXPIRED", 401),
  403: createErrorResponse("Token is Used.", "AUTH_TOKEN_USED", 403),
  498: createErrorResponse("Invalid token.", "AUTH_INVALID_TOKEN", 498),
  500: createErrorResponse("Internal server error", "AUTH_INTERNAL_SERVER_ERROR", 500),
};

export const PasswordResentResendRouteSchema = {
  querystring: UserIdRequestSchema,
  response: PasswordResentResendResponseSchema,
  tags: ["Auth"],
};

export const PasswordResetRouteSchema = {
  body: UpdatePasswordBodySchema,
  response: PasswordResetResponseSchema,
  tags: ["Auth"],
};

export const PasswordResetRequestRouteSchema = {
  querystring: EmailRequestSchema,
  response: PasswordResetRequestResponseSchema,
  tags: ["Auth"],
};

export const PasswordVerificationInfoRouteSchema = {
  querystring: UserIdRequestSchema,
  response: PasswordVerificationInfoResponseSchema,
  tags: ["Auth"],
};

export const PasswordVerifyRouteSchema = {
  querystring: TokenRequestSchema,
  response: PasswordVerifyResponseSchema,
  tags: ["Auth"],
};
//#endregion

//#region Get Session User Details
const SessionUserItemSchema = z
  .object({
    id: z.string(),
    email: z.string(),
    role: z.nativeEnum(Role).nullable(),
  })
  .nullable()
  .optional();

const SessionUserResponseSchema = {
  200: createSuccessResponseSchema(SessionUserItemSchema),
  500: createErrorResponse("Internal server error", "AUTH_INTERNAL_SERVER_ERROR", 500),
  401: createErrorResponse("Unauthorized", "AUTH_MISSING_OR_INVALID_AUTHORIZATION_HEADER", 401),
};

export const SessionUserDetailsRouteSchema = {
  response: SessionUserResponseSchema,
  tags: ["Auth"],
  ...JWTSecurityOption,
};
//#endregion
