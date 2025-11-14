import { AdminController } from "@/controllers/admin.controller";
import { AdminStatsSchema, AdminUsersMatrics } from "@/schema/admin.schema";
import { Role } from "@prisma/client";
import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";

const userRoutes = (fastify: FastifyInstance) => {
  const adminController = new AdminController();

  // Route get stats details
  fastify.get(
    "/dashboard/stats",
    {
      schema: AdminStatsSchema,
      preHandler: (req: FastifyRequest, res: FastifyReply) =>
        fastify.jwtAuthenticate(req, res, [Role.ADMIN]),
    },
    adminController.getAdminStatsHandler
  );

  // Route to get user-matrics data
  fastify.get(
    "/dashboard/user-metrics",
    {
      schema: AdminUsersMatrics,
      preHandler: (req: FastifyRequest, res: FastifyReply) =>
        fastify.jwtAuthenticate(req, res, [Role.ADMIN]),
    },
    adminController.getUserMetricsDataHandler
  );
};

export default userRoutes;
