import { S3Client } from "@aws-sdk/client-s3";
import {
  ASSET_ACCESS_EXPIRATION_TIME_IN_SECONDS,
  FILE_TYPES,
  MAX_FILE_SIZE,
  MAX_FILE_SIZE_MB,
} from "./settings";

export const AWS_CONFIG = {
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
};

export const S3_CONFIG = {
  bucketName: process.env.AWS_S3_BUCKET_NAME,
  maxFileSizeMB: MAX_FILE_SIZE_MB,
  maxFileSize: MAX_FILE_SIZE, // Bytes to MB
  // TODO: Keep allowedFileTypes validation in sync between the front-end and back-end whenever changes are made.
  allowedFileTypes: FILE_TYPES,
  expiresIn: ASSET_ACCESS_EXPIRATION_TIME_IN_SECONDS,
};

export const s3Client = new S3Client(process.env.ENVIRONMENT === "local" ? AWS_CONFIG : "");
