import { OrganizationSetting } from '@prisma/client';
import { logger } from '../../core/logger/logger';
import { SettingsRepository, settingsRepository } from './settings.repository';
import {
  OrganizationSettingsTableResponseDto,
  UpdateOrganizationSettingsTableDto,
} from './settings.types';

export class SettingsService {
  constructor(private readonly repository: SettingsRepository = settingsRepository) {}

  private mapResponse(record: OrganizationSetting): OrganizationSettingsTableResponseDto {
    return {
      id: record.id,
      organizationId: record.organizationId,
      timezone: record.timezone,
      dateFormat: record.dateFormat,
      currency: record.currency,
      language: record.language,
      theme: record.theme,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }

  public async getSettings(
    organizationId: string
  ): Promise<OrganizationSettingsTableResponseDto> {
    const record = await this.repository.findOrCreateByOrganizationId(organizationId);
    return this.mapResponse(record);
  }

  public async updateSettings(
    organizationId: string,
    dto: UpdateOrganizationSettingsTableDto
  ): Promise<OrganizationSettingsTableResponseDto> {
    const updated = await this.repository.updateByOrganizationId(organizationId, {
      ...(dto.timezone !== undefined ? { timezone: dto.timezone } : {}),
      ...(dto.dateFormat !== undefined ? { dateFormat: dto.dateFormat } : {}),
      ...(dto.currency !== undefined ? { currency: dto.currency } : {}),
      ...(dto.language !== undefined ? { language: dto.language } : {}),
      ...(dto.theme !== undefined ? { theme: dto.theme } : {}),
    });

    logger.info('Updated organization_settings record', { organizationId });

    return this.mapResponse(updated);
  }
}

export const settingsService = new SettingsService();
