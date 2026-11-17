export interface OrganizationSettings {
  timezone: string;
  locale: string;
  mfaRequired: boolean;
  sessionTimeoutMinutes: number;
  allowUserInvites: boolean;
  branding: {
    primaryColor: string;
    secondaryColor?: string;
    customDomain?: string;
  };
  features?: Record<string, boolean>;
}

export interface CreateOrganizationDto {
  name: string;
  slug?: string;
  domain?: string;
  industry?: string;
  size?: string;
  logoUrl?: string;
  settings?: Partial<OrganizationSettings>;
}

export interface UpdateOrganizationDto {
  name?: string;
  slug?: string;
  domain?: string | null;
  industry?: string | null;
  size?: string | null;
  logoUrl?: string | null;
}

export interface UpdateOrganizationSettingsDto {
  timezone?: string;
  locale?: string;
  mfaRequired?: boolean;
  sessionTimeoutMinutes?: number;
  allowUserInvites?: boolean;
  branding?: {
    primaryColor?: string;
    secondaryColor?: string;
    customDomain?: string;
  };
  features?: Record<string, boolean>;
}

export interface OrganizationResponseDto {
  id: string;
  name: string;
  slug: string;
  domain: string | null;
  industry: string | null;
  size: string | null;
  logoUrl: string | null;
  settings: OrganizationSettings;
  isActive: boolean;
  stats?: {
    totalUsers: number;
    totalRoles: number;
  };
  createdAt: Date;
  updatedAt: Date;
}
