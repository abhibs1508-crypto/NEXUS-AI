import React from 'react';
import EmployeeProfileClient from './EmployeeProfileClient';

export const metadata = {
  title: 'Employee Profile | NEXUS AI',
  description: 'Enterprise Employee Dossier & Operating Placement',
};

export default async function EmployeeProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EmployeeProfileClient id={id} />;
}
