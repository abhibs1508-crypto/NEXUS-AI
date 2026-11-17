import React from 'react';
import EmployeesClient from '../../employees/EmployeesClient';

export const metadata = {
  title: 'Workforce Directory | NEXUS AI',
  description: 'Enterprise Employee Operating System Directory',
};

export default function PeopleEmployeesPage() {
  return <EmployeesClient />;
}
