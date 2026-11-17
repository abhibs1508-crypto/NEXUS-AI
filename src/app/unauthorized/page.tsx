import { Metadata } from 'next';
import { UnauthorizedPage } from '../../components/auth';

export const metadata: Metadata = {
  title: '401 Unauthorized | NEXUS AI Enterprise',
  description: 'Authentication is required to access this resource.',
};

export default function UnauthorizedRoute() {
  return <UnauthorizedPage />;
}
