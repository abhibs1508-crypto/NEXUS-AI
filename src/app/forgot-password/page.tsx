import { Metadata } from 'next';
import { AuthLayout, ForgotPasswordForm } from '../../components/auth';

export const metadata: Metadata = {
  title: 'Recover Password | NEXUS AI Enterprise',
  description: 'Request a password reset link for your NEXUS AI account.',
};

export default function ForgotPasswordPage() {
  return (
    <AuthLayout
      title="Recover Account"
      subtitle="Enter your corporate email address to receive a secure password recovery token"
    >
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
