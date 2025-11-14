# 📄 Asset Documentation (`Asset.md`)

This document outlines the asset management flow implemented using Fastify, Prisma, and AWS S3 for file storage. The system provides functionality for uploading, retrieving, updating, and deleting assets with secure access control.

## ⚙️ Pre-requisites & Configuration

Before using the asset upload system, ensure the following configurations are in place:

### 1. Environment Variables (Local Development)

Set the following environment variables in your `.env` file (see `.env.example`):

```env
# AWS S3 Configuration
AWS_REGION=your-region
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_S3_BUCKET_NAME=your-bucket-name
```

- **AWS_REGION**: The AWS region where your S3 bucket is located (e.g., `us-east-1`).
- **AWS_ACCESS_KEY_ID** and **AWS_SECRET_ACCESS_KEY**: Credentials for an IAM user with S3 access.
- **AWS_S3_BUCKET_NAME**: The name of your S3 bucket.

> **Tip:** Never commit your `.env` file or credentials to version control.

### 2. S3 Bucket Setup (AWS Console)

- **Create the S3 bucket** in your AWS account if it does not already exist.
- **Restrict Public Access**:
  - In the AWS S3 Console, select your bucket.
  - Go to the **Permissions** tab.
  - Under **Block public access (bucket settings)**, ensure all options are **enabled** (checked).
  - This prevents public access to your files; all access should be via signed URLs only.

### 3. Change File Size Limit & Expiration Time

You can adjust these settings in `src/config/settings.ts`:

```ts
export const MAX_FILE_SIZE_MB = 5; // Maximum file size in MB (default: 5MB)
export const MAX_FILE_SIZE = MAX_FILE_SIZE_MB * 1024 * 1024; // MB to Bytes
export const ASSET_ACCESS_EXPIRATION_TIME_IN_SECONDS = 180; // Signed URL expiration (default: 3 minutes)
export const FILE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"];
```

- **To change the file size limit**: Update `MAX_FILE_SIZE_MB`.
- **To change the signed URL expiration**: Update `ASSET_ACCESS_EXPIRATION_TIME_IN_SECONDS`.

> **Note:** The allowed file types can also be modified in the `FILE_TYPES` array.

---

This document outlines the asset management flow implemented using Fastify, Prisma, and AWS S3 for file storage. The system provides functionality for uploading, retrieving, updating, and deleting assets with secure access control.

## 🔄 Asset Upload Flow

### Overview

The asset upload process follows a two-step flow to securely handle file uploads to AWS S3:

1. **Pre-signed URL Generation**
2. **Direct Upload to S3**
3. **Asset Record Creation**

### Step-by-Step Flow

1. **Client Initiates Upload**

   - Client sends request with file metadata (type, size, name)
   - System validates file size (max ${MAX_FILE_SIZE_MB}MB) and type

2. **Generate Pre-signed URL**

   - Backend generates temporary S3 pre-signed URL
   - URL expires in ${ASSET_ACCESS_EXPIRATION_TIME_IN_SECONDS} seconds
   - Creates preliminary asset record in database

3. **Direct Upload**

   - Client uploads file directly to S3 using pre-signed URL
   - Bypasses server to optimize performance
   - S3 validates upload against pre-signed policy

4. **Asset Record Update**
   - Asset status is updated to "COMPLETED" upon successful upload
   - Asset status is marked as "FAILED" if upload is unsuccessful
   - Asset becomes available for access

### Security Measures

- **Pre-signed URLs**: Temporary, secure access for uploads
- **Size Validation**: Enforces maximum file size limit
- **Type Validation**: Restricts to allowed file types
- **Access Control**: Assets tied to specific users/entities
- **Environment Isolation**: Separate S3 buckets per environment:
  - Test: assets-test-data

### Error Handling

- Invalid file type/size: Returns 400 Bad Request
- Upload URL generation failure: Returns 400 Bad Request
- S3 upload failure: Client receives S3 error response
- Database operation failure: Returns 500 Internal Error

---

## 📁 Project Structure

```
src/
├── routes/
| └── v1/
│     └── asset/index.ts    → Routes for asset management
├── controllers/
│ └── asset.controller.ts   → Handles HTTP requests for assets
├── services/
│ ├── asset.service.ts      → Business logic for asset operations
│ └── s3.service.ts         → AWS S3 operations
└── schema/
    └── asset.schema.ts    → Asset-related schemas and types
prisma/
|   └── schema.prisma      → Database schema including Asset model

```

## 🗂️ Asset Routes

### 1. **Generate Upload URL**

- **Purpose**: Generate a pre-signed URL for uploading files to S3
- **Method**: `POST`
- **Route**: `api/v1/asset/upload-url`
- **Authentication**: Required
- **Body**:
  ```json
  {
    "fileType": "image/jpeg",
    "fileName": "example.jpg",
    "fileSize": 1024000,
    "referenceId": "user-123",
    "documentType": "PROFILE_PICTURE"
  }
  ```
- **Response**:
  - 201 Created
    ```json
    {
      "status": "success",
      "data": {
        "uploadUrl": "https://s3-presigned-url",
        "fileKey": "unique-file-key",
        "assetId": "asset-uuid"
      },
      "message": "Upload URL generated successfully",
      "statusCode": 201
    }
    ```
  - 400 Invalid request data
    ```json
    {
      "status": "error",
      "message": "Invalid request data",
      "statusCode": 400
    }
    ```
  - 400 Missing required fields
    ```json
    {
      "status": "error",
      "message": "Missing required fields",
      "statusCode": 400
    }
    ```
  - 400 File size exceeds limit
    ```json
    {
      "status": "error",
      "message": "File size exceeds limit",
      "statusCode": 400
    }
    ```
  - 400 Invalid file type
    ```json
    {
      "status": "error",
      "message": "Invalid file type",
      "statusCode": 400
    }
    ```
  - 500 Internal Server Error
    ```json
    {
      "status": "error",
      "message": "Internal server error",
      "statusCode": 500
    }
    ```

### 2. **Get File Signed URL**

- **Purpose**: Get a signed URL to access a file
- **Method**: `POST`
- **Route**: `/api/v1/asset/file-signed-url`
- **Authentication**: Required
- **Body**:
  ```json
  {
    "fileKey": "unique-file-key"
  }
  ```
- **Response**:
  - 200 Success
    ```json
    {
      "status": "success",
      "data": {
        "fileUrl": "https://s3-signed-url"
      },
      "message": "File URL generated successfully",
      "statusCode": 200
    }
    ```
  - 400 Validation Error
    ```json
    {
      "status": "error",
      "message": "Invalid request data",
      "statusCode": 400
    }
    ```
  - 400 Bad Request
    ```json
    {
      "status": "error",
      "message": "File key is required",
      "statusCode": 400
    }
    ```
  - 500 Internal Server Error
    ```json
    {
      "status": "error",
      "message": "Internal server error",
      "statusCode": 500
    }
    ```

### 3. **Update Asset Status**

- **Purpose**: Update the status of an asset
- **Method**: `PATCH`
- **Route**: `/api/v1/asset/:assetId/status`
- **Authentication**: Required
- **Params**:
  ```json
  {
    "assetId": "asset-uuid"
  }
  ```
- **Body**:
  ```json
  {
    "uploadStatus": "COMPLETED"
  }
  ```
- **Response**:
  - 200 Success
    ```json
    {
      "status": "success",
      "data": {
        "asset": {
          "id": "asset-uuid",
          "uploadStatus": "COMPLETED"
          // ... asset properties
        }
      },
      "message": "Asset status updated successfully",
      "statusCode": 200
    }
    ```
  - 400 Validation Error
    ```json
    {
      "status": "error",
      "message": "Invalid request data",
      "statusCode": 400
    }
    ```
  - 400 Bad Request
    ```json
    {
      "status": "error",
      "message": "Asset ID is required",
      "statusCode": 400
    }
    ```
  - 500 Internal Server Error
    ```json
    {
      "status": "error",
      "message": "Failed to update asset status",
      "statusCode": 500
    }
    ```

### 4. **Get Asset**

- **Purpose**: Retrieve asset details by ID
- **Method**: `GET`
- **Route**: `/api/v1/asset/:assetId`
- **Params**:
  ```json
  {
    "assetId": "asset-uuid"
  }
  ```
- **Authentication**: Required
- **Response**:
  - 200 Success
    ```json
    {
      "status": "success",
      "data": {
        "asset": {
          "id": "asset-uuid"
          // ... asset properties
        },
        "signedUrl": "https://s3-signed-url"
      },
      "message": "Asset retrieved successfully",
      "statusCode": 200
    }
    ```
  - 400 Validation Error
    ```json
    {
      "status": "error",
      "message": "Invalid request data",
      "statusCode": 400
    }
    ```
  - 400 Bad Request
    ```json
    {
      "status": "error",
      "message": "Asset ID is required",
      "statusCode": 400
    }
    ```
  - 404 Not Found
    ```json
    {
      "status": "error",
      "message": "Asset not found",
      "statusCode": 404
    }
    ```
  - 500 Internal Server Error
    ```json
    {
      "status": "error",
      "message": "Failed to retrieve asset",
      "statusCode": 500
    }
    ```

### 5. **Delete Asset**

- **Purpose**: Delete an asset and its associated S3 file
- **Method**: `DELETE`
- **Route**: `/api/v1/asset/:assetId`
- **Params**:
  ```json
  {
    "assetId": "asset-uuid"
  }
  ```
- **Authentication**: Required
- **Response**:
  - 200 Success
    ```json
    {
      "status": "success",
      "message": "Asset deleted successfully",
      "statusCode": 200
    }
    ```
  - 400 Validation Error
    ```json
    {
      "status": "error",
      "message": "Invalid request data",
      "statusCode": 400
    }
    ```
  - 404 Not Found
    ```json
    {
      "status": "error",
      "message": "Asset not found",
      "statusCode": 404
    }
    ```
  - 500 Internal Server Error
    ```json
    {
      "status": "error",
      "message": "Failed to delete asset",
      "statusCode": 500
    }
    ```

### 6. **List Assets**

- **Purpose**: Retrieve a list of all assets
- **Method**: `GET`
- **Route**: `/api/v1/asset/list`
- **Query Params**:
  ```json
  {
    "referenceId": "reference-uuid"
  }
  ```
- **Authentication**: Required
- **Response**:
  - 200 Success
    ```json
    {
      "status": "success",
      "message": "Assets retrieved successfully",
      "statusCode": 200,
      "data":{
        "assets": [
          {
            "id": "asset-uuid",
            // ... asset properties
          }
          {
            "id": "asset-uuid",
            // ... asset properties
          }
        ],
      },
    }
    ```
  - 400 Validation Error
    ```json
    {
      "status": "error",
      "message": "Invalid request data",
      "statusCode": 400
    }
    ```
  - 500 Internal Server Error
    ```json
    {
      "status": "error",
      "message": "Internal server error",
      "statusCode": 500
    }
    ```

---

## 🔐 Security Considerations

- All routes are protected with JWT authentication
- File size limits are enforced (5MB default)
- Signed URLs have expiration times
- Document types are validated
- Existing assets are automatically replaced when uploading new ones with the same reference and document type

---

## 📌 Implementation Notes

- Uses AWS S3 for file storage
- Implements singleton pattern for services
- Database Tracking:
  - Each asset is recorded in the database with metadata
  - Tracks upload status (PENDING, COMPLETED, FAILED)
  - Stores file information (name, type, size, etc.)
  - Links assets to users
  - Maintains asset metadata in database
- Supports various document types like USER_PROFILE_IMAGE, COVER_IMAGE
- Handles file cleanup on both S3 and database when deleting assets
- Tracks upload status (PENDING, COMPLETED, FAILED)
- When a user uploads a new image for an existing document type (USER_PROFILE_IMAGE, or COVER_IMAGE), the system automatically deletes the previous image from both the database and S3 storage before storing the new one.
- Currently, this flow only supports single file upload. Future enhancements will include support for multiple file uploads based on specific requirements.
