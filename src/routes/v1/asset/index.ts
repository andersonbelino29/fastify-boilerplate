import { AssetController } from "@/controllers/asset.controller";
import {
  DeleteAssetRouteSchema,
  ListAssetsRouteSchema,
  GetAssetRouteSchema,
  GetAssetStatusRouteSchema,
  GetFileSignedUrlRouteSchema,
  UploadURLRouteSchema,
} from "@/schema/asset.schema";
import { FastifyInstance } from "fastify";

export default async function assetRoutes(fastify: FastifyInstance) {
  const assetController = new AssetController();

  // Generate pre-signed URL for upload
  fastify.post(
    "/upload-url",
    {
      schema: UploadURLRouteSchema,
      preHandler: (req, res) => fastify.jwtAuthenticate(req, res),
    },
    assetController.UploadUrlHandler
  );

  // Get a signed URL for file download (Read)
  fastify.post(
    "/file-signed-url",
    {
      schema: GetFileSignedUrlRouteSchema,
      preHandler: (req, res) => fastify.jwtAuthenticate(req, res),
    },
    assetController.fileSignedUrlHandler
  );

  // Update asset status
  fastify.patch(
    "/:assetId/status",
    {
      schema: GetAssetStatusRouteSchema,
      preHandler: (req, res) => fastify.jwtAuthenticate(req, res),
    },
    assetController.updateAssetStatusHandler
  );

  // Get asset by ID
  fastify.get(
    "/:assetId",
    {
      schema: GetAssetRouteSchema,
      preHandler: (req, res) => fastify.jwtAuthenticate(req, res),
    },
    assetController.getAssetHandler
  );

  // Delete asset by ID
  fastify.delete(
    "/:assetId",
    {
      schema: DeleteAssetRouteSchema,
      preHandler: (req, res) => fastify.jwtAuthenticate(req, res),
    },
    assetController.deleteAssetHandler
  );

  // Get a list of all assets
  fastify.get(
    "/list",
    {
      schema: ListAssetsRouteSchema,
      preHandler: (req, res) => fastify.jwtAuthenticate(req, res),
    },
    assetController.listAllAssetsHandler
  );
}
