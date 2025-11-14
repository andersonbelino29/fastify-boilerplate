import { createAppError } from "@/utils/error.utils";
import {
  Asset,
  CreateAsset,
  GetExistingAsset,
  UpdateAssetStatusSchemaDto,
} from "../schema/asset.schema";
import { BaseService } from "./base.service";

export class AssetService extends BaseService {
  constructor() {
    super();
  }

  /**
   * getAssetByFileKey
   * @param fileKey
   * @returns
   * @description Get an asset by fileKey from database asset table and throw an error if asset not found
   */
  private async getAssetByFileKey(fileKey: string): Promise<Asset> {
    const asset = await this.dbPrisma.asset.findUnique({
      where: { fileKey: fileKey },
    });

    if (!asset) {
      throw createAppError({
        statusCode: 404,
        message: "Asset not found",
      });
    }

    return asset as Asset;
  }

  /**
   * createAsset
   * @param assetData
   * @returns
   * @description Create a new asset entry in database asset table
   */
  public async createAsset(assetData: CreateAsset): Promise<Asset> {
    const asset = await this.dbPrisma.asset.create({
      data: {
        ...assetData,
        metadata: assetData.metadata || undefined,
        uploadStatus: "PENDING",
      },
    });

    return asset as Asset;
  }

  /**
   * getExistingDocument
   * @param assetData
   * @returns
   * @description Get existing asset based on referenceId and documentType
   */
  public async getExistingDocument(assetData: GetExistingAsset): Promise<Asset> {
    const asset = await this.dbPrisma.asset.findFirst({
      where: {
        documentType: assetData.documentType,
        referenceId: assetData.referenceId,
      },
    });

    return asset as Asset;
  }

  /**
   * updateAssetStatusAsCompleted
   * @param fileKey
   * @returns
   * @description Updates an asset's status to COMPLETED after image upload, but only if the current status is PENDING. If already COMPLETED, no changes are made.
   */
  public async updateAssetStatusAsCompleted(fileKey: string): Promise<Asset> {
    const asset = await this.getAssetByFileKey(fileKey);

    if (asset.uploadStatus === "COMPLETED") {
      return asset;
    }

    const updatedAsset = await this.dbPrisma.asset.update({
      where: { fileKey: fileKey },
      data: {
        uploadStatus: "COMPLETED",
        updatedAt: new Date(),
      },
    });

    return updatedAsset as Asset;
  }

  /**
   * updateAssetStatus
   * @param assetId
   * @param statusData
   * @returns
   * @description Update the status of an asset based on assetId
   */
  public async updateAssetStatus(
    assetId: string,
    statusData: UpdateAssetStatusSchemaDto
  ): Promise<Asset> {
    const asset = await this.dbPrisma.asset.update({
      where: { id: assetId },
      data: {
        ...statusData,
        updatedAt: new Date(),
      },
    });

    return asset as Asset;
  }

  /**
   * getAsset
   * @param assetId
   * @returns
   * @description Get an asset by assetId from database asset table and throw an error if asset not found
   */
  public async getAsset(assetId: string): Promise<Asset> {
    const asset = await this.dbPrisma.asset.findUnique({
      where: { id: assetId },
    });

    if (!asset) {
      throw createAppError({
        statusCode: 404,
        message: "Asset not found",
      });
    }

    return asset as Asset;
  }

  /**
   * deleteAsset
   * @param assetId
   * @returns
   * @description Delete an asset by assetId from database asset table
   */
  public async deleteAsset(assetId: string): Promise<void> {
    await this.dbPrisma.asset.delete({
      where: { id: assetId },
    });
  }

  public async getAllAssets(referenceId?: string): Promise<Asset[]> {
    const whereClause = referenceId
      ? {
          where: { referenceId },
        }
      : undefined;
    const assets = await this.dbPrisma.asset.findMany(whereClause);

    return assets as Asset[];
  }
}
