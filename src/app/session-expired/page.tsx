import { Metadata } from 'next';
import { SessionExpiredLayout } from '../../components/auth';

export const metadata: Metadata = {
  title: 'Session Expired | NEXUS AI Enterprise',
  description: 'Your NEXUS AI workspace session has expired due to inactivity.',
};

export default function SessionExpiredPage() {
  return <SessionExpiredLayout />;
}
