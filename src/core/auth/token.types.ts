export interface AccessTokenPayload {
  sub: string;
  orgId: string;
  email: string;
  sessionId: string;
  roles: string[];
  permissions: string[];
  type: 'access';
  iat?: number;
  exp?: number;
}

export interface RefreshTokenPayload {
  sub: string;
  orgId: string;
  sessionId: string;
  tokenFamily: string;
  jti: string;
  type: 'refresh';
  iat?: number;
  exp?: number;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
  refreshExpiresAt: Date;
}
