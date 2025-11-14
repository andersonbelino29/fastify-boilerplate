import { ServiceResult } from "@/types/common.types";
// import { createAppError, getErrorMessageAndStack } from "@/utils/error.utils";
import { getErrorMessageAndStack } from "@/utils/error.utils";
import { LogLevel } from "@prisma/client";
import sgMail, { MailDataRequired, ResponseError } from "@sendgrid/mail";
import { BaseService } from "./base.service";
import { LogService } from "./log.service";
import { EMAIL_VERIFICATION_TEMPLATE_ID, PASSWORD_RESET_TEMPLATE_ID } from "@/config/settings";

export interface MailContent {
  type: string;
  value: string;
}

export class MailerService extends BaseService {
  private readonly defaultFrom: string;
  private readonly apiKey: string;
  private logService: LogService;

  constructor() {
    super();

    this.defaultFrom = process.env.DEFAULT_EMAIL_FROM || "";
    this.apiKey = process.env.SENDGRID_API_KEY || "";

    // TODO: Uncomment below when we have sendgrid keys set in env
    // if (!this.apiKey) {
    //   throw createAppError({
    //     statusCode: 500,
    //     message: "SendGrid API key is required",
    //     code: "MAILER_CONFIG_ERROR",
    //   });
    // }

    sgMail.setApiKey(this.apiKey);
    this.logService = new LogService();
  }

  public sendGridEmailTemplate = {
    emailVerification: {
      templateId: EMAIL_VERIFICATION_TEMPLATE_ID,
    },
    passwordReset: {
      templateId: PASSWORD_RESET_TEMPLATE_ID,
    },
  };

  /**
   * Type guard for SendGrid errors
   */
  private isSendGridError = (error: unknown): error is ResponseError => {
    return (
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      typeof (error as ResponseError).response?.body === "object"
    );
  };

  /**
   * Sends an email using SendGrid
   * @param options Email options including to, subject, and content
   */
  sendEmail = async (options: MailDataRequired): Promise<void> => {
    try {
      const msg: MailDataRequired = {
        ...options,
        from: this.defaultFrom,
      };

      await sgMail.send(msg);
    } catch (error) {
      // Handle error in database log error log table
      this.handleEmailError(error, "MailerService.sendEmail");
    }
  };

  /**
   * Sends a template-based email
   * @param templateId SendGrid template ID
   * @param to Recipient email
   * @param dynamicData Template dynamic data
   */
  sendTemplateEmail = async (
    templateId: string,
    to: string | string[],
    dynamicData: { [key: string]: string }
  ): Promise<void> => {
    try {
      const msg: MailDataRequired = {
        to,
        from: this.defaultFrom,
        templateId,
        dynamicTemplateData: dynamicData,
      };

      await this.sendEmail(msg);
    } catch (error) {
      this.handleEmailError(error, "MailerService.sendTemplateEmail");
    }
  };

  /**
   * Handles SendGrid specific errors
   */
  private handleEmailError = async (error: unknown, service: string): ServiceResult<void> => {
    const logInfo = getErrorMessageAndStack(error, "Failed to send user verification email.", 500);
    const { message, errorMessage, errorStack } = logInfo;
    await this.logService.addLogError({
      logMessage: message,
      errorMessage: errorMessage,
      errorStack: errorStack,
      service: service,
      level: LogLevel.ERROR,
      content: { isSendGridError: this.isSendGridError(error) },
    });
  };
}
