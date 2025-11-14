import { db } from "@/lib/db";
import { PrismaClient } from "@prisma/client";

export abstract class BaseService {
  public dbPrisma: PrismaClient;

  constructor() {
    this.dbPrisma = db;
  }
}
