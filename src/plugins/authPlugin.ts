import fastifyJwt from "@fastify/jwt";
import { Role } from "@prisma/client";
import dotenv from "dotenv";
import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import fastifyPlugin from "fastify-plugin";

import { JwtPayload } from "@/types";
import { AppError } from "@/types/common.types";
import { createAppError, createAppErrorFomError } from "@/utils/error.utils";
import { UserService } from "@/services/user.service";

dotenv.config();

const authPlugin = (fastify: FastifyInstance) => {
  fastify.register(fastifyJwt, {
    secret: process.env.JWT_SECRET!,
  });

  const requestHeaderToken = (request: FastifyRequest) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw createAppError({
        statusCode: 401,
        message: "Missing or invalid Authorization header",
        code: "AUTH_MISSING_OR_INVALID_AUTHORIZATION_HEADER",
      });
    }
    return authHeader.split(" ")[1];
  };

  fastify.decorate("getHeaderToken", (request: FastifyRequest) => {
    return requestHeaderToken(request);
  });

  // To verify the authenticated user
  /**
   * @param request - The request object
   * @param reply - The reply object
   * @param requiredRoles - The roles required to access the route
   * @returns void
   * @throws {AppError} - If the user is not authenticated or if the user does not have the required roles
   * @description This function is used to authenticate the user and check if the user has the required roles to access the Route
   */
  fastify.decorate(
    "jwtAuthenticate",
    async (
      request: FastifyRequest,
      _reply: FastifyReply,
      requiredRoles?: Role[]
    ): Promise<void> => {
      try {
        const token = requestHeaderToken(request);
        const decoded = fastify.jwt.verify<JwtPayload>(token);

        // Check user exists.
        const checkExist = await new UserService().getUserByEmail(decoded.email);
        if (!checkExist) {
          throw createAppError({
            statusCode: 401,
            message: "User unauthenticated",
            code: "AUTH_USER_UNAUTHENTICATED",
          });
        }

        // Check role if required
        if (requiredRoles && requiredRoles.length > 0 && !requiredRoles.includes(decoded.role)) {
          throw createAppError({
            statusCode: 403,
            message: "Insufficient permissions",
            code: "AUTH_USER_INSUFFICIENT_PERMISSIONS",
          });
        }

        request.sessionUser = {
          id: decoded.id,
          email: decoded.email,
          role: decoded.role,
        };
      } catch (err) {
        if (err instanceof AppError) {
          throw err;
        }

        throw createAppErrorFomError(err, {
          statusCode: 401,
          message: "User unauthenticated",
          code: "AUTH_USER_UNAUTHENTICATED",
        });
      }
    }
  );
};

export default fastifyPlugin(authPlugin);
