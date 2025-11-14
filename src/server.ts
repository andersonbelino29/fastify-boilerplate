import "module-alias/register";
import fastify from "./app";
import { db } from "./lib/db";

// Start the server
const start = async () => {
  try {
    // cleans up Prisma connections on shutdown
    fastify.addHook("onClose", async () => {
      await db.$disconnect();
    });

    await fastify.listen({
      port: (process.env.PORT as unknown as number) || 8080,
      host: "0.0.0.0",
    });
    fastify.log.info(`Server is running on port ${process.env.PORT || 8080}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
