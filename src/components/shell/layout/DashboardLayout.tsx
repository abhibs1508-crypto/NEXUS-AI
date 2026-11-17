import React from 'react';
import { PageContainer } from './PageContainer';
import { SectionContainer } from './SectionContainer';

export interface DashboardLayoutProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  title,
  subtitle,
  actions,
  children,
}) => {
  return (
    <PageContainer>
      <SectionContainer title={title} subtitle={subtitle} action={actions}>
        {children}
      </SectionContainer>
    </PageContainer>
  );
};
