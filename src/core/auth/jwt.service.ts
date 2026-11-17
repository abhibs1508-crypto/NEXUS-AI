import crypto from 'crypto';
import jwt, { TokenExpiredError, JsonWebTokenError, SignOptions } from 'jsonwebtoken';
import { env } from '../../config/env';
import { UnauthorizedError } from '../exceptions/app-error';
import { ErrorCode } from '../exceptions/error-codes';
import { AccessTokenPayload, RefreshTokenPayload, TokenPair } from './token.types';

export class JwtService {
  public generateAccessToken(payload: Omit<AccessTokenPayload, 'type' | 'iat' | 'exp'>): string {
    const fullPayload: AccessTokenPayload = {
      ...payload,
      type: 'access',
    };

    const options: SignOptions = {
      expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions['expiresIn'],
      issuer: env.APP_NAME,
    };

    return jwt.sign(fullPayload, env.JWT_ACCESS_SECRET, options);
  }

  public generateRefreshToken(
    payload: Omit<RefreshTokenPayload, 'type' | 'jti' | 'iat' | 'exp'>
  ): { refreshToken: string; refreshExpiresAt: Date } {
    const expiresInSeconds = env.JWT_REFRESH_EXPIRES_IN_DAYS * 24 * 60 * 60;
    const refreshExpiresAt = new Date(Date.now() + expiresInSeconds * 1000);

    const fullPayload: RefreshTokenPayload = {
      ...payload,
      jti: crypto.randomUUID(),
      type: 'refresh',
    };

    const options: SignOptions = {
      expiresIn: expiresInSeconds,
      issuer: env.APP_NAME,
    };

    const refreshToken = jwt.sign(fullPayload, env.JWT_REFRESH_SECRET, options);

    return { refreshToken, refreshExpiresAt };
  }

  public generateTokenPair(params: {
    userId: string;
    organizationId: string;
    email: string;
    sessionId: string;
    tokenFamily: string;
    roles: string[];
    permissions: string[];
  }): TokenPair {
    const accessToken = this.generateAccessToken({
      sub: params.userId,
      orgId: params.organizationId,
      email: params.email,
      sessionId: params.sessionId,
      roles: params.roles,
      permissions: params.permissions,
    });

    const { refreshToken, refreshExpiresAt } = this.generateRefreshToken({
      sub: params.userId,
      orgId: params.organizationId,
      sessionId: params.sessionId,
      tokenFamily: params.tokenFamily,
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
      refreshExpiresAt,
    };
  }

  public verifyAccessToken(token: string): AccessTokenPayload {
    try {
      const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET, {
        issuer: env.APP_NAME,
      });

      if (typeof decoded === 'string' || decoded.type !== 'access') {
        throw new UnauthorizedError('Invalid access token payload', ErrorCode.TOKEN_INVALID);
      }

      return decoded as AccessTokenPayload;
    } catch (error: unknown) {
      if (error instanceof UnauthorizedError) {
        throw error;
      }
      if (error instanceof TokenExpiredError) {
        throw new UnauthorizedError('Access token has expired', ErrorCode.TOKEN_EXPIRED);
      }
      if (error instanceof JsonWebTokenError) {
        throw new UnauthorizedError('Invalid access token', ErrorCode.TOKEN_INVALID);
      }
      throw new UnauthorizedError('Unable to authenticate access token', ErrorCode.UNAUTHORIZED);
    }
  }

  public verifyRefreshToken(token: string): RefreshTokenPayload {
    try {
      const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET, {
        issuer: env.APP_NAME,
      });

      if (typeof decoded === 'string' || decoded.type !== 'refresh') {
        throw new UnauthorizedError('Invalid refresh token payload', ErrorCode.TOKEN_INVALID);
      }

      return decoded as RefreshTokenPayload;
    } catch (error: unknown) {
      if (error instanceof UnauthorizedError) {
        throw error;
      }
      if (error instanceof TokenExpiredError) {
        throw new UnauthorizedError('Refresh token has expired', ErrorCode.TOKEN_EXPIRED);
      }
      if (error instanceof JsonWebTokenError) {
        throw new UnauthorizedError('Invalid refresh token', ErrorCode.TOKEN_INVALID);
      }
      throw new UnauthorizedError('Unable to verify refresh token', ErrorCode.UNAUTHORIZED);
    }
  }

  public hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  public generateRandomOpaqueToken(byteLength = 32): { rawToken: string; tokenHash: string } {
    const rawToken = crypto.randomBytes(byteLength).toString('hex');
    const tokenHash = this.hashToken(rawToken);
    return { rawToken, tokenHash };
  }
}

export const jwtService = new JwtService();
