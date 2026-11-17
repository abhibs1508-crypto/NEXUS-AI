import { Metadata } from 'next';
import { AuthLayout, LoginForm } from '../../components/auth';

export const metadata: Metadata = {
  title: 'Sign In | NEXUS AI Enterprise',
  description: 'Authenticate into your NEXUS AI Enterprise Workforce Platform.',
};

export default function LoginPage() {
  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Sign in with your corporate credentials to access your workforce platform"
    >
      <LoginForm />
    </AuthLayout>
  );
}
