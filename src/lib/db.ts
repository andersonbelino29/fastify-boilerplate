import { DB_CONFIG } from "@/config";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient(DB_CONFIG);

export { db };
