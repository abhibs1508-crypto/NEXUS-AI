import { create } from 'zustand';
import { AuthenticatedUserSummary } from '../api/types';

export interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthenticatedUserSummary | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  lastLoginAt: string | null;
  tokenExpiresAt: number | null;
  sessionWarningActive: boolean;
  rememberMe: boolean;

  setSession: (params: {
    accessToken: string;
    refreshToken: string;
    user: AuthenticatedUserSummary;
    rememberMe?: boolean;
    expiresInSeconds?: number;
  }) => void;
  setTokens: (accessToken: string, refreshToken: string, expiresInSeconds?: number) => void;
  setUser: (user: AuthenticatedUserSummary) => void;
  setSessionWarning: (active: boolean) => void;
  setRememberMe: (remember: boolean) => void;
  logout: () => void;
  initialize: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: null,
  refreshToken: null,
  user: null,
  isAuthenticated: false,
  isLoading: true,
  lastLoginAt: null,
  tokenExpiresAt: null,
  sessionWarningActive: false,
  rememberMe: true,

  setSession: ({ accessToken, refreshToken, user, rememberMe = true, expiresInSeconds = 900 }) => {
    const expiresAt = Date.now() + expiresInSeconds * 1000;
    const loginTimestamp = new Date().toISOString();

    if (typeof window !== 'undefined') {
      try {
        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem('nexus_access_token', accessToken);
        storage.setItem('nexus_refresh_token', refreshToken);
        storage.setItem('nexus_user_cache', JSON.stringify(user));
        storage.setItem('nexus_last_login', loginTimestamp);
        storage.setItem('nexus_token_expires_at', expiresAt.toString());
        // Clean alternative storage
        if (rememberMe) {
          sessionStorage.removeItem('nexus_access_token');
          sessionStorage.removeItem('nexus_refresh_token');
          sessionStorage.removeItem('nexus_user_cache');
        } else {
          localStorage.removeItem('nexus_access_token');
          localStorage.removeItem('nexus_refresh_token');
          localStorage.removeItem('nexus_user_cache');
        }
      } catch {
        // Storage access might be restricted
      }
    }

    set({
      accessToken,
      refreshToken,
      user,
      isAuthenticated: true,
      isLoading: false,
      lastLoginAt: loginTimestamp,
      tokenExpiresAt: expiresAt,
      sessionWarningActive: false,
      rememberMe,
    });
  },

  setTokens: (accessToken, refreshToken, expiresInSeconds = 900) => {
    const expiresAt = Date.now() + expiresInSeconds * 1000;
    const isRemembered = get().rememberMe;

    if (typeof window !== 'undefined') {
      try {
        const storage = isRemembered ? localStorage : sessionStorage;
        storage.setItem('nexus_access_token', accessToken);
        storage.setItem('nexus_refresh_token', refreshToken);
        storage.setItem('nexus_token_expires_at', expiresAt.toString());
      } catch {
        // Fallback
      }
    }

    set({
      accessToken,
      refreshToken,
      tokenExpiresAt: expiresAt,
      sessionWarningActive: false,
    });
  },

  setUser: (user) => {
    if (typeof window !== 'undefined') {
      try {
        const storage = get().rememberMe ? localStorage : sessionStorage;
        storage.setItem('nexus_user_cache', JSON.stringify(user));
      } catch {
        // Fallback
      }
    }
    set({ user });
  },

  setSessionWarning: (active) => {
    set({ sessionWarningActive: active });
  },

  setRememberMe: (remember) => {
    set({ rememberMe: remember });
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('nexus_access_token');
        localStorage.removeItem('nexus_refresh_token');
        localStorage.removeItem('nexus_user_cache');
        localStorage.removeItem('nexus_last_login');
        localStorage.removeItem('nexus_token_expires_at');
        sessionStorage.removeItem('nexus_access_token');
        sessionStorage.removeItem('nexus_refresh_token');
        sessionStorage.removeItem('nexus_user_cache');
        sessionStorage.removeItem('nexus_last_login');
        sessionStorage.removeItem('nexus_token_expires_at');
      } catch {
        // Fallback
      }
    }
    set({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
      tokenExpiresAt: null,
      sessionWarningActive: false,
    });
  },

  initialize: () => {
    if (typeof window !== 'undefined') {
      try {
        const storedAccess =
          localStorage.getItem('nexus_access_token') ||
          sessionStorage.getItem('nexus_access_token');
        const storedRefresh =
          localStorage.getItem('nexus_refresh_token') ||
          sessionStorage.getItem('nexus_refresh_token');
        const storedUser =
          localStorage.getItem('nexus_user_cache') ||
          sessionStorage.getItem('nexus_user_cache');
        const storedLastLogin =
          localStorage.getItem('nexus_last_login') ||
          sessionStorage.getItem('nexus_last_login');
        const storedExpiresAt =
          localStorage.getItem('nexus_token_expires_at') ||
          sessionStorage.getItem('nexus_token_expires_at');

        if (storedRefresh && storedUser) {
          const user = JSON.parse(storedUser) as AuthenticatedUserSummary;
          set({
            accessToken: storedAccess || null,
            refreshToken: storedRefresh,
            user,
            isAuthenticated: true,
            isLoading: false,
            lastLoginAt: storedLastLogin || null,
            tokenExpiresAt: storedExpiresAt ? parseInt(storedExpiresAt, 10) : null,
          });
          return;
        }
      } catch {
        // Cache read failure
      }
    }
    set({ isLoading: false });
  },
}));

// Cross-tab Synchronization Listener
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === 'nexus_refresh_token') {
      if (!event.newValue) {
        // Revoked in another tab
        useAuthStore.getState().logout();
      } else {
        useAuthStore.getState().initialize();
      }
    }
  });
}
