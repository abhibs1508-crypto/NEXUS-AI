'use client';

import React from 'react';
import { resolveBreadcrumbs, RouteBreadcrumb } from './DynamicRouteResolver';
import { BreadcrumbItem } from './BreadcrumbItem';
import { cn } from '../../../lib/utils';

export interface BreadcrumbsProps {
  pathname?: string;
  customItems?: RouteBreadcrumb[];
  onNavigate?: (href: string) => void;
  className?: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  pathname,
  customItems,
  onNavigate,
  className,
}) => {
  const currentPath =
    pathname || (typeof window !== 'undefined' ? window.location.pathname : '/dashboard');
  const items = customItems || resolveBreadcrumbs(currentPath);

  return (
    <nav aria-label="Breadcrumb navigation" className={cn('flex items-center', className)}>
      <ol className="flex items-center flex-wrap">
        {items.map((item, index) => (
          <BreadcrumbItem
            key={`${item.label}-${index}`}
            item={item}
            isLast={index === items.length - 1}
            onNavigate={onNavigate}
          />
        ))}
      </ol>
    </nav>
  );
};
