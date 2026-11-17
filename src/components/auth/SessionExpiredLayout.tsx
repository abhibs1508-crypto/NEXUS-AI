import React from 'react';
import { Clock, LogIn } from 'lucide-react';

export const SessionExpiredLayout: React.FC = () => {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[var(--surface-canvas)] p-6 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[rgba(255,107,0,0.12)] text-[var(--accent-primary)]">
        <Clock className="h-8 w-8" />
      </div>
      <h1 className="text-2xl font-bold text-[var(--text-primary)]">Session Expired</h1>
      <p className="mt-2 max-w-md text-sm text-[var(--text-secondary)]">
        Your security credentials have expired due to inactivity or token rotation. Please authenticate again to resume your workspace.
      </p>
      <a
        href="/login"
        className="mt-6 flex items-center gap-2 rounded-md bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[rgba(255,107,0,0.25)] hover:bg-[var(--accent-hover)] transition-colors"
      >
        <LogIn className="h-4 w-4" />
        Log In to NEXUS AI
      </a>
    </div>
  );
};
