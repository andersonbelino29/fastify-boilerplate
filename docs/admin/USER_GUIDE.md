# API for Fetching the Admin Data

---

## **Get dashboard data**

### ✅ 1. **Request for statistical details (total, unapproved, unverified) specifically for admin users only.**

- **Purpose**: Get users data for admin user.
- **Method**: `GET`
- **Route**: `/dashboard/stats`
- **curl**:

  ```curl
  curl -X 'GET' \
  'http://127.0.0.1:4000/api/v1/admin/dashboard/stats' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer <token>'
  ```

- **Response**:

  - 200 success

    - Response body:
      ```json
      {
        "data": {
            "totalUser" : 1,
            "unVerifiedUser" : 0,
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

---

### ✅ 2. **Request for user metrics to visualise the number of users who have registered within a specific date range.**

- **Purpose**: Get dashboard data for admin user.
- **Method**: `GET`
- **Route**: `/admin/dashboard/user-metrics`
- **curl**:
  ```curl
  curl -X 'POST' \
    'http://127.0.0.1:4000/api/v1/admin/dashboard/user-metrics?range=5' \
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
        "data": [

                { "date" : "2024-06-10", "count" : 2},
                { "date" : "2024-06-11", "count" : 4}
            ],
        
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

  - 500 Internal Server Error
    - Response body:
      ```json
      {
        "status": "error",
        "message": "Internal server error",
        "code": "AUTH_INTERNAL_SERVER_ERROR",
        "statusCode": 500
      }
---
