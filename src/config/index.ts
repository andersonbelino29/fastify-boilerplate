import { Prisma } from "@prisma/client";

export const DB_CONFIG: Prisma.PrismaClientOptions = { log: ["info", "error", "query", "warn"] };
