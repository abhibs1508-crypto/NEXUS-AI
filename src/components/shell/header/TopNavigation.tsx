import React from 'react';
import { Breadcrumbs } from '../breadcrumbs/Breadcrumbs';

export interface TopNavigationProps {
  pathname?: string;
  onNavigate?: (href: string) => void;
  className?: string;
}

export const TopNavigation: React.FC<TopNavigationProps> = ({
  pathname,
  onNavigate,
  className,
}) => {
  return (
    <div className={className}>
      <Breadcrumbs pathname={pathname} onNavigate={onNavigate} />
    </div>
  );
};
