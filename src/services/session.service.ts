import { getTimePeriod } from "@/utils/date.utils";
import { SESSION_EXPIRATION_DURATION_DAYS } from "@/config/settings";
import { BaseService } from "./base.service";

export class SessionService extends BaseService {
  constructor() {
    super();
  }

  createSession = async (data: { userId: string; refreshToken: string }) => {
    await this.dbPrisma.session.create({
      data: {
        userId: data.userId,
        refreshToken: data.refreshToken,
        expiresAt: getTimePeriod(SESSION_EXPIRATION_DURATION_DAYS, "days"), // 7 days
        isActive: true,
      },
    });
  };

  getSessionByRefreshToken = async (refreshToken: string) => {
    return await this.dbPrisma.session.findFirst({
      where: { refreshToken },
      include: { user: true },
    });
  };

  deleteSession = async (id: string) => {
    await this.dbPrisma.session.delete({
      where: { id },
    });
  };
}
