import { UserController } from "@/controllers/user.controller";
import { GetUserByIdRouteGeneric, checkProfileOwnership } from "@/plugins/profileOwnershipPlugin";
import {
  CreateUserRouteSchema,
  LoggedInUserRouteSchema,
  DeleteUserRouteSchema,
  GetAllUsersRouteSchema,
  GetUserByIdRouteSchema,
  UpdateUserRouteSchema,
  verificationTokenStatusRouteSchema,
} from "@/schema/user.schema";
import { Role } from "@prisma/client";
import { FastifyInstance } from "fastify";

const userRoutes = (fastify: FastifyInstance) => {
  const userController = new UserController();

  // Route for retrieving all the users
  fastify.get(
    "/",
    {
      schema: GetAllUsersRouteSchema,
      preHandler: (req, res) => fastify.jwtAuthenticate(req, res, [Role.ADMIN]),
    },
    userController.getAllUsersHandler
  );

  // Route for retrieving user information by id
  fastify.get<GetUserByIdRouteGeneric>(
    "/:id",
    {
      schema: GetUserByIdRouteSchema,
      preHandler: [
        (req, res) => fastify.jwtAuthenticate(req, res, [Role.ADMIN, Role.USER]),
        checkProfileOwnership,
      ],
    },
    userController.getUserByIdHandler
  );

  // Route for creating new user
  fastify.post(
    "/",
    {
      schema: CreateUserRouteSchema,
      preHandler: (req, res) => fastify.jwtAuthenticate(req, res, [Role.ADMIN]),
    },
    userController.createUserHandler
  );

  // Route for update user information
  fastify.put<GetUserByIdRouteGeneric>(
    "/:id",
    {
      schema: UpdateUserRouteSchema,
      preHandler: [
        (req, res) => fastify.jwtAuthenticate(req, res, [Role.ADMIN, Role.USER]),
        checkProfileOwnership,
      ],
    },
    userController.updateUserHandler
  );

  // Route for delete user information
  fastify.delete(
    "/:id",
    {
      schema: DeleteUserRouteSchema,
      preHandler: (req, res) => fastify.jwtAuthenticate(req, res, [Role.ADMIN]),
    },
    userController.deleteUserHandler
  );

  // Route for retrieving loggedIn user information by user id
  fastify.get(
    "/loggedin-user-details",
    {
      schema: LoggedInUserRouteSchema,
      preHandler: (req, res) => fastify.jwtAuthenticate(req, res),
    },
    userController.getUserHandler
  );

  // Route for retrieving user verification token status
  fastify.get(
    "/verification-token-status/:id",
    {
      schema: verificationTokenStatusRouteSchema,
      preHandler: (req, res) => fastify.jwtAuthenticate(req, res, [Role.ADMIN]),
    },
    userController.getEmailVerificationTokenStatus
  );
};

export default userRoutes;
