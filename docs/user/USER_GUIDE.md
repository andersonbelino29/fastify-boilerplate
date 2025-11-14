# API for Fetching the users Data

---

## **Get users data**

### ✅ 1. **Request For get users data accessible for admin user only**

- **Purpose**: Get users data for admin user.
- **Method**: `GET`
- **Route**: `/users/`
- **curl**:

  ```curl
  curl -X 'GET' \
  'http://127.0.0.1:4000/api/v1/users/?page=1&limit=10&sortBy=createdAt&sortOrder=desc&searchTerm=a&filters=%7B%22role%22%3A%20%22USER%22%7D' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer <token>'
  ```

- **Query Params**:

  ```json
  {
    "page": <page>,
    "limit": <limit>,
    "sortBy": <sortBy>,
    "sortOrder": <sortOrder>,
    "searchTerm": <searchTerm>,
    "filters": <filters>,
  }
  ```

- **Response**:

  - 200 success

    - Response body:
      ```json
      {
        "data": {
          "users": [
            {
              "id": "f357e7e1-ea1c-4d9b-9a66-3e831119bab5",
              "email": "tom.demo@test.com",
              "firstName": "Tom",
              "lastName": "Henry",
              "isActive": true,
              "emailVerifiedAt": "2025-04-23T10:22:46.597Z",
              "createdAt": "2025-04-23T10:05:16.741Z",
              "updatedAt": "2025-04-23T10:24:34.053Z",
              "role": "ADMIN"
            }
          ],
          "meta": {
            "total": 0,
            "page": 0,
            "limit": 0
          }
        },
        "status": "success"
      }
      ```

  - 403 Error: Forbidden

    - Response body:
      ```json
      {
        "message": "Insufficient permissions",
        "statusCode": 403,
        "status": "error",
        "code": "AUTH_USER_INSUFFICIENT_PERMISSIONS"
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
  - 400 Bad Request
    - Response body:
      ```json
      {
        "status": "error",
        "message": "Invalid filter value.",
        "code": "BAD_REQUEST",
        "statusCode": 400
      }
      ```

- 🧠 **Notes** on Filtering Support:

  ✅ Built-in Filters

  The backend supports the following top-level filters by default:
  - role: Filter by user role (e.g., "ADMIN", "USER")
  - emailVerifiedAt: Boolean filter to check if email is verified
  - status: Boolean filter for active/inactive users

  🛠️ Generic Filtering (Exact Match)

    You can pass **simple key-value pairs** for exact matches on top-level user properties (e.g.):
    ```json
    {
      "firstName": "John",
      "email": "example@test.com"
    }
    ```

    **⚙️ Advanced Filtering (Customizable)**

    For advanced filtering needs, such as:

    - Combining multiple conditions (AND / OR)
    - Partial matches (e.g., LIKE, contains)
    - Range filters (e.g., filtering by a date range)
    - Nested fields or relationships (e.g., filtering inside other relations)

    You can **extend the existing backend service logic** to support these cases.
      This scaffold is designed to be easily customizable to fit your application’s needs.

---

### ✅ 2. **Request for creating a user accessible for admin user only**

- **Purpose**: Allows an admin to create a new user..
- **Method**: `POST`
- **Route**: `/users/`
- **curl**:

  ```curl
  curl -X 'POST' \
  'http://127.0.0.1:4000/api/v1/users/' \
  -H 'accept: application/json' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <token>' \
  -d '{
    "email": "new.user@test.com",
    "password": "securePassword@123",
    "role": "ADMIN",
    "firstName": "New",
    "lastName": "User",
  }'
  ```

- **Response**:

  - 200 success

    - Response body:
      ```json
      {
        "data": {
          "id": "uuid",
          "email": "new.user@test.com",
          "firstName": "New",
          "lastName": "User",
          "isActive": true,
          "emailVerifiedAt": null,
          "createdAt": "timestamp",
          "updatedAt": "timestamp",
          "role": "ADMIN"
        },
        "status": "success"
      }
      ```

  - 201 success

    - Response body:
      ```json
      {
        "data": {
          "id": "uuid",
          "email": "new.user@test.com",
          "firstName": "New",
          "lastName": "User",
          "isActive": true,
          "emailVerifiedAt": null,
          "createdAt": "timestamp",
          "updatedAt": "timestamp",
          "role": "ADMIN"
        },
        "status": "success"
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

---

### ✅ 3. **Request for fetching user by ID accessible for admin user only**

- **Purpose**: Retrieve a single user's details by ID.
- **Method**: `GET`
- **Route**: `/users/:id`
- **curl**:

  ```curl
  curl -X 'GET' \
  'http://127.0.0.1:4000/api/v1/users/UUID-HERE' \
  -H 'accept: application/json' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <token>' \
  ```

- **Response**:

  - 200 success

    - Response body:
      ```json
      {
        "data": {
          "id": "uuid",
          "email": "new.user@test.com",
          "firstName": "New",
          "lastName": "User",
          "isActive": true,
          "emailVerifiedAt": null,
          "createdAt": "timestamp",
          "updatedAt": "timestamp",
          "role": "ADMIN"
        },
        "status": "success"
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

---

### ✅ 4. **Request for updating a user accessible for admin user only**

- **Purpose**: Retrieve a single user's details by ID.
- **Method**: `PATCH`
- **Route**: `/users/:id`
- **curl**:

  ```curl
  curl -X 'PATCH' \
  'http://127.0.0.1:4000/api/v1/users/UUID-HERE' \
  -H 'accept: application/json' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <token>' \
  -d '{
    "firstName": "Updated",
    "lastName": "User",
    "isActive": true,
    "role": "ADMIN",
  }'

  ```

- **Response**:

  - 200 success

    - Response body:
      ```json
      {
        "data": {
          "id": "uuid",
          "email": "new.user@test.com",
          "firstName": "New",
          "lastName": "User",
          "isActive": true,
          "emailVerifiedAt": null,
          "createdAt": "timestamp",
          "updatedAt": "timestamp",
          "role": "ADMIN"
        },
        "status": "success"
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

---

### ✅ 5. **Request for deleting a user accessible for admin user only**

- **Purpose**: Retrieve a single user's details by ID.
- **Method**: `DELETE`
- **Route**: `/users/:id`
- **curl**:

  ```curl
  curl -X 'DELETE' \
  'http://127.0.0.1:4000/api/v1/users/UUID-HERE' \
  -H 'accept: application/json' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer <token>' \
  ```

- **Response**:

  - 200 success

    - Response body:
      ```json
      {
        "data": {},
        "status": "success",
        "message": "User deleted successfully",
        "statusCode": 200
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

---

### ✅ 6. **Request To get user details based on token**

- **Purpose**: Get logged in user details.
- **Method**: `GET`
- **Route**: `/users/loggedin-user-details`
- **curl**:
  ```curl
  curl -X 'POST' \
    'http://127.0.0.1:4000/api/v1/users/loggedin-user-details' \
    -H 'accept: application/json' \
    -H 'Authorization: Bearer <token> \
    -H 'Content-Type: application/json' \
    -d '{
    "token": <token>
  }'
  ```

- **Response**:

  - 200 success

    - Response body:
      ```json
      {
        "data": {
          "users": {
            "id": "f357e7e1-ea1c-4d9b-9a66-3e831119bab5",
            "email": "tom.demo@test.com",
            "firstName": "Tom",
            "lastName": "Henry",
            "isActive": true,
            "emailVerifiedAt": "2025-04-23T10:22:46.597Z",
            "createdAt": "2025-04-23T10:05:16.741Z",
            "updatedAt": "2025-04-23T10:24:34.053Z",
            "role": "ADMIN"
          }
        },
        "status": "string"
      }
      ```

  - 400 Bad Request
    - Response body:
      ```json
      {
        "status": "error",
        "statusCode": 400,
        "code": "AUTH_BAD_REQUEST",
        "message": "Bad Request"
      }
      ```
---

### ✅ 7. **Request to get user verification token status by user ID (Admin only)**

- **Purpose**: Retrieve the verification token status for a specific user.
- **Method**: `GET`
- **Route**: `/users/verification-token-status/:id`
- **curl**:
  ```curl
  curl -X 'POST' \
    'http://127.0.0.1:4000/api/v1/users/verification-token-status/:id' \
    -H 'accept: application/json' \
    -H 'Authorization: Bearer <token> \
    -H 'Content-Type: application/json' \
    -d '{
    "token": <token>
  }'
  ```

- **Response**:

  - 404 Not found

    - Response body:
      ```json
      {
        "status": "error",
        "message": "string",
        "code": "NOT_FOUND",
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
