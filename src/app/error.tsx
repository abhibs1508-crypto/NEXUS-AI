'use client';

import { ServerErrorPage } from '../components/auth';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <ServerErrorPage error={error} reset={reset} />;
}
