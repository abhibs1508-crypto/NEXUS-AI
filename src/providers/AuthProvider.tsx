'use client';

import React, { createContext, useContext, useEffect } from 'react';
import { useAuthStore } from '../stores/useAuthStore';
import { AuthenticatedUserSummary } from '../api/types';
import { SessionTimeoutModal } from '../components/auth/SessionTimeoutModal';

interface AuthContextType {
  user: AuthenticatedUserSummary | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated, isLoading, logout, initialize, tokenExpiresAt, setSessionWarning } =
    useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  // Periodic token expiration check (every 15 seconds)
  useEffect(() => {
    if (!isAuthenticated || !tokenExpiresAt) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const timeRemaining = tokenExpiresAt - now;

      // If less than 2 minutes remain (120,000ms), trigger timeout warning
      if (timeRemaining > 0 && timeRemaining <= 120000) {
        setSessionWarning(true);
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [isAuthenticated, tokenExpiresAt, setSessionWarning]);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, isLoading, logout }}>
      {children}
      {isAuthenticated && <SessionTimeoutModal />}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
