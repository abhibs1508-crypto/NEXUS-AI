import { TokenPair } from '../../core/auth/token.types';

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

export interface ResetPasswordRequestDto {
  token: string;
  newPassword: string;
}

export interface AcceptInviteRequestDto {
  inviteToken: string;
  firstName?: string;
  lastName?: string;
  password: string;
}

export interface RequestMetadata {
  ipAddress?: string;
  userAgent?: string;
}

export interface AuthenticatedUserSummary {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: string;
  organization: {
    id: string;
    name: string;
    slug: string;
  };
  roles: string[];
  permissions: string[];
}

export interface AuthResponseDto {
  user: AuthenticatedUserSummary;
  tokens: TokenPair;
}

export interface ForgotPasswordResponseDto {
  resetTokenGenerated: boolean;
  expiresInMinutes: number;
  resetToken?: string;
}
