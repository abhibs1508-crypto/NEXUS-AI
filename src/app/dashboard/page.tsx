import { Metadata } from 'next';
import DashboardClient from './DashboardClient';

export const metadata: Metadata = {
  title: 'Dashboard | NEXUS AI Enterprise',
  description: 'Enterprise Workforce Operating System Dashboard',
};

export default function DashboardPage() {
  return <DashboardClient />;
}
