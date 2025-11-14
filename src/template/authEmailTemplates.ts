export type EmailTemplateOptions = {
  firstName: string;
  lastName?: string;
  title: string;
  message: string;
  buttonText: string;
  link: string;
  footerNote?: string;
};

export function generateEmailTemplate(options: EmailTemplateOptions): string {
  const {
    firstName,
    lastName = "",
    title,
    message,
    buttonText,
    link,
    footerNote = `The link is valid for 1 hour.<br>If you didn’t sign up, feel free to ignore this message`,
  } = options;

  return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>${title}</title>
      </head>
      <body style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px;">
        <div style="max-width: 600px; margin: auto; background: #ffffff; padding: 20px; border-radius: 8px; text-align: center;">
          <h1>${title}</h1>
          <h2 style="color: #333;">Hi ${firstName} ${lastName}</h2>
          <p style="color: #555;">
            ${message}
          </p>
          <a href="${link}" 
             style="display: inline-block; padding: 12px 20px; background-color: #004e9e; color: #fff; text-decoration: none; border-radius: 4px; font-weight: bold;">
            ${buttonText}
          </a>
          <p style="color: #777; font-size: 14px; margin-top: 20px;">
            ${footerNote}
          </p>
          <p style="color: #555; margin-top: 20px;">Thanks,<br>Your Company Team</p>
        </div>
      </body>
      </html>
    `;
}
