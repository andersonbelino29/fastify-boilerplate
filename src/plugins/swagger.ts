import fastifySwagger from "@fastify/swagger";
import fastifySwaggerUi from "@fastify/swagger-ui";
import { FastifyInstance } from "fastify";
import fastifyPlugin from "fastify-plugin";
import dotenv from "dotenv";
import { jsonSchemaTransform } from "fastify-type-provider-zod";
import { getBackEndAppHostUrl } from "@/utils/environment.utils";

dotenv.config();

const swaggerPlugin = async (fastify: FastifyInstance) => {
  const hostUrl = getBackEndAppHostUrl();
  const environment = process.env.ENVIRONMENT || "local";

  // Register Swagger plugin
  await fastify.register(fastifySwagger, {
    openapi: {
      info: {
        title: "Auth-starter Demo API",
        description: "API documentation with Swagger",
        version: "1.0.0",
      },
      servers: [{ url: `${hostUrl}/`, description: `${environment} server` }],
      tags: [
        { name: "Health", description: "Health specific end-point" },
        { name: "Auth", description: "Auth specific end-points" },
        {
          name: "User",
          description: "User specific end-points",
        },
        {
          name: "Admin",
          description: "Admin specific end-points",
        },
        { name: "Asset", description: "Asset specific end-points" },
      ],
      components: {
        // To enable bearer token based authentication
        securitySchemes: {
          BearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
          },
        },
      },
    },
    transform: jsonSchemaTransform,
  });

  // Register Swagger UI plugin
  await fastify.register(fastifySwaggerUi, {
    routePrefix: "/docs", // Route for Swagger UI
    uiConfig: {
      docExpansion: "none", // Expand or collapse API sections in the UI
      url: "/swagger.json", // Ensure this points to the correct Swagger JSON endpoint
    },
  });
};

export default fastifyPlugin(swaggerPlugin);
