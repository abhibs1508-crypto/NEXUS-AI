import { Metadata } from 'next';
import { AuthLayout, RegisterForm } from '../../components/auth';

export const metadata: Metadata = {
  title: 'Register Organization | NEXUS AI Enterprise',
  description: 'Bootstrap a dedicated enterprise tenant on the NEXUS AI Workforce Platform.',
};

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Bootstrap Workspace"
      subtitle="Register your organization and provision your root administrator credentials"
    >
      <RegisterForm />
    </AuthLayout>
  );
}
