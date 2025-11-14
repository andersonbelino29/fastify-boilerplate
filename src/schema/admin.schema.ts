import { z } from "zod";
import { createErrorResponse, JWTSecurityOption } from "./common.schema";

export const StatsSchema = z.object({
  totalUser: z.number(),
  unVerifiedUser: z.number(),
});

export const AdminStatsSchema = {
  response: {
    200: z.object({
      data: StatsSchema,
      status: z.string(),
    }),
    500: createErrorResponse("Internal server error", "AUTH_INTERNAL_SERVER_ERROR", 500),
    404: createErrorResponse("Not Found", "NOT_FOUND", 404),
  },
  tags: ["Admin"],
  ...JWTSecurityOption,
};

export const UserMatricstDataQuerySchema = z.object({
  range: z.coerce.number().optional().default(90),
});

export const MatricsSchema = z.object({
  date: z.string(),
  count: z.number(),
});

export const AdminUsersMatrics = {
  querystring: UserMatricstDataQuerySchema,
  response: {
    200: z.object({
      data: z.array(MatricsSchema),
      status: z.string(),
    }),
    500: createErrorResponse("Internal server error", "AUTH_INTERNAL_SERVER_ERROR", 500),
    404: createErrorResponse("Not Found", "NOT_FOUND", 404),
  },
  tags: ["Admin"],
  ...JWTSecurityOption,
};

export type UserMatricsQuery = z.infer<typeof UserMatricstDataQuerySchema>;
