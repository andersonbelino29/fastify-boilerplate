import { subDays, format } from "date-fns";
import { BaseService } from "./base.service";
import { UserService } from "./user.service";

export class AdminService extends BaseService {
  private UserService: UserService;
  constructor() {
    super();
    this.UserService = new UserService();
  }

  public getAdminStats = async () => {
    const [unverified, total] = await Promise.all([
      this.UserService.getUsersCount({
        emailVerifiedAt: null,
      }),
      this.UserService.getUsersCount(),
    ]);

    return { unverified, total };
  };

  public getAdminUserMatrics = async (range: number) => {
    const fromDate = subDays(new Date(), range);

    const users = await this.UserService.getUserCreationDatesFrom(fromDate);

    const result: Record<string, number> = {};

    users.forEach((user) => {
      const dateStr = format(user.createdAt, "yyyy-MM-dd");
      result[dateStr] = (result[dateStr] || 0) + 1;
    });

    const formattedResult = Object.entries(result)
      .sort(([dateA], [dateB]) => new Date(dateA).getTime() - new Date(dateB).getTime())
      .map(([date, count]) => ({
        date,
        count,
      }));

    return formattedResult;
  };
}
