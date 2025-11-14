import getCookeConfig from "@/config/cookie";
import { FastifyReply, FastifyRequest } from "fastify";

/**
 * Sets the refresh token as a secure, HttpOnly cookie on the response object.
 *
 * This is used to persist user sessions securely.
 * The cookie is signed, and its configuration adapts based on the environment.
 *
 * @param req - FastifyRequest object
 * @param res - FastifyReply object
 * @param refreshToken - The refresh token string to be stored in the cookie.
 * @description This function is used to persist user sessions securely after login or registration.
 */
export const setRefreshTokenCookie = (
  req: FastifyRequest,
  res: FastifyReply,
  refreshToken: string
) => {
  const env = process.env.ENVIRONMENT || "local";
  const cookieConfig = getCookeConfig(req, env as "test" | "demo" | "local");

  res.setCookie("refreshToken", refreshToken, cookieConfig);
};
