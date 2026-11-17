import React from 'react';
import type { Metadata } from 'next';
import { AppProviders } from '../providers/AppProviders';
import './globals.css';

export const metadata: Metadata = {
  title: 'NEXUS AI — Enterprise Workforce Operating System',
  description:
    'Production-grade multi-tenant SaaS platform integrating HRMS, Payroll, Performance, ATS, LMS, DMS, Workflows, and AI Copilots.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[var(--surface-canvas)] text-[var(--text-primary)] antialiased font-sans">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
