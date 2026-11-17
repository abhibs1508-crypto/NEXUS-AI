export interface OrganizationSettingsTableResponseDto {
  id: string;
  organizationId: string;
  timezone: string;
  dateFormat: string;
  currency: string;
  language: string;
  theme: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpdateOrganizationSettingsTableDto {
  timezone?: string;
  dateFormat?: string;
  currency?: string;
  language?: string;
  theme?: string;
}
