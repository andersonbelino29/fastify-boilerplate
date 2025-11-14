import { AppError } from "@/types/common.types";
import { FastifyError, FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import fastifyPlugin from "fastify-plugin";
import { ZodError } from "zod";

const errorHandler = (error: FastifyError, request: FastifyRequest, reply: FastifyReply) => {
  const statusCode = error.statusCode || 500;
  request.log.error({ err: error }, error.message || "Internal Server Error");

  if (error instanceof ZodError) {
    return reply.status(400).send({
      status: "error",
      code: "VALIDATION_ERROR",
      message: "Invalid request data",
      details: error.errors,
    });
  }

  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({
      message: error.message,
      statusCode: error.statusCode,
      status: "error",
      code: error.code,
      details: error.details,
      errorMessage: error.errorMessage,
      errorStack: error.errorStack,
    });
  }

  return reply.status(statusCode).send({
    message: error.message || "Internal Server Error",
    statusCode,
    status: "error",
  });
};

const errorHandlerPlugin = (fastify: FastifyInstance) => {
  fastify.setErrorHandler(errorHandler);
};

export default fastifyPlugin(errorHandlerPlugin);
