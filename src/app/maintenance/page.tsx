import { Metadata } from 'next';
import { MaintenancePage } from '../../components/auth';

export const metadata: Metadata = {
  title: 'Platform Maintenance | NEXUS AI Enterprise',
  description: 'Scheduled infrastructure maintenance is underway.',
};

export default function MaintenanceRoute() {
  return <MaintenancePage />;
}
