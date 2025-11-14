import { createAppError } from "@/utils/error.utils";
import { Role } from "@prisma/client";
import { FastifyRequest } from "fastify";

export interface GetUserByIdRouteGeneric {
  Params: {
    id: string;
  };
}

// This function will be a pre-handler for managing user profile access
export const checkProfileOwnership = async (request: FastifyRequest<GetUserByIdRouteGeneric>) => {
  const requestedId = request.params.id;
  const authenticatedUserId = request.sessionUser.id;
  const authenticatedUserRole = request.sessionUser.role;

  // If the user is an ADMIN, they can access any profile
  if (authenticatedUserRole === Role.ADMIN) {
    return;
  }

  // If the user is NOT an ADMIN, they can only access their own profile
  if (authenticatedUserId !== requestedId) {
    throw createAppError({
      statusCode: 403,
      message: "You can only access or modify your own profile.",
      code: "AUTH_USER_INSUFFICIENT_PERMISSIONS",
    });
  }
};
