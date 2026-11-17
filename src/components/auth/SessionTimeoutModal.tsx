'use client';

import React, { useState, useEffect } from 'react';
import { Clock, RefreshCw, LogOut } from 'lucide-react';
import { authService } from '../../services/auth.service';
import { useAuthStore } from '../../stores/useAuthStore';
import { Button } from '../shared/Button';

export interface SessionTimeoutModalProps {
  initialCountdownSeconds?: number;
}

export const SessionTimeoutModal: React.FC<SessionTimeoutModalProps> = ({
  initialCountdownSeconds = 60,
}) => {
  const isWarningActive = useAuthStore((state) => state.sessionWarningActive);
  const setSessionWarning = useAuthStore((state) => state.setSessionWarning);
  const [secondsRemaining, setSecondsRemaining] = useState(initialCountdownSeconds);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (!isWarningActive) {
      setSecondsRemaining(initialCountdownSeconds);
      return;
    }

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          // Session expired - force logout and redirect to /session-expired
          authService.logout().then(() => {
            if (typeof window !== 'undefined') {
              window.location.href = '/session-expired';
            }
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isWarningActive, initialCountdownSeconds]);

  if (!isWarningActive) {
    return null;
  }

  const handleExtendSession = async () => {
    setIsRefreshing(true);
    try {
      await authService.refreshToken();
      setSessionWarning(false);
    } catch {
      // If refresh failed, force logout
      await authService.logout();
      if (typeof window !== 'undefined') {
        window.location.href = '/session-expired';
      }
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleLogoutNow = async () => {
    await authService.logout();
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  };

  const progressPercentage = Math.round((secondsRemaining / initialCountdownSeconds) * 100);

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="session-timeout-title"
      aria-describedby="session-timeout-description"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200"
    >
      <div className="w-full max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-6 shadow-2xl space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[rgba(245,158,11,0.12)] text-[var(--color-warning)] shrink-0">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <h2 id="session-timeout-title" className="text-base font-bold text-[var(--text-primary)]">
              Session Expiration Warning
            </h2>
            <p className="text-2xs text-[var(--text-muted)] font-mono">
              Enterprise Zero-Trust Inactivity Policy
            </p>
          </div>
        </div>

        <p id="session-timeout-description" className="text-xs leading-relaxed text-[var(--text-secondary)]">
          Your current session will expire soon due to inactivity. To protect sensitive organizational workforce data, your credentials will be revoked unless extended.
        </p>

        {/* Countdown Visual Indicator */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 text-center space-y-2">
          <div className="text-3xl font-extrabold font-mono text-[var(--accent-primary)]">
            {secondsRemaining}s
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-canvas)]">
            <div
              className="h-full bg-[var(--accent-primary)] transition-all duration-1000"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <span className="text-2xs text-[var(--text-muted)]">Time remaining before forced session clearance</span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleLogoutNow}
            disabled={isRefreshing}
            className="w-1/2 justify-center text-xs"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out Now
          </Button>

          <Button
            type="button"
            variant="primary"
            onClick={handleExtendSession}
            disabled={isRefreshing}
            className="w-1/2 justify-center text-xs shadow-md shadow-[rgba(255,107,0,0.25)]"
          >
            <RefreshCw className={isRefreshing ? 'mr-2 h-4 w-4 animate-spin' : 'mr-2 h-4 w-4'} />
            {isRefreshing ? 'Extending...' : 'Extend Session'}
          </Button>
        </div>
      </div>
    </div>
  );
};
