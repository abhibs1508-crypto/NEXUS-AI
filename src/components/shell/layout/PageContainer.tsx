import React from 'react';
import { cn } from '../../../lib/utils';

export interface PageContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  fluid?: boolean;
}

export const PageContainer: React.FC<PageContainerProps> = ({
  fluid = false,
  className,
  children,
  ...props
}) => {
  return (
    <div
      className={cn(
        'w-full px-4 sm:px-6 lg:px-8 py-6',
        fluid ? 'max-w-none' : 'max-w-7xl mx-auto',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
