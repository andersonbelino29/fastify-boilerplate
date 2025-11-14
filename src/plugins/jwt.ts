import { JwtPayload } from "@/types";
import type { Role } from "@prisma/client";
import { FastifyInstance } from "fastify";
import fastifyPlugin from "fastify-plugin";

const jwtPlugin = async (fastify: FastifyInstance) => {
  fastify.decorate("generateAccessToken", (payload: object) => {
    return fastify.jwt.sign(payload, { expiresIn: "1h" });
  });

  fastify.decorate("generateRefreshToken", (payload: object) => {
    return fastify.jwt.sign(payload, { expiresIn: "7d" });
  });

  fastify.decorate("verifyRefreshToken", async (token: string): Promise<JwtPayload | null> => {
    try {
      const decoded = fastify.jwt.verify(token);
      return typeof decoded === "object" && decoded !== null
        ? (decoded as {
            id: string;
            email: string;
            role: Role;
          })
        : null;
    } catch {
      return null;
    }
  });
};

export default fastifyPlugin(jwtPlugin);
