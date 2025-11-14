RESTful API route structure for **email verification** and **password reset** flows, following best practices and HTTP standards:

---

## 📫 **Email Verification Flow**

### ✅ 1. **Request Email Verification**

- **Purpose**: Send a verification email with token when user click on resend link.
- **Method**: `POST`
- **Route**: `/auth/email/verify-request`
- **curl**:

  ```curl
  curl -X 'POST' \
    'http://127.0.0.1:4000/api/v1/auth/email/verify-request?userId=123456' \
    -H 'accept: application/json' \
    -d ''
  ```

- **Query Params**:

  ```json
  {
    "userId": <userId>
  }
  ```

- **Response**:

  - 200 success
    - Response body:
      ```json
      {
        "status": "success",
        "message": "Verification email sent successfully"
      }
      ```
  - 400 Bad Request
    - Response body:
      ```json
      {
        "status": "error",
        "message": "string",
        "code": "AUTH_USER_NOT_FOUND",
        "statusCode": 400
      }
      ```
  - 404 Not Found
    - Response body:
      ```json
      {
        "status": "error",
        "message": "string",
        "code": "AUTH_USER_NOT_FOUND",
        "statusCode": 404
      }
      ```
  - 500 Internal Server Error
    - Response body:
      ```json
      {
        "status": "error",
        "message": "Internal server error",
        "code": "AUTH_INTERNAL_SERVER_ERROR",
        "statusCode": 500
      }
      ```

---

### ✅ 2. **Verify Email**

- **Purpose**: Confirm the token received via email.
- **Method**: `POST`
- **Route**: `/auth/email/verify`
- **curl**:

  ```curl
  curl -X 'GET' \
  'http://127.0.0.1:4000/api/v1/auth/email/verify?token=abc123' \
  -H 'accept: application/json'
  ```

- **Query Params**:

  ```json
  {
    "token": "abc123"
  }
  ```

- **Response**:
  - 200 success
    - Response body:
      ```json
      {
        "status": "success",
        "message": "Email verified successfully"
      }
      ```
  - 400 Bad Request
    - Response body:
      ```json
      {
        "status": "error",
        "message": "Token not provided.",
        "code": "AUTH_TOKEN_NOT_PROVIDED"
      }
      ```
  - 404 Not Found
    - Response body:
      ```json
      {
        "status": "error",
        "message": "Email not found",
        "code": "AUTH_EMAIL_NOT_FOUND",
        "statusCode": 404
      }
      ```
  - 409 Verification Conflict
    - Response body:
      ```json
      {
        "status": "error",
        "message": "Email already verified",
        "code": "AUTH_EMAIL_ALREADY_VERIFIED",
        "statusCode": 409
      }
      ```
  - 500 Internal Server Error
    - Response body:
      ```json
      {
        "status": "error",
        "message": "Internal server error",
        "code": "AUTH_INTERNAL_SERVER_ERROR",
        "statusCode": 500
      }
      ```

---

### ✅ 3. **Get Verify Email Token Information**

- **Purpose**: Get Verify Email Token Information based on userId for showing remaining expire token time.
- **Method**: `GET`
- **Route**: `/auth/email/verification-info`
- **curl**:

  ```curl -X 'GET' \
  'http://127.0.0.1:4000/api/v1/auth/email/verification-info?userId=0000123' \
  -H 'accept: application/json'
  ```

- **Query Params**:

  ```json
  {
    "userId": "0000123"
  }
  ```

- **Response**:
  - 200 success
    - Response body:
      ```json
      {
        "status": "success",
        "message": "User email verification info fetched successfully",
        "data": {
          "user": {
            "email": "string",
            "emailVerifiedAt": "2025-04-21T09:13:58.676Z"
          },
          "expiresAt": "2025-04-21T09:13:58.676Z"
        }
      }
      ```
  - 400 Bad Request
    - Response body:
      ```json
      {
        "status": "error",
        "message": "User is not active at this moment.",
        "code": "AUTH_USER_NOT_ACTIVE",
        "statusCode": 400
      }
      ```
  - 404 Not Found
    - Response body:
      ```json
      {
        "status": "error",
        "message": "string",
        "code": "AUTH_USER_NOT_FOUND",
        "statusCode": 404
      }
      ```
  - 500 Internal Server Error
    - Response body:
      ```json
      {
        "status": "error",
        "message": "Internal server error",
        "code": "AUTH_INTERNAL_SERVER_ERROR",
        "statusCode": 500
      }
      ```

---

### ✅ 4. **Verify Resend link **

- **Purpose**: Route for refresh token from email verification token.
- **Method**: `POST`
- **Route**: `/auth/email/verify-resend`
- **curl**:

  ```curl -X 'POST' \
  'http://127.0.0.1:4000/api/v1/auth/email/verify-resend?token=abc123' \
  -H 'accept: application/json' \
  -d ''
  ```

- **Query Params**:

  ```json
  {
    "token": "abc123"
  }
  ```

- **Response**:
  - 200 Success
    - Response body:
      ```json
      {
        "status": "success",
        "message": "Token refreshed successfully. A new verification email has been sent."
      }
      ```
  - 401 Token is not Expired
    - Response body:
      ```json
      {
        "status": "error",
        "message": "string",
        "code": "AUTH_TOKEN_NOT_EXPIRED",
        "statusCode": 401
      }
      ```
  - 409 Verification Conflict
    - Response body:
      ```json
      {
        "status": "error",
        "message": "string",
        "code": "AUTH_EMAIL_ALREADY_VERIFIED",
        "statusCode": 409
      }
      ```
  - 498 Verification Conflict
    - Response body:
      ```json
      {
        "status": "error",
        "message": "string",
        "code": "AUTH_INVALID_TOKEN",
        "statusCode": 498
      }
      ```
  - 500 Internal Server Error
    - Response body:
      ```json
      {
        "status": "error",
        "message": "Internal server error",
        "code": "AUTH_INTERNAL_SERVER_ERROR",
        "statusCode": 500
      }
      ```

---

## 🔑 **Reset Password Flow**

### ✅ 5. **Request Password Reset**

- **Purpose**: Send a reset password email with token.
- **Method**: `POST`
- **Route**: `/auth/password/reset-request`
- **curl**:

  ```curl -X 'POST' \
  'http://127.0.0.1:4000/api/v1/auth/password/reset-request?email=user@example.com' \
  -H 'accept: application/json' \
  -d ''
  ```

- **Query Params**:

  ```json
  {
    "email": "user@example.com"
  }
  ```

- **Response**:
  - 200 Success
    - Response body:
      ```json
      {
        "status": "success",
        "message": "Reset password email successfully sent for resetPasswordHandler",
        "data": {
          "id": "string"
        }
      }
      ```
  - 400 Bad Request
    - Response body:
      ```json
      {
        "status": "error",
        "message": "string",
        "code": "AUTH_USER_NOT_ACTIVE",
        "statusCode": 400
      }
      ```
  - 404 Not found
    - Response body:
      ```json
      {
        "status": "error",
        "message": "string",
        "code": "AUTH_USER_NOT_FOUND",
        "statusCode": 404
      }
      ```
  - 500 Internal Server Error
    - Response body:
      ```json
      {
        "status": "error",
        "message": "Internal server error",
        "code": "AUTH_INTERNAL_SERVER_ERROR",
        "statusCode": 500
      }
      ```

---

### ✅ 6. **Resend Request Password Reset Link **

- **Purpose**: Resend request when token is expired using userId
- **Method**: `POST`
- **Route**: `/auth/password/reset-resend?userId=000123`
- **curl**:

  ```curl -X 'POST' \
    'http://127.0.0.1:4000/api/v1/auth/password/reset-resend?userId=000123' \
    -H 'accept: application/json' \
    -d ''
  ```

- **Query Params**:

  ```json
  {
    "userId": "000123"
  }
  ```

- **Response**:
  - 200 Success
    - Response body:
      ```json
      {
        "status": "success",
        "message": "Reset password email successfully sent for sendForgotPasswordVerificationEmailHandler"
      }
      ```
  - 404 Not found
    - Response body:
      ```json
      {
        "status": "error",
        "message": "string",
        "code": "AUTH_USER_NOT_FOUND",
        "statusCode": 404
      }
      ```
  - 500 Internal Server Error
    - Response body:
      ```json
      {
        "status": "error",
        "message": "Internal server error",
        "code": "AUTH_INTERNAL_SERVER_ERROR",
        "statusCode": 500
      }
      ```

---

### ✅ 7. **Verify Password Reset Token**

- **(Optional but good for frontends to validate token)**
- **Method**: `GET`
- **Route**: `/auth/password/verify?token=abc123`
- **curl**:

  ```curl -X 'GET' \
    'http://127.0.0.1:4000/api/v1/auth/password/verify?token=000123' \
    -H 'accept: application/json'
  ```

- **Query Params**:

  ```json
  {
    "token": "000123"
  }
  ```

- **Response**:
  - 200 Success
    - Response body:
      ```json
      {
        "status": "success",
        "message": "Reset password token verified successfully"
      }
      ```
  - 401 Token is Expired
    - Response body:
      ```json
      {
        "status": "error",
        "message": "string",
        "code": "AUTH_TOKEN_EXPIRED",
        "statusCode": 401
      }
      ```
  - 403 Token is Used
    - Response body:
      ```json
      {
        "status": "error",
        "message": "string",
        "code": "AUTH_TOKEN_USED",
        "statusCode": 403
      }
      ```
  - 498 Verification Conflict
    - Response body:
      ```json
      {
        "status": "error",
        "message": "string",
        "code": "AUTH_INVALID_TOKEN",
        "statusCode": 498
      }
      ```
  - 500 Internal Server Error
    - Response body:
      ```json
      {
        "status": "error",
        "message": "Internal server error",
        "code": "AUTH_INTERNAL_SERVER_ERROR",
        "statusCode": 500
      }
      ```

---

### ✅ 8. **Reset Password**

- **Purpose**: Actually reset the password using a valid token.
- **Method**: `POST`
- **Route**: `/auth/password/reset`
- **curl**:

  ```curl -X 'POST' \
  'http://127.0.0.1:4000/api/v1/auth/password/reset' \
  -H 'accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{
    "token": "abc123",
    "password": "NewStrongPassword1!"
  }'
  ```

- **Body**:

  ```json
  {
    "token": "abc123",
    "password": "NewStrongPassword1!"
  }
  ```

- **Response**:
  - 200 Success
    - Response body:
      ```json
      {
        "status": "success",
        "message": "Password updated successfully"
      }
      ```
  - 401 Token is Expired
    - Response body:
      ```json
      {
        "status": "error",
        "message": "string",
        "code": "AUTH_TOKEN_EXPIRED",
        "statusCode": 401
      }
      ```
  - 403 Token is Used
    - Response body:
      ```json
      {
        "status": "error",
        "message": "string",
        "code": "AUTH_TOKEN_USED",
        "statusCode": 403
      }
      ```
  - 498 Invalid Token
    - Response body:
      ```json
      {
        "status": "error",
        "message": "string",
        "code": "AUTH_INVALID_TOKEN",
        "statusCode": 498
      }
      ```
  - 500 Internal Server Error
    - Response body:
      ```json
      {
        "status": "error",
        "message": "Internal server error",
        "code": "AUTH_INTERNAL_SERVER_ERROR",
        "statusCode": 500
      }
      ```

---

### ✅ 9. **Get Reset Password Token Expiry Info**

- **Purpose**: Get user reset token details based on userId for showing remaining expire token time.
- **Method**: `POST`
- **Route**: `/auth/password/verification-info?userId=000123`
- **curl**:

  ```curl -X 'GET' \
    'http://127.0.0.1:4000/api/v1/auth/password/verification-info?userId=000123' \
    -H 'accept: application/json'
  ```

- **Query Params**:

  ```json
  {
    "userId": "000123"
  }
  ```

- **Response**:

  - 200 Success
    - Response body:
      ```json
      {
        "status": "success",
        "message": "User email verification info fetched successfully",
        "data": {
          "user": {
            "email": "string",
            "emailVerifiedAt": "2025-04-21T10:04:22.522Z"
          },
          "expiresAt": "2025-04-21T10:04:22.522Z",
          "used": false
        }
      }
      ```
  - 400 Bad Request
    - Response body:
      ```json
      {
        "status": "error",
        "message": "string",
        "code": "AUTH_INVALID_TOKEN",
        "statusCode": 400
      }
      ```
  - 404 Not Found
    - Response body:
      ```json
      {
        "status": "error",
        "message": "string",
        "code": "AUTH_USER_NOT_FOUND",
        "statusCode": 404
      }
      ```
  - 500 Internal Server Error
    - Response body:
      ```json
      {
        "status": "error",
        "message": "Internal server error",
        "code": "AUTH_INTERNAL_SERVER_ERROR",
        "statusCode": 500
      }
      ```

---

## ✅ Final Route Summary

| Method | Route                              | Purpose                                   |
| ------ | ---------------------------------- | ----------------------------------------- |
| POST   | `/auth/email/verify-request`       | Send email verification link using userId |
| POST   | `/auth/email/verify`               | Verify email token                        |
| GET    | `/auth/email/verification-info`    | get user token expiry detail using userId |
| POST   | `/auth/email/verify-resend`        | Send email verification link using token  |
| POST   | `/auth/password/reset-resend`      | Send password reset link using userId     |
| POST   | `/auth/password/reset-request`     | Send password reset link using email      |
| POST   | `/auth/password/reset`             | Reset password with token                 |
| GET    | `/auth/password/verification-info` | get user token expiry detail using userId |
| GET    | `/auth/password/verify`            | Verify reset password token               |

---
