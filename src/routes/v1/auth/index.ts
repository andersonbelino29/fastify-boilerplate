import { AuthController } from "@/controllers/auth.controller";
import {
  EmailVerificationInfoRouteSchema,
  EmailVerifyRequestRouteSchema,
  EmailVerifyResendRouteSchema,
  EmailVerifyRouteSchema,
  LoginRouteSchema,
  PasswordResentResendRouteSchema,
  PasswordResetRequestRouteSchema,
  PasswordResetRouteSchema,
  PasswordVerificationInfoRouteSchema,
  PasswordVerifyRouteSchema,
  SessionUserDetailsRouteSchema,
  SignupRouteSchema,
} from "@/schema/auth.schema";
import { FastifyInstance } from "fastify";

const authRoutes = (fastify: FastifyInstance) => {
  // Setup dependency injection

  const authController = new AuthController();
  // Route for signing up the user
  fastify.post("/signup", { schema: SignupRouteSchema }, authController.registerUserHandler);

  // Route for logging in the user
  fastify.post("/login", { schema: LoginRouteSchema }, authController.loginHandler);

  // Route for generating access token based on refresh token
  fastify.post(
    "/refresh-access-token",
    { schema: { tags: ["Auth"] } },
    authController.refreshAccessTokenHandler
  );

  // Route for logging out the user
  fastify.post("/logout", { schema: { tags: ["Auth"] } }, authController.logoutHandler);

  // Route for Send email verification link based on user id
  fastify.post(
    "/email/verify-request",
    {
      schema: EmailVerifyRequestRouteSchema,
      preHandler: (req, res) => fastify.jwtAuthenticate(req, res),
    },
    authController.emailVerifyRequestHandler
  );

  // Route for verify-email based on verification token
  fastify.get(
    "/email/verify",
    { schema: EmailVerifyRouteSchema },
    authController.emailVerifyHandler
  );

  // Route for user email verification token info by email based on verification token
  fastify.get(
    "/email/verification-info",
    {
      schema: EmailVerificationInfoRouteSchema,
      preHandler: (req, res) => fastify.jwtAuthenticate(req, res),
    },
    authController.emailVerificationInfoHandler
  );

  // Route for refresh token from email verification token
  // old route: "/refresh-token"
  fastify.post(
    "/email/verify-resend",
    { schema: EmailVerifyResendRouteSchema },
    authController.emailVerifyResendHandler
  );

  // Route for Send password reset link using userId
  // resend request when token is expired using userId
  fastify.post(
    "/password/reset-resend",
    { schema: PasswordResentResendRouteSchema },
    authController.passwordResentResendHandler
  );

  // Route for sending reset password request using email
  // forgot password request using email
  fastify.post(
    "/password/reset-request",
    { schema: PasswordResetRequestRouteSchema },
    authController.passwordResetRequestHandler
  );

  // Route for sending reset password confirmed request
  // update password request using token
  fastify.post(
    "/password/reset",
    { schema: PasswordResetRouteSchema },
    authController.passwordResetHandler
  );

  // Route for reset password token verification
  // get reset password token expiry detail using userId
  fastify.get(
    "/password/verification-info",
    { schema: PasswordVerificationInfoRouteSchema },
    authController.passwordVerificationInfoHandler
  );

  // Route for verify reset password token
  fastify.get(
    "/password/verify",
    { schema: PasswordVerifyRouteSchema },
    authController.passwordVerifyHandler
  );

  // Route for get user details based on token
  fastify.get(
    "/get-my-details",
    {
      schema: SessionUserDetailsRouteSchema,
      preHandler: (req, res) => fastify.jwtAuthenticate(req, res),
    },
    (req, res) => authController.getMyDetailsHandler(req, res, fastify)
  );
};

export default authRoutes;
