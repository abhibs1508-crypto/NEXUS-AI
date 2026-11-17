'use client';

import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { authService } from '../../services/auth.service';

export default function LogoutPage() {
  useEffect(() => {
    authService.logout();
  }, []);

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[var(--surface-canvas)]">
      <div className="flex flex-col items-center gap-3 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--accent-primary)]" />
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">Signing out...</h2>
        <p className="text-xs text-[var(--text-secondary)]">Revoking session credentials and clearing security tokens.</p>
      </div>
    </div>
  );
}
