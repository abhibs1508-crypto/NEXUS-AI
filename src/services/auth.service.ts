import { apiClient } from '../api/client';
import {
  AuthResponseDto,
  AuthenticatedUserSummary,
  ForgotPasswordRequestDto,
  ForgotPasswordResponseDto,
  LoginRequestDto,
  LogoutRequestDto,
  RefreshTokenRequestDto,
  RegisterRequestDto,
  ResetPasswordRequestDto,
  TokenPair,
} from '../api/types';
import { useAuthStore } from '../stores/useAuthStore';
import { useTenantStore } from '../stores/useTenantStore';
import { shellObservability } from '../components/shell/observability/shellObservability';

export class FrontendAuthService {
  /**
   * Authenticate user with email and password via backend POST /auth/login
   */
  async login(credentials: LoginRequestDto): Promise<AuthResponseDto> {
    try {
      const response = await apiClient.post<unknown, AuthResponseDto>('/auth/login', credentials);
      
      // Update global auth store with real session data
      useAuthStore.getState().setSession({
        accessToken: response.tokens.accessToken,
        refreshToken: response.tokens.refreshToken,
        user: response.user,
      });

      // Synchronize active organization into multi-tenant store
      if (response.user?.organization) {
        useTenantStore.getState().setActiveTenant({
          id: response.user.organization.id,
          name: response.user.organization.name,
          slug: response.user.organization.slug,
          isActive: true,
        });
      }

      shellObservability.track({
        category: 'navigation',
        action: 'auth_login_success',
        metadata: {
          userId: response.user.id,
          orgId: response.user.organization.id,
        },
      });

      return response;
    } catch (error) {
      shellObservability.track({
        category: 'navigation',
        action: 'auth_login_failure',
        metadata: { email: credentials.email, error: String(error) },
      });
      throw error;
    }
  }

  /**
   * Register new organization and initial root administrator via POST /auth/register
   */
  async register(payload: RegisterRequestDto): Promise<AuthResponseDto> {
    try {
      const response = await apiClient.post<unknown, AuthResponseDto>('/auth/register', payload);

      // Save session credentials
      useAuthStore.getState().setSession({
        accessToken: response.tokens.accessToken,
        refreshToken: response.tokens.refreshToken,
        user: response.user,
      });

      if (response.user?.organization) {
        useTenantStore.getState().setActiveTenant({
          id: response.user.organization.id,
          name: response.user.organization.name,
          slug: response.user.organization.slug,
          isActive: true,
        });
      }

      shellObservability.track({
        category: 'org_switch',
        action: 'auth_register_success',
        metadata: {
          orgId: response.user.organization.id,
          email: payload.email,
        },
      });

      return response;
    } catch (error) {
      shellObservability.track({
        category: 'org_switch',
        action: 'auth_register_failure',
        metadata: { orgName: payload.organizationName, error: String(error) },
      });
      throw error;
    }
  }

  /**
   * Request password recovery reset link/token via POST /auth/forgot-password
   */
  async forgotPassword(payload: ForgotPasswordRequestDto): Promise<ForgotPasswordResponseDto> {
    try {
      const response = await apiClient.post<unknown, ForgotPasswordResponseDto>(
        '/auth/forgot-password',
        payload
      );
      shellObservability.track({
        category: 'navigation',
        action: 'auth_forgot_password_requested',
        metadata: { email: payload.email },
      });
      return response;
    } catch (error) {
      shellObservability.track({
        category: 'navigation',
        action: 'auth_forgot_password_failure',
        metadata: { email: payload.email, error: String(error) },
      });
      throw error;
    }
  }

  /**
   * Reset account password with token via POST /auth/reset-password
   */
  async resetPassword(payload: ResetPasswordRequestDto): Promise<{ success: boolean; message: string }> {
    try {
      const response = await apiClient.post<unknown, { success: boolean; message: string }>(
        '/auth/reset-password',
        payload
      );
      shellObservability.track({
        category: 'navigation',
        action: 'auth_reset_password_success',
      });
      return response;
    } catch (error) {
      shellObservability.track({
        category: 'navigation',
        action: 'auth_reset_password_failure',
        metadata: { error: String(error) },
      });
      throw error;
    }
  }

  /**
   * Rotate refresh token and retrieve new TokenPair via POST /auth/refresh-token
   */
  async refreshToken(refreshTokenOverride?: string): Promise<TokenPair> {
    const token = refreshTokenOverride || useAuthStore.getState().refreshToken;
    if (!token) {
      throw new Error('No refresh token available in active session.');
    }

    try {
      const response = await apiClient.post<unknown, { tokens: TokenPair }>(
        '/auth/refresh-token',
        { refreshToken: token } as RefreshTokenRequestDto
      );

      useAuthStore.getState().setTokens(
        response.tokens.accessToken,
        response.tokens.refreshToken
      );

      shellObservability.track({
        category: 'navigation',
        action: 'auth_token_refreshed',
      });
      return response.tokens;
    } catch (error) {
      shellObservability.track({
        category: 'navigation',
        action: 'auth_token_refresh_failed',
        metadata: { error: String(error) },
      });
      throw error;
    }
  }

  /**
   * Log out active session via POST /auth/logout
   */
  async logout(revokeAll = false): Promise<void> {
    const refreshToken = useAuthStore.getState().refreshToken;
    try {
      if (refreshToken) {
        await apiClient.post<unknown, unknown>('/auth/logout', {
          refreshToken,
          revokeAll,
        } as LogoutRequestDto);
      }
    } catch {
      // Continue client-side session cleanup even if remote revoke network failed
    } finally {
      useAuthStore.getState().logout();
      shellObservability.track({
        category: 'navigation',
        action: 'auth_logout',
        metadata: { revokeAll },
      });
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
  }

  /**
   * Retrieve active user profile and RBAC permissions from backend GET /auth/me
   */
  async getMe(): Promise<AuthenticatedUserSummary> {
    const user = await apiClient.get<unknown, AuthenticatedUserSummary>('/auth/me');
    useAuthStore.getState().setUser(user);
    return user;
  }
}

export const authService = new FrontendAuthService();
