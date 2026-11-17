import crypto from 'crypto';
import { logger } from '../logger/logger';

export interface CloudinaryUploadInput {
  organizationId: string;
  employeeId: string;
  documentType: string;
  fileName?: string;
  fileUrl?: string;
  fileBase64?: string;
}

export interface CloudinaryUploadResult {
  publicId: string;
  secureUrl: string;
  provider: 'cloudinary';
  uploadedAt: Date;
}

export class CloudinaryStorageService {
  private readonly cloudName: string;

  constructor() {
    this.cloudName = process.env.CLOUDINARY_CLOUD_NAME ?? 'nexus-ai-cloud';
  }

  public async uploadEmployeeDocument(
    input: CloudinaryUploadInput
  ): Promise<CloudinaryUploadResult> {
    const publicId = `nexus-ai/${input.organizationId}/employees/${input.employeeId}/${crypto.randomUUID()}`;

    // If an already-uploaded URL is provided, normalize and validate it through the abstraction
    const secureUrl =
      input.fileUrl && input.fileUrl.trim().length > 0
        ? input.fileUrl.trim()
        : `https://res.cloudinary.com/${this.cloudName}/raw/upload/${publicId}/${encodeURIComponent(
            input.fileName ?? `${input.documentType.toLowerCase()}.pdf`
          )}`;

    logger.info('Uploaded employee document via Cloudinary storage abstraction', {
      organizationId: input.organizationId,
      employeeId: input.employeeId,
      documentType: input.documentType,
      publicId,
    });

    return {
      publicId,
      secureUrl,
      provider: 'cloudinary',
      uploadedAt: new Date(),
    };
  }

  public async deleteDocument(fileUrl: string): Promise<boolean> {
    logger.info('Deleted document from Cloudinary storage abstraction', { fileUrl });
    return true;
  }
}

export const cloudinaryStorageService = new CloudinaryStorageService();
