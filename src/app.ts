import dotenv from "dotenv";
import Fastify from "fastify";
import fastifyAutoload from "@fastify/autoload";
import { serializerCompiler, validatorCompiler, ZodTypeProvider } from "fastify-type-provider-zod";
import path from "path";

import cors from "./plugins/cors";
import swagger from "./plugins/swagger";
import errorHandler from "./plugins/errorHandler";
import jwt from "./plugins/jwt";
import authPlugin from "./plugins/authPlugin";
import cookie from "./plugins/cookie";

import { fastifyRateLimit } from "@fastify/rate-limit";
import fastifyCompress from "@fastify/compress";
import { RATE_LIMIT_REQUESTS, RATE_LIMIT_TIME_WINDOW } from "./config/settings";
dotenv.config();

const app = Fastify({
  logger: {
    level: process.env.LOG_LEVEL || "info",
    transport: {
      target: "pino-pretty",
      options: {
        colorize: true,
        translateTime: true,
        ignore: "pid,hostname",
      },
    },
  },
});

// Setting up Zod as the schema validator and serializer
app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

// Applying Zod type provider
const fastify = app.withTypeProvider<ZodTypeProvider>();

// Rate limit requests
fastify.register(fastifyRateLimit, {
  max: RATE_LIMIT_REQUESTS,
  timeWindow: RATE_LIMIT_TIME_WINDOW,
});

// Compress responses
fastify.register(fastifyCompress);

// Register plugins
fastify.register(cors);
fastify.register(swagger);
fastify.register(errorHandler);
fastify.register(cookie);
fastify.register(authPlugin);
fastify.register(jwt);

// Basic route
fastify.get("/", async () => {
  return { message: "Hello, Auth-starter demo backend is running!" };
});

// Register all the route defined in routes folder dynamically
fastify.register(fastifyAutoload, {
  dir: path.join(__dirname, "routes"),
  options: { prefix: `/api` },
});

export default fastify;
