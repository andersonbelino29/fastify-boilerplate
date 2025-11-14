import { z } from "zod";
import {
  createErrorResponse,
  createSuccessResponseSchema,
  JWTSecurityOption,
  MetaSchema,
  nameSchema,
  PaginationAndSortSchema,
  UUIDParamSchema,
} from "./common.schema";
import { Role } from "@prisma/client";
import { strictObject } from "@/utils/zod.utils";
import { RegisterUserSchema } from "./auth.schema";

export const UserItemSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  firstName: z.string(),
  lastName: z.string(),
  phoneNumber: z.string().nullable().optional(),
  address: z
    .object({
      city: z.string(),
      state: z.string(),
      country: z.string(),
      fullAddressText: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  isActive: z.boolean(),
  emailVerifiedAt: z.coerce.date().nullable(),
  role: z.nativeEnum(Role).nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const CreateUserRouteSchema = {
  body: RegisterUserSchema,
  response: {
    201: createSuccessResponseSchema(UserItemSchema),
    200: createSuccessResponseSchema(UserItemSchema, 201),
    500: createErrorResponse("Failed to register user.", "AUTH_FAILED_TO_REGISTER_USER", 500),
    409: createErrorResponse("User already exists.", "AUTH_USER_ALREADY_EXISTS", 409),
  },
  tags: ["User"],
  ...JWTSecurityOption,
};

const SortableFieldsEnum = z.enum([
  "email",
  "firstName",
  "lastName",
  "isActive",
  "role",
  "emailVerifiedAt",
  "createdAt",
]);

type JsonPrimitive = string | number | boolean | null;
type JsonArray = Array<JsonValue>;
type JsonObject = { [key: string]: JsonValue };
type JsonValue = JsonPrimitive | JsonArray | JsonObject;

// #region GenericFilterValueSchema can handle cases like below -->
// {"emailVerifiedAt": null}
// {"role": ["ADMIN","USER"]}
// {"role": "ADMIN"}
// { isActive: true }
// {"lastName": "user", "email": "user@example.com"}
// & much more ...
// #endregion

export const GenericFilterValueSchema: z.ZodType<JsonValue> = z.lazy(() =>
  z.union([
    z.string(),
    z.boolean(),
    z.number(),
    z.null(),
    z.array(GenericFilterValueSchema),
    z.record(z.string(), GenericFilterValueSchema),
  ])
);

export const GenericUserFiltersSchema = z.record(z.string(), GenericFilterValueSchema).optional();

export type GenericUserFilters = z.infer<typeof GenericUserFiltersSchema>;

export const GetAllUsersQuerySchema = PaginationAndSortSchema.extend({
  sortBy: SortableFieldsEnum.optional().default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
  searchTerm: z.string().optional(),
  filters: z
    .string()
    .optional()
    .transform((val, ctx) => {
      if (!val) return undefined;
      try {
        const parsed = JSON.parse(val);
        const validated = GenericUserFiltersSchema.parse(parsed);
        return validated;
      } catch (e) {
        if (e instanceof z.ZodError) {
          // If it's a Zod validation error, you can get more details
          console.error("Zod validation errors:", e.errors);
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Filter validation failed: ${e.errors.map((err) => err.message).join(", ")}`,
            fatal: true,
          });
        } else {
          // For other errors (like SyntaxError from JSON.parse)
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Invalid 'filters' JSON string: ${e}`, // Include original error message
            fatal: true,
          });
        }
        return z.NEVER;
      }
    }),
});
export type GetAllUsersQuery = z.infer<typeof GetAllUsersQuerySchema>;

export const GetAllUsersRouteSchema = {
  querystring: GetAllUsersQuerySchema,
  response: {
    200: createSuccessResponseSchema(
      z.object({ users: z.array(UserItemSchema), meta: MetaSchema })
    ),
    500: createErrorResponse("Failed to retrieve users.", "INTERNAL_SERVER_ERROR", 500),
    400: createErrorResponse("Invalid filter value.", "BAD_REQUEST", 400),
  },
  tags: ["User"],
  ...JWTSecurityOption,
};

export const LoggedInUserRouteSchema = {
  response: {
    200: createSuccessResponseSchema(UserItemSchema),
    500: createErrorResponse("Internal server error", "INTERNAL_SERVER_ERROR", 500),
    404: createErrorResponse("Not Found", "NOT_FOUND", 404),
  },
  tags: ["User"],
  ...JWTSecurityOption,
};

export const GetUserByIdRouteSchema = {
  params: UUIDParamSchema,
  response: {
    200: createSuccessResponseSchema(UserItemSchema),
    404: createErrorResponse("User not found.", "NOT_FOUND", 404),
    500: createErrorResponse("Failed to retrieve user.", "INTERNAL_SERVER_ERROR", 500),
  },
  tags: ["User"],
  ...JWTSecurityOption,
};

export const UpdateUserPayloadSchema = strictObject({
  isActive: z.boolean().default(true),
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
});
export type UpdateUserBodyTypeDto = z.infer<typeof UpdateUserPayloadSchema>;

export const UpdateUserRouteSchema = {
  params: UUIDParamSchema,
  body: UpdateUserPayloadSchema,
  response: {
    200: createSuccessResponseSchema(UserItemSchema),
    404: createErrorResponse("User not found.", "NOT_FOUND", 404),
    500: createErrorResponse("Failed to update user.", "INTERNAL_SERVER_ERROR", 500),
  },
  tags: ["User"],
  ...JWTSecurityOption,
};

export const DeleteUserRouteSchema = {
  params: UUIDParamSchema,
  response: {
    200: createSuccessResponseSchema(),
    400: createErrorResponse(
      "You can not delete your own account while logged in.",
      "CANNOT_DELETE_SELF",
      400
    ),
    404: createErrorResponse("User not found.", "NOT_FOUND", 404),
    500: createErrorResponse("Failed to delete user.", "INTERNAL_SERVER_ERROR", 500),
  },
  tags: ["User"],
  ...JWTSecurityOption,
};

export const verificationTokenStatusRouteSchema = {
  response: {
    200: createSuccessResponseSchema(
      z.object({
        tokenExists: z.boolean(),
      })
    ),
    404: createErrorResponse("Not Found", "NOT_FOUND", 404),
    500: createErrorResponse("Internal server error", "INTERNAL_SERVER_ERROR", 500),
  },
  tags: ["User"],
  ...JWTSecurityOption,
};
