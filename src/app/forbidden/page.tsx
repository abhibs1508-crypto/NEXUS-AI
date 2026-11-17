import { Metadata } from 'next';
import { ForbiddenPage } from '../../components/auth';

export const metadata: Metadata = {
  title: '403 Access Denied | NEXUS AI Enterprise',
  description: 'You do not possess the required permissions to access this resource.',
};

export default function ForbiddenRoute() {
  return <ForbiddenPage />;
}
