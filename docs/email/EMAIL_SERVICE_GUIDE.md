# Email Service (Email Verification & Reset Password )

## 1. Overview

For handling **email verification** and **password reset** functionalities, the project uses the popular **Nodemailer** package to send transactional emails via SMTP.

This guide explains the structure, flow, and configuration related to the email service.

## 2. Email Configuration

Email service requires the following environment variables, defined in the `.env` file:

```env
SMTP_HOST=your-smtp-host
SMTP_PORT=your-smtp-port
SMTP_USER=your-smtp-username
SMTP_PASS=your-smtp-password
```

These variables are loaded via the configuration file located at:

```
src/config/emailConfigs.ts
```

## 3. Folder Structure

```
src/
  ├── config/emailConfigs.ts   → Contains email-related constants.
  ├── services/auth.service.ts → Handles verification & password reset logic.
  ├── services/nodemailer.service.ts → Configures and sends emails via Nodemailer.
  ├── template/               → Contains reusable email templates.
```

## 4. Implementation Details

### 🔹 **auth.service.ts**

- Contains two key methods:
  - **`sendVerificationEmail()`** — For sending email verification links.
  - **`sendResetPasswordEmail()`** — For sending password reset links.
- These methods generate dynamic email templates by calling:
  ```
  generateEmailTemplate() from src/template/
  ```
- Uses constants from:
  ```
  src/config/emailConfigs.ts
  ```

### 🔹 **nodemailer.service.ts**

- Responsible for sending emails via **Nodemailer**.
- **Transporter** is configured in the class constructor using environment variables.
- The main method:
  ```ts
  sendEmail(options: {
    to: string;
    from: string;
    defaultFrom: string;
    html: string;
  })
  ```
- This method sends the email with the provided recipient, sender, and HTML template.

### 🔹 **Email Template Generation**

The email HTML content is generated using the reusable function:
```
generateEmailTemplate() in src/template/
```

This ensures a consistent structure for both **verification emails** and **reset password emails**.

## 5. Example Email Payload

Below is the structure of the payload passed to the **sendEmail** method:

```json
{
  "to": "recipient@example.com",
  "from": "sender@example.com",
  "defaultFrom": "no-reply@example.com",
  "html": "<html>Generated Email Template String</html>"
}
```

## 6. Notes

- Email service logic is isolated in `nodemailer.service.ts` to maintain separation of concerns.
- Templates are customizable and located under the `/template` directory.
- SMTP credentials should never be hardcoded and must only be loaded via environment variables.

## 7. References

- [Nodemailer Documentation](https://nodemailer.com/about/)
- Environment configuration: `.env`, `src/config/emailConfigs.ts`
- Template generation: `src/template/`

✅ **This guide will be updated as email features evolve**