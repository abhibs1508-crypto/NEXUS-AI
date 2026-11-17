/**
 * NEXUS AI Frontend — Standard API Types & Envelopes
 */

export interface ApiResponseMeta {
  timestamp: string;
  requestId: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiSuccessResponse<T> {
  success: true;
  message?: string;
  data: T;
  meta: ApiResponseMeta;
}

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: ApiErrorDetail[];
  requestId?: string;
  timestamp?: string;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorPayload;
}

export interface AuthenticatedUserSummary {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: 'ACTIVE' | 'INVITED' | 'SUSPENDED' | 'DEACTIVATED';
  organization: {
    id: string;
    name: string;
    slug: string;
    logoUrl?: string | null;
  };
  roles: string[];
  permissions: string[];
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: string;
  refreshExpiresAt: string;
}

export interface AuthResponseDto {
  user: AuthenticatedUserSummary;
  tokens: TokenPair;
}

export interface OrganizationSummary {
  id: string;
  name: string;
  slug: string;
  domain?: string | null;
  industry?: string | null;
  size?: string | null;
  logoUrl?: string | null;
  isActive: boolean;
}

export interface RegisterRequestDto {
  organizationName: string;
  organizationSlug?: string;
  organizationDomain?: string;
  industry?: string;
  size?: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface RefreshTokenRequestDto {
  refreshToken: string;
}

export interface LogoutRequestDto {
  refreshToken?: string;
  revokeAll?: boolean;
}

export interface ForgotPasswordRequestDto {
  email: string;
}

export interface ForgotPasswordResponseDto {
  resetTokenGenerated: boolean;
  expiresInMinutes: number;
  resetToken?: string;
}

export interface ResetPasswordRequestDto {
  token: string;
  newPassword: string;
}
