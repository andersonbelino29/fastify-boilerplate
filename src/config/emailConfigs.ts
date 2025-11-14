import { EmailTemplateOptions } from "@/template/authEmailTemplates";

type EmailTemplateConstant = Omit<EmailTemplateOptions, "firstName" | "lastName" | "link">;

export const emailVerification: EmailTemplateConstant = {
  title: "Verify Your Email",
  message:
    "We're glad to have you onboard!<br>To activate your account, click on the button below to verify your email.",
  buttonText: "VERIFY EMAIL",
};

export const resetPassword: EmailTemplateConstant = {
  title: "Reset Password",
  message: "You requested to reset your app password.<br>Click the button below to set a new one:", // html string is required for nodemailer
  buttonText: "RESET PASSWORD",

  footerNote: `This link is valid for 1 hour. If you didn’t request this, you can safely ignore this message — no changes have been made.`,
};
