import React from 'react';
import { cn } from '../../../lib/utils';

export type ContentViewportProps = React.HTMLAttributes<HTMLDivElement>;

export const ContentViewport: React.FC<ContentViewportProps> = ({
  className,
  children,
  ...props
}) => {
  return (
    <main
      className={cn(
        'flex-1 min-h-0 overflow-y-auto bg-[var(--surface-canvas)] custom-scrollbar',
        className
      )}
      tabIndex={-1}
      {...props}
    >
      {children}
    </main>
  );
};
