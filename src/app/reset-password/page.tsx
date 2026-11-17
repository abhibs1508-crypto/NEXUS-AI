import { Metadata } from 'next';
import { AuthLayout, ResetPasswordForm } from '../../components/auth';

export const metadata: Metadata = {
  title: 'Reset Password | NEXUS AI Enterprise',
  description: 'Set a new strong password for your enterprise account.',
};

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      title="Create New Password"
      subtitle="Ensure your new password complies with enterprise complexity policies"
    >
      <ResetPasswordForm />
    </AuthLayout>
  );
}
