import "@fastify/jwt";
import type { Role } from "@prisma/client";
import { JwtPayload } from ".";

declare module "fastify" {
  interface FastifyInstance {
    generateAccessToken(payload: object): string;
    generateRefreshToken(payload: object): string;
    verifyRefreshToken(token: string): Promise<JwtPayload | null>;
    jwtAuthenticate: (
      request: FastifyRequest,
      reply: FastifyReply,
      requiredRoles?: Role[]
    ) => Promise<void>;
    getHeaderToken: (request: FastifyRequest) => string;
  }

  interface FastifyRequest {
    sessionUser: JwtPayload;
  }
}
