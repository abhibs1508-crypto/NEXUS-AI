import crypto from 'crypto';
import { Prisma } from '@prisma/client';
import { ConflictError, NotFoundError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { logger } from '../../core/logger/logger';
import {
  OrganizationsRepository,
  organizationsRepository,
  OrganizationWithCounts,
} from './organizations.repository';
import {
  CreateOrganizationDto,
  OrganizationResponseDto,
  OrganizationSettings,
  UpdateOrganizationDto,
  UpdateOrganizationSettingsDto,
} from './organizations.types';

const DEFAULT_ORG_SETTINGS: OrganizationSettings = {
  timezone: 'UTC',
  locale: 'en-US',
  mfaRequired: false,
  sessionTimeoutMinutes: 60,
  allowUserInvites: true,
  branding: {
    primaryColor: '#4F46E5',
  },
  features: {},
};

export class OrganizationsService {
  constructor(
    private readonly repository: OrganizationsRepository = organizationsRepository
  ) {}

  private normalizeSettings(rawSettings: Prisma.JsonValue | null): OrganizationSettings {
    if (!rawSettings || typeof rawSettings !== 'object' || Array.isArray(rawSettings)) {
      return { ...DEFAULT_ORG_SETTINGS };
    }

    const record = rawSettings as Record<string, unknown>;
    const rawBranding =
      record.branding && typeof record.branding === 'object' && !Array.isArray(record.branding)
        ? (record.branding as Record<string, unknown>)
        : {};
    const rawFeatures =
      record.features && typeof record.features === 'object' && !Array.isArray(record.features)
        ? (record.features as Record<string, boolean>)
        : {};

    return {
      timezone:
        typeof record.timezone === 'string'
          ? record.timezone
          : DEFAULT_ORG_SETTINGS.timezone,
      locale:
        typeof record.locale === 'string' ? record.locale : DEFAULT_ORG_SETTINGS.locale,
      mfaRequired:
        typeof record.mfaRequired === 'boolean'
          ? record.mfaRequired
          : DEFAULT_ORG_SETTINGS.mfaRequired,
      sessionTimeoutMinutes:
        typeof record.sessionTimeoutMinutes === 'number'
          ? record.sessionTimeoutMinutes
          : DEFAULT_ORG_SETTINGS.sessionTimeoutMinutes,
      allowUserInvites:
        typeof record.allowUserInvites === 'boolean'
          ? record.allowUserInvites
          : DEFAULT_ORG_SETTINGS.allowUserInvites,
      branding: {
        primaryColor:
          typeof rawBranding.primaryColor === 'string'
            ? rawBranding.primaryColor
            : DEFAULT_ORG_SETTINGS.branding.primaryColor,
        ...(typeof rawBranding.secondaryColor === 'string'
          ? { secondaryColor: rawBranding.secondaryColor }
          : {}),
        ...(typeof rawBranding.customDomain === 'string'
          ? { customDomain: rawBranding.customDomain }
          : {}),
      },
      features: rawFeatures,
    };
  }

  private mapOrganizationResponse(org: OrganizationWithCounts): OrganizationResponseDto {
    return {
      id: org.id,
      name: org.name,
      slug: org.slug,
      domain: org.domain,
      industry: org.industry,
      size: org.size,
      logoUrl: org.logoUrl,
      settings: this.normalizeSettings(org.settings),
      isActive: org.isActive,
      stats: {
        totalUsers: org._count.users,
        totalRoles: org._count.roles,
      },
      createdAt: org.createdAt,
      updatedAt: org.updatedAt,
    };
  }

  private generateSlug(name: string): string {
    const base = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80);

    const suffix = crypto.randomBytes(3).toString('hex');
    return `${base || 'org'}-${suffix}`;
  }

  public async createOrganization(
    dto: CreateOrganizationDto
  ): Promise<OrganizationResponseDto> {
    const slug = dto.slug ?? this.generateSlug(dto.name);

    const existingSlug = await this.repository.findBySlug(slug);
    if (existingSlug) {
      throw new ConflictError(
        'Organization slug is already taken',
        ErrorCode.ORGANIZATION_SLUG_TAKEN
      );
    }

    if (dto.domain) {
      const existingDomain = await this.repository.findByDomain(dto.domain);
      if (existingDomain) {
        throw new ConflictError(
          'Organization domain is already registered',
          ErrorCode.ORGANIZATION_DOMAIN_TAKEN
        );
      }
    }

    const mergedSettings: OrganizationSettings = {
      ...DEFAULT_ORG_SETTINGS,
      ...dto.settings,
      branding: {
        ...DEFAULT_ORG_SETTINGS.branding,
        ...(dto.settings?.branding ?? {}),
      },
      features: {
        ...(DEFAULT_ORG_SETTINGS.features ?? {}),
        ...(dto.settings?.features ?? {}),
      },
    };

    const created = await this.repository.createOrganizationWithDefaultRoles({
      name: dto.name,
      slug,
      domain: dto.domain,
      industry: dto.industry,
      size: dto.size,
      logoUrl: dto.logoUrl,
      settings: mergedSettings as unknown as Prisma.InputJsonValue,
    });

    logger.info('Created new organization', {
      organizationId: created.id,
      slug: created.slug,
    });

    return this.mapOrganizationResponse(created);
  }

  public async getOrganizationById(
    organizationId: string
  ): Promise<OrganizationResponseDto> {
    const org = await this.repository.findById(organizationId);
    if (!org) {
      throw new NotFoundError(
        'Organization not found',
        ErrorCode.ORGANIZATION_NOT_FOUND
      );
    }

    return this.mapOrganizationResponse(org);
  }

  public async updateOrganization(
    organizationId: string,
    dto: UpdateOrganizationDto
  ): Promise<OrganizationResponseDto> {
    const existing = await this.repository.findById(organizationId);
    if (!existing) {
      throw new NotFoundError(
        'Organization not found',
        ErrorCode.ORGANIZATION_NOT_FOUND
      );
    }

    if (dto.slug && dto.slug !== existing.slug) {
      const slugConflict = await this.repository.findBySlug(dto.slug);
      if (slugConflict) {
        throw new ConflictError(
          'Organization slug is already taken',
          ErrorCode.ORGANIZATION_SLUG_TAKEN
        );
      }
    }

    if (dto.domain !== undefined && dto.domain !== null && dto.domain !== existing.domain) {
      const domainConflict = await this.repository.findByDomain(dto.domain);
      if (domainConflict) {
        throw new ConflictError(
          'Organization domain is already registered',
          ErrorCode.ORGANIZATION_DOMAIN_TAKEN
        );
      }
    }

    const updated = await this.repository.updateOrganization(organizationId, {
      ...(dto.name !== undefined ? { name: dto.name } : {}),
      ...(dto.slug !== undefined ? { slug: dto.slug } : {}),
      ...(dto.domain !== undefined ? { domain: dto.domain } : {}),
      ...(dto.industry !== undefined ? { industry: dto.industry } : {}),
      ...(dto.size !== undefined ? { size: dto.size } : {}),
      ...(dto.logoUrl !== undefined ? { logoUrl: dto.logoUrl } : {}),
    });

    logger.info('Updated organization details', { organizationId });

    return this.mapOrganizationResponse(updated);
  }

  public async getOrganizationSettings(
    organizationId: string
  ): Promise<OrganizationSettings> {
    const org = await this.repository.findById(organizationId);
    if (!org) {
      throw new NotFoundError(
        'Organization not found',
        ErrorCode.ORGANIZATION_NOT_FOUND
      );
    }

    return this.normalizeSettings(org.settings);
  }

  public async updateOrganizationSettings(
    organizationId: string,
    dto: UpdateOrganizationSettingsDto
  ): Promise<OrganizationSettings> {
    const org = await this.repository.findById(organizationId);
    if (!org) {
      throw new NotFoundError(
        'Organization not found',
        ErrorCode.ORGANIZATION_NOT_FOUND
      );
    }

    const currentSettings = this.normalizeSettings(org.settings);

    const updatedSettings: OrganizationSettings = {
      timezone: dto.timezone ?? currentSettings.timezone,
      locale: dto.locale ?? currentSettings.locale,
      mfaRequired: dto.mfaRequired ?? currentSettings.mfaRequired,
      sessionTimeoutMinutes:
        dto.sessionTimeoutMinutes ?? currentSettings.sessionTimeoutMinutes,
      allowUserInvites: dto.allowUserInvites ?? currentSettings.allowUserInvites,
      branding: {
        ...currentSettings.branding,
        ...(dto.branding?.primaryColor !== undefined
          ? { primaryColor: dto.branding.primaryColor }
          : {}),
        ...(dto.branding?.secondaryColor !== undefined
          ? { secondaryColor: dto.branding.secondaryColor }
          : {}),
        ...(dto.branding?.customDomain !== undefined
          ? { customDomain: dto.branding.customDomain }
          : {}),
      },
      features: {
        ...(currentSettings.features ?? {}),
        ...(dto.features ?? {}),
      },
    };

    const updatedOrg = await this.repository.updateSettings(
      organizationId,
      updatedSettings as unknown as Prisma.InputJsonValue
    );

    logger.info('Updated organization settings', { organizationId });

    return this.normalizeSettings(updatedOrg.settings);
  }
}

export const organizationsService = new OrganizationsService();
