import React from 'react';
import { ChevronRight } from 'lucide-react';
import { RouteBreadcrumb } from './DynamicRouteResolver';
import { cn } from '../../../lib/utils';

export interface BreadcrumbItemProps {
  item: RouteBreadcrumb;
  isLast: boolean;
  onNavigate?: (href: string) => void;
}

export const BreadcrumbItem: React.FC<BreadcrumbItemProps> = ({
  item,
  isLast,
  onNavigate,
}) => {
  return (
    <li className="flex items-center">
      {item.href && !isLast ? (
        <a
          href={item.href}
          onClick={(e) => {
            if (onNavigate) {
              e.preventDefault();
              onNavigate(item.href!);
            }
          }}
          className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors focus-visible:outline-none focus-visible:underline"
        >
          {item.label}
        </a>
      ) : (
        <span
          className={cn(
            'text-xs font-medium',
            isLast ? 'text-[var(--text-primary)] font-semibold' : 'text-[var(--text-secondary)]'
          )}
          aria-current={isLast ? 'page' : undefined}
        >
          {item.label}
        </span>
      )}
      {!isLast && (
        <ChevronRight className="mx-2 h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
      )}
    </li>
  );
};
