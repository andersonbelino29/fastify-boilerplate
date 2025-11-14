import { SuccessResponseDto } from "@/schema/common.schema";
import { FastifyReply, FastifyRequest } from "fastify";

export abstract class BaseController {
  constructor() {}

  protected handleRequest = async <T = undefined>(
    __req: FastifyRequest,
    res: FastifyReply,
    serviceCall: () => Promise<T>
  ): Promise<FastifyReply> => {
    const result = (await serviceCall()) as SuccessResponseDto;
    return res
      .status(result.statusCode ?? 200)
      .send({ data: {}, ...result, statusCode: result.statusCode ?? 200 });
  };
}
