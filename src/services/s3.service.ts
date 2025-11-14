import { generateFilename } from "@/utils/file.utils";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { S3_CONFIG, s3Client } from "../config/aws.config";

export class S3Service {
  constructor() {}

  /**
   * generateUploadUrl
   * @param fileType
   * @param fileName
   * @returns
   * @description Generate a signed URL to upload file to S3 bucket
   */
  public async generateUploadUrl(
    fileType: string,
    fileName: string
  ): Promise<{ uploadUrl: string; fileKey: string }> {
    const fileKey = generateFilename(fileName);
    const command = new PutObjectCommand({
      Bucket: S3_CONFIG.bucketName,
      Key: fileKey,
      ContentType: fileType,
    });

    const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: S3_CONFIG.expiresIn });

    return { uploadUrl, fileKey };
  }

  /**
   * getFileUrl
   * @param fileKey
   * @returns
   * @description Get a signed URL to download file from S3 bucket
   */
  public async getFileUrl(fileKey: string): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: S3_CONFIG.bucketName,
      Key: fileKey,
    });

    const fileUrl = await getSignedUrl(s3Client, command, { expiresIn: S3_CONFIG.expiresIn });

    return fileUrl;
  }

  /**
   * deleteFileByKey
   * @param fileKey
   * @returns
   * @description Delete a file from S3 bucket
   */
  public async deleteFileByKey(fileKey: string) {
    const command = new DeleteObjectCommand({
      Bucket: S3_CONFIG.bucketName,
      Key: fileKey,
    });

    await s3Client.send(command);
  }
}
