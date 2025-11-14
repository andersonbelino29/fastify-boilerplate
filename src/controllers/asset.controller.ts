import { FastifyReply, FastifyRequest } from "fastify";
import { AssetService } from "../services/asset.service";
import { S3Service } from "../services/s3.service";

import { S3_CONFIG } from "@/config/aws.config";
import {
  GetAssetIdDto,
  GetFileKeyDto,
  UpdateAssetStatusSchemaDto,
  UploadImageDto,
} from "@/schema/asset.schema";
import { SuccessResponseDto } from "@/schema/common.schema";
import { createAppError } from "@/utils/error.utils";
import { BaseController } from "./base.controller";

export class AssetController extends BaseController {
  private s3Service: S3Service;
  private assetService: AssetService;

  constructor() {
    super();
    this.s3Service = new S3Service();
    this.assetService = new AssetService();
  }

  public UploadUrlHandler = async (request: FastifyRequest, reply: FastifyReply) => {
    return this.handleRequest(request, reply, async () => {
      // TODO: Add schema validation
      const { fileType, fileName, fileSize, referenceId, documentType, metadata } =
        request.body as UploadImageDto;

      const uploadedBy = request.sessionUser.id;

      // Validate file size
      if (fileSize > S3_CONFIG.maxFileSize) {
        // 5MB
        const message = `File size exceeds ${S3_CONFIG.maxFileSizeMB}MB limit. Please upload a smaller image.`;
        request.log.error(message);
        throw createAppError({
          statusCode: 400,
          message,
        });
      }

      // Validate file type
      if (!S3_CONFIG.allowedFileTypes.includes(fileType)) {
        const message = `Unsupported file type. Please upload a ${S3_CONFIG.allowedFileTypes.join(", ")} image.`;
        request.log.error(message);
        throw createAppError({
          statusCode: 400,
          message,
        });
      }

      const existingAsset = await this.assetService.getExistingDocument({
        referenceId,
        documentType,
      });

      // Remove asset from database and s3 bucket if already exist with same reference id and documentType
      if (existingAsset) {
        request.log.info(
          `Deleting existing asset (ID: ${existingAsset.id}) - Document type: ${documentType}, Reference ID: ${referenceId}`
        );
        await this.s3Service.deleteFileByKey(existingAsset.fileKey);
        await this.assetService.deleteAsset(existingAsset.id);
        request.log.info(`Deleted asset: ${existingAsset.id}`);
      }

      request.log.info(`Generating upload URL for file: ${fileName} with type: ${fileType}`);
      const { uploadUrl, fileKey } = await this.s3Service.generateUploadUrl(fileType, fileName);
      request.log.info(`Successfully generated presigned upload URL for file with key: ${fileKey}`);

      // Create asset record
      const asset = await this.assetService.createAsset({
        fileKey,
        fileName,
        fileType,
        fileSize,
        documentType,
        referenceId,
        uploadedBy,
        metadata,
      });
      request.log.info(`Successfully created asset record!`);

      return {
        data: {
          uploadUrl,
          fileKey,
          assetId: asset.id,
        },
        message: "Upload URL generated successfully",
        status: "success",
        statusCode: 201,
      };
    });
  };

  public fileSignedUrlHandler = async (request: FastifyRequest, reply: FastifyReply) => {
    return this.handleRequest<SuccessResponseDto>(
      request,
      reply,
      async (): Promise<SuccessResponseDto> => {
        const { fileKey } = request.body as GetFileKeyDto;

        await this.assetService.updateAssetStatusAsCompleted(fileKey);

        const fileUrl = await this.s3Service.getFileUrl(fileKey);
        request.log.info(`Generated file URL for: ${fileKey}`);

        return {
          status: "success",
          data: { fileUrl },
          message: "Successfully generated file URL!",
          statusCode: 200,
        };
      }
    );
  };

  public updateAssetStatusHandler = async (request: FastifyRequest, reply: FastifyReply) => {
    return this.handleRequest<SuccessResponseDto>(
      request,
      reply,
      async (): Promise<SuccessResponseDto> => {
        const { assetId } = request.params as GetAssetIdDto;
        const uploadStatus = request.body as UpdateAssetStatusSchemaDto;

        const asset = await this.assetService.updateAssetStatus(assetId, uploadStatus);
        request.log.info(`Updated asset status: ${assetId} to ${uploadStatus.uploadStatus}`);

        return {
          data: { asset },
          message: "Asset status updated successfully",
          status: "success",
          statusCode: 200,
        };
      }
    );
  };

  // TODO: assets related handler function based on feature requirements
  public getAssetHandler = async (request: FastifyRequest, reply: FastifyReply) => {
    return this.handleRequest<SuccessResponseDto>(
      request,
      reply,
      async (): Promise<SuccessResponseDto> => {
        const { assetId } = request.params as GetAssetIdDto;

        const asset = await this.assetService.getAsset(assetId);
        const fileUrl = await this.s3Service.getFileUrl(asset.fileKey);

        return {
          data: { asset, signedUrl: fileUrl },
          message: "Asset retrieved successfully",
          status: "success",
          statusCode: 200,
        };
      }
    );
  };

  public deleteAssetHandler = async (
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<FastifyReply> => {
    return this.handleRequest<SuccessResponseDto>(
      request,
      reply,
      async (): Promise<SuccessResponseDto> => {
        // TODO: Add schema validation
        const { assetId } = request.params as GetAssetIdDto;

        const asset = await this.assetService.getAsset(assetId);
        request.log.info(`Retrieved asset: ${assetId}`);

        // Remove asset from table and s3 bucket
        await this.s3Service.deleteFileByKey(asset.fileKey);
        request.log.info(`Successfully deleted file: ${asset.fileKey}`);

        // Remove asset from database
        await this.assetService.deleteAsset(assetId);
        request.log.info(`Deleted asset: ${assetId}`);

        return {
          message: "Asset deleted successfully",
          status: "success",
          statusCode: 200,
        };
      }
    );
  };

  public listAllAssetsHandler = async (request: FastifyRequest, reply: FastifyReply) => {
    return this.handleRequest<SuccessResponseDto>(
      request,
      reply,
      async (): Promise<SuccessResponseDto> => {
        const { referenceId } = request.query as { referenceId: string };

        const assets = await this.assetService.getAllAssets(referenceId);

        return {
          data: { assets: assets },
          message: "Assets retrieved successfully",
          status: "success",
          statusCode: 200,
        };
      }
    );
  };
}
