import nodemailer from "nodemailer";
import { ServiceResult } from "@/types/common.types";
import { getErrorMessageAndStack } from "@/utils/error.utils";
import { LogLevel } from "@prisma/client";
import { BaseService } from "./base.service";
import { LogService } from "./log.service";

export interface MailOptions {
  to: string | string[];
  subject: string;
  html: string;
  from: string;
}

export class MailerService extends BaseService {
  private transporter: nodemailer.Transporter;
  private logService: LogService;

  constructor() {
    super();

    // Create Nodemailer transporter
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: false, // false because we are using port 587 (STARTTLS)
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      tls: {
        rejectUnauthorized: false, // Used in local or development setup when testing with custom mail servers
      },
    });

    this.logService = new LogService();
  }

  /**
   * Sends a basic email
   * @param options Mail options like from, to, subject, html
   */
  sendEmail = async (options: MailOptions): Promise<void> => {
    try {
      const mailOptions = {
        from: options.from,
        to: options.to,
        subject: options.subject,
        html: options.html,
      };

      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      await this.handleEmailError(error, "MailerService.sendEmail");
    }
  };

  /**
   * Handles Nodemailer-specific errors
   */
  private handleEmailError = async (error: unknown, service: string): ServiceResult<void> => {
    const logInfo = getErrorMessageAndStack(error, "Failed to send email.", 500);
    const { message, errorMessage, errorStack } = logInfo;
    await this.logService.addLogError({
      logMessage: message,
      errorMessage: errorMessage,
      errorStack: errorStack,
      service: service,
      level: LogLevel.ERROR,
      content: { isNodemailerError: true },
    });
  };
}
