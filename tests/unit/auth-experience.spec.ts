import { evaluatePasswordStrength } from '../../src/components/auth/PasswordStrengthMeter';
import { useAuthStore } from '../../src/stores/useAuthStore';
import { useTenantStore } from '../../src/stores/useTenantStore';
import { authService } from '../../src/services/auth.service';
import { apiClient } from '../../src/api/client';
import { AuthenticatedUserSummary } from '../../src/api/types';

jest.mock('../../src/api/client', () => ({
  apiClient: {
    post: jest.fn(),
    get: jest.fn(),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  },
}));

describe('Sprint 3: Authentication & Identity Experience Platform', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.getState().logout();
  });

  describe('1. Password Policy & Strength Evaluation', () => {
    it('evaluates weak passwords failing policy', () => {
      const res = evaluatePasswordStrength('short');
      expect(res.score).toBeLessThan(5);
      expect(res.isValid).toBe(false);
      expect(res.label).toBe('Weak');
    });

    it('requires special characters, numbers, uppercase, and lowercase', () => {
      const missingSpecial = evaluatePasswordStrength('Password123');
      expect(missingSpecial.score).toBe(4);
      expect(missingSpecial.isValid).toBe(false);

      const criteria = missingSpecial.criteria.find((c) => c.id === 'special');
      expect(criteria?.passed).toBe(false);
    });

    it('validates enterprise grade strong passwords', () => {
      const valid = evaluatePasswordStrength('N3xus@Enterprise2026!');
      expect(valid.score).toBe(5);
      expect(valid.isValid).toBe(true);
      expect(valid.percentage).toBe(100);
      expect(valid.label).toBe('Enterprise Grade');
      expect(valid.colorClass).toContain('text-[var(--color-success)]');
    });
  });

  describe('2. Enterprise Session & Store Management', () => {
    const mockUser: AuthenticatedUserSummary = {
      id: 'usr_001',
      email: 'admin@acmecorp.com',
      firstName: 'Sarah',
      lastName: 'Connor',
      status: 'ACTIVE',
      organization: {
        id: 'org_acme_corp',
        name: 'Acme Corporation',
        slug: 'acme-corp',
      },
      roles: ['super_admin'],
      permissions: ['*'],
    };

    it('initializes in an unauthenticated state', () => {
      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(false);
      expect(state.accessToken).toBeNull();
      expect(state.user).toBeNull();
    });

    it('sets session with expiration calculation and updates authenticated state', () => {
      useAuthStore.getState().setSession({
        accessToken: 'mock_jwt_access_token',
        refreshToken: 'mock_jwt_refresh_token',
        user: mockUser,
        rememberMe: true,
        expiresInSeconds: 900,
      });

      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(true);
      expect(state.accessToken).toBe('mock_jwt_access_token');
      expect(state.refreshToken).toBe('mock_jwt_refresh_token');
      expect(state.user?.email).toBe('admin@acmecorp.com');
      expect(state.tokenExpiresAt).toBeGreaterThan(Date.now());
      expect(state.sessionWarningActive).toBe(false);
    });

    it('toggles session warning flag for timeout modal', () => {
      useAuthStore.getState().setSessionWarning(true);
      expect(useAuthStore.getState().sessionWarningActive).toBe(true);

      useAuthStore.getState().setSessionWarning(false);
      expect(useAuthStore.getState().sessionWarningActive).toBe(false);
    });

    it('clears all session state on logout', () => {
      useAuthStore.getState().setSession({
        accessToken: 'access_123',
        refreshToken: 'refresh_123',
        user: mockUser,
      });
      expect(useAuthStore.getState().isAuthenticated).toBe(true);

      useAuthStore.getState().logout();

      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(false);
      expect(state.accessToken).toBeNull();
      expect(state.refreshToken).toBeNull();
      expect(state.user).toBeNull();
      expect(state.tokenExpiresAt).toBeNull();
    });
  });

  describe('3. Frontend Auth Service & Multi-Tenant Synchronization', () => {
    const mockAuthResponse = {
      user: {
        id: 'usr_sarah',
        email: 'sarah@acme.com',
        firstName: 'Sarah',
        lastName: 'Connor',
        status: 'ACTIVE' as const,
        organization: {
          id: 'org_enterprise_100',
          name: 'Acme Systems',
          slug: 'acme-systems',
        },
        roles: ['organization_admin'],
        permissions: ['employees:read', 'employees:write'],
      },
      tokens: {
        accessToken: 'token_access_xyz',
        refreshToken: 'token_refresh_xyz',
        tokenType: 'Bearer',
        expiresIn: '900s',
        refreshExpiresAt: new Date(Date.now() + 604800000).toISOString(),
      },
    };

    it('executes login and synchronizes active tenant into useTenantStore', async () => {
      (apiClient.post as jest.Mock).mockResolvedValueOnce(mockAuthResponse);

      const res = await authService.login({
        email: 'sarah@acme.com',
        password: 'ValidPassword123!',
      });

      expect(apiClient.post).toHaveBeenCalledWith('/auth/login', {
        email: 'sarah@acme.com',
        password: 'ValidPassword123!',
      });
      expect(res.user.id).toBe('usr_sarah');

      // Verify Auth Store
      const authState = useAuthStore.getState();
      expect(authState.isAuthenticated).toBe(true);
      expect(authState.accessToken).toBe('token_access_xyz');

      // Verify Tenant Store was synced
      const tenantState = useTenantStore.getState();
      expect(tenantState.activeTenant?.id).toBe('org_enterprise_100');
      expect(tenantState.activeTenant?.name).toBe('Acme Systems');
    });

    it('executes register and automatically sets session and tenant context', async () => {
      (apiClient.post as jest.Mock).mockResolvedValueOnce(mockAuthResponse);

      const registerDto = {
        organizationName: 'Acme Systems',
        organizationSlug: 'acme-systems',
        industry: 'Technology',
        size: '51-200',
        firstName: 'Sarah',
        lastName: 'Connor',
        email: 'sarah@acme.com',
        password: 'StrongPassword123!',
      };

      const res = await authService.register(registerDto);

      expect(apiClient.post).toHaveBeenCalledWith('/auth/register', registerDto);
      expect(res.tokens.accessToken).toBe('token_access_xyz');
      expect(useTenantStore.getState().activeTenant?.slug).toBe('acme-systems');
    });

    it('rotates tokens and updates in-memory credentials', async () => {
      useAuthStore.getState().setTokens('old_access', 'old_refresh');

      (apiClient.post as jest.Mock).mockResolvedValueOnce({
        tokens: {
          accessToken: 'rotated_access_token',
          refreshToken: 'rotated_refresh_token',
          tokenType: 'Bearer',
          expiresIn: '900s',
          refreshExpiresAt: new Date().toISOString(),
        },
      });

      const rotated = await authService.refreshToken('old_refresh');

      expect(apiClient.post).toHaveBeenCalledWith('/auth/refresh-token', {
        refreshToken: 'old_refresh',
      });
      expect(rotated.accessToken).toBe('rotated_access_token');
      expect(useAuthStore.getState().accessToken).toBe('rotated_access_token');
    });

    it('executes logout and purges session credentials', async () => {
      useAuthStore.getState().setTokens('access', 'refresh');
      (apiClient.post as jest.Mock).mockResolvedValueOnce({ success: true });

      await authService.logout(false);

      expect(apiClient.post).toHaveBeenCalledWith('/auth/logout', {
        refreshToken: 'refresh',
        revokeAll: false,
      });
      expect(useAuthStore.getState().isAuthenticated).toBe(false);
    });
  });

  describe('4. Forgot & Reset Password Flow', () => {
    it('dispatches forgot-password request to backend', async () => {
      (apiClient.post as jest.Mock).mockResolvedValueOnce({
        resetTokenGenerated: true,
        expiresInMinutes: 15,
        resetToken: 'test_token_4821',
      });

      const res = await authService.forgotPassword({ email: 'user@corp.com' });
      expect(apiClient.post).toHaveBeenCalledWith('/auth/forgot-password', {
        email: 'user@corp.com',
      });
      expect(res.resetTokenGenerated).toBe(true);
    });

    it('executes reset-password with token and new password', async () => {
      (apiClient.post as jest.Mock).mockResolvedValueOnce({
        success: true,
        message: 'Password reset successfully',
      });

      const res = await authService.resetPassword({
        token: 'test_token_4821',
        newPassword: 'BrandNewPassword2026!',
      });
      expect(apiClient.post).toHaveBeenCalledWith('/auth/reset-password', {
        token: 'test_token_4821',
        newPassword: 'BrandNewPassword2026!',
      });
      expect(res.success).toBe(true);
    });
  });
});
