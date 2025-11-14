import { z } from "zod";

const healthCheckResponseSchema = z.object({
  status: z.string(),
  uptime: z.number(),
  timestamp: z.string(),
});

const healthCheckSchema = {
  response: {
    200: healthCheckResponseSchema,
  },
  tags: ["Health"],
};

export { healthCheckSchema };
