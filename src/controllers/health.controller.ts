import { FastifyRequest, FastifyReply } from "fastify";
import { BaseController } from "./base.controller";

export class HealthController extends BaseController {
  public healthCheckHandler = async (req: FastifyRequest, res: FastifyReply) => {
    return this.handleRequest(req, res, async () => {
      return {
        status: "ok",
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
      };
    });
  };
}
