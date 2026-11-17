import { OrganizationSetting } from '@prisma/client';
import { prisma } from '../../config/database';

export class SettingsRepository {
  public async findOrCreateByOrganizationId(
    organizationId: string
  ): Promise<OrganizationSetting> {
    return prisma.organizationSetting.upsert({
      where: { organizationId },
      update: {},
      create: {
        organizationId,
        timezone: 'UTC',
        dateFormat: 'YYYY-MM-DD',
        currency: 'USD',
        language: 'en',
        theme: 'light',
      },
    });
  }

  public async updateByOrganizationId(
    organizationId: string,
    data: {
      timezone?: string;
      dateFormat?: string;
      currency?: string;
      language?: string;
      theme?: string;
    }
  ): Promise<OrganizationSetting> {
    return prisma.organizationSetting.upsert({
      where: { organizationId },
      update: data,
      create: {
        organizationId,
        timezone: data.timezone ?? 'UTC',
        dateFormat: data.dateFormat ?? 'YYYY-MM-DD',
        currency: data.currency ?? 'USD',
        language: data.language ?? 'en',
        theme: data.theme ?? 'light',
      },
    });
  }
}

export const settingsRepository = new SettingsRepository();
