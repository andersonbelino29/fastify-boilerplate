import { HealthController } from "@/controllers/health.controller";
import { healthCheckSchema } from "@/schema/health.schema";
import { FastifyInstance } from "fastify";

const healthRoutes = (fastify: FastifyInstance) => {
  const healthController = new HealthController();
  // Route for checking the health status
  fastify.get("/", { schema: healthCheckSchema }, healthController.healthCheckHandler);
};

export default healthRoutes;
