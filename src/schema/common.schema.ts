import { nameRegex } from "@/config/const";
import { z } from "zod";

// Base error response schema
export const ErrorResponseSchema = z.object({
  status: z.literal("error"),
  message: z.string(),
  code: z.string().optional(),
  statusCode: z.number().optional(),
  details: z.unknown().optional(),
  errorMessage: z.string().optional(),
  errorStack: z.string().optional(),
});

// Base success response schema
export const SuccessResponseSchema = z.object({
  status: z.literal("success").optional(),
  message: z.string().optional(),
  data: z.unknown().optional(),
  statusCode: z.number().optional(),
});

type ErrorResponseDto = z.infer<typeof ErrorResponseSchema>;
export type SuccessResponseDto = z.infer<typeof SuccessResponseSchema>;

export const JWTSecurityOption = {
  security: [
    {
      BearerAuth: [],
    },
  ],
};

export const createErrorResponse = (message: string, code: string, statusCode: number) =>
  z
    .object({
      status: z.literal("error"),
      message: z.string().default(message).describe(message),
      code: z.string().default(code).describe(message),
      statusCode: z.number().default(statusCode),
    })
    .describe(message) as z.ZodType<ErrorResponseDto>;

// Common security and tag for agency endpoints
export const CommonAgencySchema = {
  tags: ["Agency"],
  ...JWTSecurityOption,
};

// Pagination schema
export const PaginationQuerySchema = z.object({
  page: z.coerce.number().min(1).optional().default(1),
  limit: z.coerce.number().min(1).max(100).optional().default(10),
});

// Sorting Order enums
export const SortOrderEnum = z.enum(["asc", "desc"]);

// Sort by & order schema
export const SortQuerySchema = z.object({
  sortBy: z.string().optional(),
  sortOrder: SortOrderEnum.optional().default("desc"),
});

// Combine pagination & sorting schema
export const PaginationAndSortSchema = PaginationQuerySchema.merge(SortQuerySchema);
export type PaginationAndSort = z.infer<typeof PaginationAndSortSchema>;

// pagination response common schema
export const MetaSchema = z.object({
  total: z.number(),
  page: z.number(),
  limit: z.number(),
});

export const UUIDParamSchema = z.object({ id: z.string().uuid() });

export const createSuccessResponseSchema = <T extends z.ZodTypeAny = z.ZodUnknown>(
  data?: T,
  statusCode?: number
) =>
  z
    .object({
      data: data ?? z.object({}).optional(),
      status: z.literal("success").default("success"),
      message: z.string(),
      statusCode: z
        .number()
        .optional()
        .default(statusCode ?? 200),
    })
    .describe("Success Response") as z.ZodType<SuccessResponseDto>;

export const nameSchema = (fieldName: string) =>
  z
    .string()
    .min(1, { message: `${fieldName} is required` })
    .regex(nameRegex, {
      message: `${fieldName} can't include numbers or special characters.`,
    })
    .transform((val) => val.trim());

export const passwordSchema = z
  .string()
  .min(1, { message: "Required field" })
  .refine(
    (val) =>
      val.length >= 8 &&
      /\d/.test(val) && // at least one digit
      /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/.test(val) && // at least one special character
      !/\s/.test(val), // no spaces
    {
      message: "Must be at least 8 characters, with at least one number, one symbol, and no spaces",
    }
  );
