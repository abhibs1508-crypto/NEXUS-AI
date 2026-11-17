import { Meta, StoryObj } from '@storybook/react';
import {
  LoginForm,
  RegisterForm,
  PasswordStrengthMeter,
  ForgotPasswordForm,
  ResetPasswordForm,
  SecurityBadges,
  SessionTimeoutModal,
  UnauthorizedPage,
  ForbiddenPage,
  NotFoundPage,
  ServerErrorPage,
  MaintenancePage,
  AuthLayout,
} from '../index';

const meta: Meta = {
  title: 'Identity & Access / Authentication Experiences',
};
export default meta;

export const LoginDefault: StoryObj = {
  render: () => (
    <AuthLayout
      title="Welcome Back"
      subtitle="Sign in with your corporate credentials to access your workspace"
    >
      <LoginForm />
    </AuthLayout>
  ),
};

export const RegisterWizard: StoryObj = {
  render: () => (
    <AuthLayout
      title="Bootstrap Workspace"
      subtitle="Register your organization and provision your root administrator credentials"
    >
      <RegisterForm />
    </AuthLayout>
  ),
};

export const PasswordStrengthCriteria: StoryObj = {
  render: () => (
    <div className="max-w-md p-6 bg-[var(--surface-card)] rounded-xl border border-[var(--border-subtle)] space-y-4">
      <h3 className="text-sm font-bold text-[var(--text-primary)]">Enterprise Password Policy Demo</h3>
      <PasswordStrengthMeter password="NexusPassword2026!" />
    </div>
  ),
};

export const ForgotPasswordExperience: StoryObj = {
  render: () => (
    <AuthLayout
      title="Recover Account"
      subtitle="Enter your corporate email address to receive a secure password recovery token"
    >
      <ForgotPasswordForm />
    </AuthLayout>
  ),
};

export const ResetPasswordExperience: StoryObj = {
  render: () => (
    <AuthLayout
      title="Create New Password"
      subtitle="Ensure your new password complies with enterprise complexity policies"
    >
      <ResetPasswordForm initialToken="nx_simulated_reset_token_enterprise_1289" />
    </AuthLayout>
  ),
};

export const ComplianceBadges: StoryObj = {
  render: () => (
    <div className="max-w-lg p-6 bg-[var(--surface-card)] rounded-xl border border-[var(--border-subtle)] space-y-6">
      <div>
        <h4 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">
          Compact Badges
        </h4>
        <SecurityBadges variant="compact" />
      </div>
      <div>
        <h4 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">
          Detailed Badges
        </h4>
        <SecurityBadges variant="detailed" />
      </div>
    </div>
  ),
};

export const TimeoutModalDemo: StoryObj = {
  render: () => (
    <div className="relative h-96 w-full bg-[var(--surface-canvas)] flex items-center justify-center">
      <SessionTimeoutModal initialCountdownSeconds={45} />
    </div>
  ),
};

export const PageUnauthorized401: StoryObj = {
  render: () => <UnauthorizedPage />,
};

export const PageForbidden403: StoryObj = {
  render: () => (
    <ForbiddenPage
      requiredPermission="workforce:manage_salaries"
      requiredRole="Super Admin"
      moduleName="Executive Compensation & Equity Intelligence"
    />
  ),
};

export const PageNotFound404: StoryObj = {
  render: () => <NotFoundPage />,
};

export const PageServerError500: StoryObj = {
  render: () => (
    <ServerErrorPage
      error={new Error('Connection pool exhausted on tenant database partition.')}
      requestId="req_err_99812x"
    />
  ),
};

export const PageMaintenance: StoryObj = {
  render: () => <MaintenancePage estimatedTime="25 minutes" />,
};
