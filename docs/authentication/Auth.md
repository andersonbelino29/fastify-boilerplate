# 📄 Auth Documentation (`auth.md`)

## Overview

This document outlines the authentication flow implemented using Fastify, Prisma, and JWT with access/refresh tokens, and cookies for secure token management. The system ensures secure user registration, login, token management, and logout functionality.

---

## 📁 Project Structure

```
src/
├── routes/
|   └── v1/ 
│       └── auth/index.ts       → Routes for signup, login, refresh-access-token, logout
├── controllers/
│   └── auth.controller.ts      → Handles HTTP requests
├── services/
│   └── auth.service.ts         → Business logic for auth operations
├── plugins/
│   ├── jwt.ts                  → Token generation/verification helpers
│   ├── cookie.ts               → Cookie setup
│   └── authPlugin.ts           → Middleware for protected routes
```

---

## 🔐 Auth Flow

### 1. **User Signup**

- **Route**: `POST /signup`
- User details are saved to the database after password hashing.
- A verification token is generated and emailed to the user.

### 2. **User Login**

- **Route**: `POST /login`
- Validates email and password.
- Generates:
  - `accessToken` (short-lived, 1h)
  - `refreshToken` (long-lived, 7d)
- Stores refreshToken in the `Session` table.
- Refresh token is stored as an **HTTP-only signed cookie**.

### 3. **Refresh Access Token**

- **Route**: `POST /refresh-access-token`
- Verifies refresh token from cookie.
- Checks DB for valid session.
- Issues a new `accessToken`.

### 4. **Logout**

- **Route**: `POST /logout`
- Deletes the session tied to the refresh token.
- Clears the refresh token cookie.

---

## 🧠 Token Strategy

### Access Token

- Short lifespan (1 hour).
- Used in `Authorization: Bearer <token>` header.
- Not stored in DB.

### Refresh Token

- Long lifespan (7 days).
- Stored in:
  - Secure HTTP-only cookie.
  - `Session` table in DB.
- On logout, it's deleted from DB and cookie is cleared.

---

## 🔌 Plugins Used

### `jwtPlugin`

Adds utilities to Fastify instance:

- `generateAccessToken()`
- `generateRefreshToken()`
- `verifyRefreshToken()`

### `cookiePlugin`

Registers `@fastify/cookie`:

- Parses signed HTTP-only cookies.

### `authPlugin`

Adds:

- JWT middleware to verify and attach user info (`jwtAuthenticate`).

#### `jwtAuthenticate` Decorator

The `jwtAuthenticate` decorator is used to authenticate requests and verify user roles. It can be used as middleware in your routes to protect endpoints.

**Parameters:**

- `request` (FastifyRequest): The incoming request object
- `reply` (FastifyReply): The reply object
- `requiredRoles` (Role[]): Optional array of roles that are allowed to access the route

**Functionality:**

1. Verifies the presence of a valid Bearer token in the Authorization header
2. Validates the JWT token
3. If roles are specified, checks if the user has the required role
4. Attaches user information to the request object

**User Object Attached:**

```typescript
request.sessionUser = {
  id: string;
  email: string;
  role: Role;
}
```

**Available Roles:**

- `BUSINESS` (Client)
- `SERVICE_PROVIDER` (Agency)
- `ADMIN`

**Error Codes:**

- `AUTH_MISSING_OR_INVALID_AUTHORIZATION_HEADER` (401): When Authorization header is missing or invalid
- `AUTH_USER_INSUFFICIENT_PERMISSIONS` (403): When user doesn't have required role
- `AUTH_USER_UNAUTHENTICATED` (401): When token verification fails

**Usage Example:**

```typescript
// Protect route for single role
fastify.get(
  "/protected",
  {
    preHandler: (request, reply) => fastify.jwtAuthenticate(request, reply, ["ADMIN"]),
  },
  handler
);

// Protect route for multiple roles
fastify.get(
  "/business-route",
  {
    preHandler: (request, reply) => fastify.jwtAuthenticate(request, reply, ["BUSINESS", "ADMIN"]),
  },
  handler
);

// Just authenticate without role check
fastify.get(
  "/auth-only",
  {
    preHandler: (request, reply) => fastify.jwtAuthenticate(request, reply),
  },
  handler
);
```

---

## ✅ Pros

- **Secure token handling** with access/refresh model.
- **Refresh tokens are revocable**, stored in DB.
- **HttpOnly cookies** prevent XSS.
- **Scalable session tracking** with Prisma Session model.
- **Extensible plugin-based architecture** with Fastify.

---

## ❌ Cons

- ❗ **Access token remains valid until expiry**  
  Even if the user logs out and the session is removed from the DB, the `accessToken` is **not invalidated**.  
  ➤ If a user copies the `accessToken` before logging out and later uses it via Swagger/Postman, **they can still access protected APIs until the token expires**.

  > How to reduce this risk:
  >
  > - Make access tokens expire quickly (e.g., 15–30 mins).
  > - **Use session-based authentication instead of JWT**  
  >   This approach gives more control (like invalidating sessions instantly) and doesn't rely on third-party tokens.

- Managing session state in DB introduces **additional complexity**.

---

## 🔐 Security Considerations

- Use `secure: true` in production to enforce HTTPS for cookies.
- Store secrets like `JWT_SECRET` and `COOKIE_SECRET` in `.env`.
- Protect sensitive routes with `fastify.jwtAuthenticate`.

---

## 📌 Final Notes

This approach balances security and performance using access and refresh tokens, stored securely via cookies and validated via database sessions. While token reuse is a known limitation, it's common in modern authentication flows and can be mitigated with advanced strategies.
