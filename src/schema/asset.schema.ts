import { AssetUploadStatus, DocumentType } from "@prisma/client";
import { strictObject, z } from "zod";
import { createErrorResponse, JWTSecurityOption, SuccessResponseSchema } from "./common.schema";
import { S3_CONFIG } from "@/config/aws.config";

export const AssetSchema = z.object({
  id: z.string().uuid(),
  fileKey: z.string(),
  fileName: z.string(),
  fileType: z.string(),
  fileSize: z.number(),
  uploadStatus: z.nativeEnum(AssetUploadStatus),
  documentType: z.nativeEnum(DocumentType),
  createdAt: z.date(),
  updatedAt: z.date(),
  referenceId: z.string().uuid(), // Reference to the user who uploaded the asset
  metadata: z.record(z.any()).optional().nullable(), // For any additional metadata
  uploadedBy: z.string().uuid(), // Reference to the user who uploaded the asset
});

export type Asset = z.infer<typeof AssetSchema>;

const UploadImageSchema = AssetSchema.pick({
  fileType: true,
  fileName: true,
  fileSize: true,
  referenceId: true,
  documentType: true,
  metadata: true,
});
export type UploadImageDto = z.infer<typeof UploadImageSchema>;


const GetFileKeySchema = strictObject({
  fileKey: z.string(),
});
export type GetFileKeyDto = z.infer<typeof GetFileKeySchema>;

const GetAssetIdSchema = strictObject({
  assetId: z.string(),
});
export type GetAssetIdDto = z.infer<typeof GetAssetIdSchema>;

const UpdateAssetStatusSchema = strictObject({
  uploadStatus: z.nativeEnum(AssetUploadStatus, { message: "Invalid Status Type." }),
});
export type UpdateAssetStatusSchemaDto = z.infer<typeof UpdateAssetStatusSchema>;

// Schema for creating a new asset
export const CreateAssetSchema = AssetSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  uploadStatus: true,
});
export type CreateAsset = z.infer<typeof CreateAssetSchema>;

// Schema for get existing asset
export const GetExistingAssetSchema = z.object({
  documentType: z.nativeEnum(DocumentType),
  referenceId: z.string().uuid(),
});
export type GetExistingAsset = z.infer<typeof GetExistingAssetSchema>;

const UploadImageResponseSchema = SuccessResponseSchema.extend({
  data: z.object({
    uploadUrl: z.string(),
    fileKey: z.string(),
    assetId: z.string(),
  }),
}).describe("Success Response");

// Schema for generate signed url to upload file to s3 bucket
const UploadURLRouteSchema = {
  body: UploadImageSchema,
  description: `Generate a signed URL to upload file to S3 bucket. This endpoint:
1. Validates file size (max ${S3_CONFIG.maxFileSizeMB}MB) and type (${S3_CONFIG.allowedFileTypes.join(", ")})
2. Checks for existing assets with the same referenceId and documentType
3. If an existing asset is found, it is deleted from both S3 and database
4. Generates a pre-signed URL for direct S3 upload
5. Creates a preliminary asset record in the database with PENDING status
6. Returns the upload URL, file key, and asset ID for frontend use

The pre-signed URL allows secure, direct upload to S3 without passing through the server.`,
  tags: ["Asset"],
  response: {
    201: UploadImageResponseSchema,
    400: z.union([
      createErrorResponse("Invalid request data", "VALIDATION_ERROR", 400),
      createErrorResponse("Missing required fields", "BAD_REQUEST", 400),
      createErrorResponse("File size exceeds limit", "BAD_REQUEST", 400),
      createErrorResponse("Invalid file type", "BAD_REQUEST", 400),
    ]),
    500: createErrorResponse("Internal server error", "AUTH_INTERNAL_SERVER_ERROR", 500),
  },
  ...JWTSecurityOption,
};

const GetFileUrlResponseSchema = SuccessResponseSchema.extend({
  data: z.object({
    fileUrl: z.string(),
  }),
}).describe("Success Response");

// Schema for get file url from s3 bucket
const GetFileSignedUrlRouteSchema = {
  body: GetFileKeySchema,
  tags: ["Asset"],
  description: `Get a signed URL to download file from S3 bucket. This endpoint:
1. Validates file key
2. Generates a signed URL for direct S3 download
3. Returns the file URL for frontend use`,
  response: {
    200: GetFileUrlResponseSchema,
    400: z.union([
      createErrorResponse("Invalid request data", "VALIDATION_ERROR", 400),
      createErrorResponse("File key is required", "BAD_REQUEST", 400),
    ]),
    500: createErrorResponse("Internal server error", "AUTH_INTERNAL_SERVER_ERROR", 500),
  },
  ...JWTSecurityOption,
};

const UpdateAssetStatusResponseSchema = SuccessResponseSchema.extend({
  data: z.object({
    asset: AssetSchema,
  }),
}).describe("Success Response");

// Schema for get asset status
const UpdateAssetStatusRouteSchema = {
  body: UpdateAssetStatusSchema,
  params: GetAssetIdSchema,
  tags: ["Asset"],
  description: `Update the status of an asset. This endpoint:
1. Validates the asset ID
2. Updates the asset status in the database
3. Returns the updated asset`,
  response: {
    200: UpdateAssetStatusResponseSchema,
    400: z.union([
      createErrorResponse("Invalid request data", "VALIDATION_ERROR", 400),
      createErrorResponse("Asset ID is required", "BAD_REQUEST", 400),
    ]),
    500: createErrorResponse("Internal server error", "AUTH_INTERNAL_SERVER_ERROR", 500),
  },
  ...JWTSecurityOption,
};

const GetAssetResponseSchema = SuccessResponseSchema.extend({
  data: z.object({ asset: AssetSchema, signedUrl: z.string() }),
}).describe("Success Response");

const GetAssetRouteSchema = {
  params: GetAssetIdSchema,
  tags: ["Asset"],
  description: `Get an asset by assetId. This endpoint:
1. Validates the assetId
2. Returns the asset with the signed URL`,
  response: {
    200: GetAssetResponseSchema,
    400: z.union([
      createErrorResponse("Invalid request data", "VALIDATION_ERROR", 400),
      createErrorResponse("assetId is required", "BAD_REQUEST", 400),
    ]),
    500: createErrorResponse("Internal server error", "AUTH_INTERNAL_SERVER_ERROR", 500),
  },
  ...JWTSecurityOption,
};

const DeleteAssetRouteSchema = {
  params: GetAssetIdSchema,
  tags: ["Asset"],
  description: `Delete an asset by assetId. This endpoint:
1. Validates the assetId
2. Deletes the asset from the database and S3 bucket
3. Returns a success message`,
  response: {
    200: SuccessResponseSchema,
    400: createErrorResponse("Invalid request data", "VALIDATION_ERROR", 400),
    404: createErrorResponse("File not found", "NOT_FOUND", 404),
    500: createErrorResponse("Internal server error", "AUTH_INTERNAL_SERVER_ERROR", 500),
  },
  ...JWTSecurityOption,
};

const GetAssetsResponseSchema = SuccessResponseSchema.extend({
  data: z.object({ assets: z.array(AssetSchema) }),
}).describe("Success Response");

// Request Schema for search
export const AssetsRequestSchema = strictObject({
  referenceId: z.string().optional(),
});

const ListAssetsRouteSchema = {
  querystring: AssetsRequestSchema,
  tags: ["Asset"],
  description: `Retrieve an asset by referenceId, which can be userId, depending on the asset being queried.`,
  response: {
    200: GetAssetsResponseSchema,
    400: z.union([
      createErrorResponse("Invalid request data", "VALIDATION_ERROR", 400),
      createErrorResponse("referenceId is required", "BAD_REQUEST", 400),
    ]),
    500: createErrorResponse("Internal server error", "AUTH_INTERNAL_SERVER_ERROR", 500),
  },
  ...JWTSecurityOption,
};

export {
  DeleteAssetRouteSchema,
  GetAssetRouteSchema,
  UpdateAssetStatusRouteSchema as GetAssetStatusRouteSchema,
  GetFileSignedUrlRouteSchema,
  UploadURLRouteSchema,
  ListAssetsRouteSchema,
};
