import { FastifyReply, FastifyRequest } from "fastify";
import { BaseController } from "./base.controller";
import { AdminService } from "@/services/admin.service";
import { UserMatricsQuery } from "@/schema/admin.schema";

export class AdminController extends BaseController {
  private AdminService: AdminService;

  constructor() {
    super();
    this.AdminService = new AdminService();
  }

  public getUserMetricsDataHandler = async (req: FastifyRequest, res: FastifyReply) => {
    return this.handleRequest(req, res, async () => {
      const { range } = req.query as UserMatricsQuery;

      const charts = await await this.AdminService.getAdminUserMatrics(range);

      return {
        data: charts,
        status: "success",
      };
    });
  };

  public getAdminStatsHandler = async (req: FastifyRequest, res: FastifyReply) => {
    return this.handleRequest(req, res, async () => {
      const result = await this.AdminService.getAdminStats();

      return {
        data: {
          totalUser: result.total,
          unVerifiedUser: result.unverified,
        },
        status: "success",
      };
    });
  };
}
