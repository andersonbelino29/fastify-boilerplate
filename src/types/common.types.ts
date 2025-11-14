import { FastifyReply, FastifyRequest } from "fastify";

// Base types
export type ServiceResult<T> = Promise<T>;

// Error codes for all application errors
export const ErrorCodes = {
  NOT_FOUND: "NOT_FOUND",
  ALREADY_EXISTS: "ALREADY_EXISTS",
  VALIDATION_ERROR: "VALIDATION_ERROR",
  INVALID_MODE: "INVALID_MODE",
  AUTH_USER_NOT_ACTIVE: "AUTH_USER_NOT_ACTIVE",
  AUTH_EMAIL_ALREADY_VERIFIED: "AUTH_EMAIL_ALREADY_VERIFIED",
  AUTH_EMAIL_NOT_VERIFIED: "AUTH_EMAIL_NOT_VERIFIED",
  AUTH_USER_NOT_FOUND: "AUTH_USER_NOT_FOUND",
  MAILER_CONFIG_ERROR: "MAILER_CONFIG_ERROR",
  AUTH_INVALID_TOKEN: "AUTH_INVALID_TOKEN",
  AUTH_TOKEN_EXPIRED: "AUTH_TOKEN_EXPIRED",
  AUTH_TOKEN_USED: "AUTH_TOKEN_USED",
  AUTH_TOKEN_NOT_PROVIDED: "AUTH_TOKEN_NOT_PROVIDED",
  AUTH_USER_ALREADY_EXISTS: "AUTH_USER_ALREADY_EXISTS",
  AUTH_FAILED_TO_REGISTER_USER: "AUTH_FAILED_TO_REGISTER_USER",
  AUTH_INVALID_CREDENTIALS: "AUTH_INVALID_CREDENTIALS",
  AUTH_SESSION_EXPIRED_OR_INVALID: "AUTH_SESSION_EXPIRED_OR_INVALID",
  AUTH_INVALID_REFRESH_TOKEN: "AUTH_INVALID_REFRESH_TOKEN",
  AUTH_MISSING_OR_INVALID_AUTHORIZATION_HEADER: "AUTH_MISSING_OR_INVALID_AUTHORIZATION_HEADER",
  AUTH_USER_UNAUTHENTICATED: "AUTH_USER_UNAUTHENTICATED",
  AUTH_TOKEN_NOT_EXPIRED: "AUTH_TOKEN_NOT_EXPIRED",
  AUTH_INTERNAL_SERVER_ERROR: "AUTH_INTERNAL_SERVER_ERROR",
  AUTH_USER_INSUFFICIENT_PERMISSIONS: "AUTH_USER_INSUFFICIENT_PERMISSIONS",
  AUTH_BAD_REQUEST: "AUTH_BAD_REQUEST",
  BAD_REQUEST: "BAD_REQUEST",
  INTERNAL_SERVER_ERROR: "INTERNAL_SERVER_ERROR",
  CANNOT_DELETE_SELF: "CANNOT_DELETE_SELF",
} as const;

// Base error class for all application errors
export class AppError extends Error {
  constructor(
    // eslint-disable-next-line no-unused-vars
    public statusCode: number, // HTTP status code
    public message: string, // short message for the error
    // eslint-disable-next-line no-unused-vars
    public status: string, // success or error
    // eslint-disable-next-line no-unused-vars
    public code?: string, // error code for the developer
    // eslint-disable-next-line no-unused-vars
    public errorMessage?: string, // detailed error message for the developer
    // eslint-disable-next-line no-unused-vars
    public errorStack?: string, // stack trace for the developer
    // eslint-disable-next-line no-unused-vars
    public details?: unknown
  ) {
    super(message);
    this.name = "BackendAppError";
  }
}

// Generic route handler type
// eslint-disable-next-line no-unused-vars
export type RouteHandler<T> = (request: FastifyRequest, reply: FastifyReply) => Promise<T>;
