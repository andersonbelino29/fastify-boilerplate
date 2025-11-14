import { LogLevel } from "@prisma/client";
import { BaseService } from "./base.service";

export interface LogErrorInput {
  userId?: string;
  logMessage: string;
  errorMessage: string;
  errorStack?: string;
  service: string;
  level: LogLevel;
  content?: unknown;
}

export class LogService extends BaseService {
  /**
   * Log error into database
   * This function is used to log error into database until we integrate a third party logging service.
   */
  addLogError = async (input: LogErrorInput): Promise<void> => {
    await this.dbPrisma.errorLog.create({
      data: {
        userId: input.userId,
        logMessage: input.logMessage,
        errorMessage: input.errorMessage,
        errorStack: input.errorStack,
        service: input.service,
        level: input.level,
        content: input?.content || {},
      },
    });
  };
}
