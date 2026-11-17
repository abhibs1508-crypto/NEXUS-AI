'use client';

import React, { forwardRef } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success' | 'link' | 'glow';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
  isSuccess?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      isSuccess = false,
      disabled,
      leftIcon,
      rightIcon,
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-canvas)] disabled:pointer-events-none disabled:opacity-50 select-none active:scale-[0.98] cursor-pointer';

    const variants = {
      primary:
        'bg-[#FF6B00] text-white shadow-sm hover:bg-[#EA580C] active:bg-[#C2410C] border border-[#FF6B00]/40',
      secondary:
        'bg-[var(--surface-card)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:bg-[var(--surface-card-hover)] hover:border-[var(--border-strong)]',
      outline:
        'bg-transparent border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--surface-card)] hover:border-[var(--accent-primary)]',
      ghost:
        'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-card)] hover:text-[var(--text-primary)]',
      danger:
        'bg-[var(--color-danger)] text-white shadow-sm hover:bg-[#DC2626] active:bg-[#B91C1C] border border-red-500/30',
      success:
        'bg-[var(--color-success)] text-white shadow-sm hover:bg-[#059669] active:bg-[#047857] border border-emerald-500/30',
      glow:
        'bg-[#FF6B00] text-white shadow-[0_0_20px_rgba(255,107,0,0.4)] hover:shadow-[0_0_28px_rgba(255,107,0,0.6)] hover:bg-[#EA580C] border border-[#FFA64D]/50',
      link: 'bg-transparent text-[var(--accent-primary)] underline-offset-4 hover:underline p-0 h-auto active:scale-100',
    };

    const sizes = {
      xs: 'h-6 px-2 text-2xs rounded-[var(--radius-sm)] gap-1',
      sm: 'h-8 px-3 text-xs rounded-[var(--radius-sm)] gap-1.5',
      md: 'h-9 px-3.5 text-sm rounded-[var(--radius-md)] gap-2',
      lg: 'h-11 px-5 text-base rounded-[var(--radius-md)] gap-2.5',
      icon: 'h-9 w-9 rounded-[var(--radius-md)] p-0',
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        aria-busy={isLoading}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading ? (
          <svg
            className="h-4 w-4 animate-spin text-current"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        ) : isSuccess ? (
          <Check className="h-4 w-4 text-emerald-300 animate-in zoom-in-50" />
        ) : (
          leftIcon
        )}
        <span>{children}</span>
        {!isLoading && rightIcon}
      </button>
    );
  }
);

Button.displayName = 'Button';

export interface SplitButtonProps {
  label: string;
  onClick: () => void;
  options: { label: string; onClick: () => void }[];
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
  disabled?: boolean;
}

export const SplitButton: React.FC<SplitButtonProps> = ({
  label,
  onClick,
  options,
  variant = 'primary',
  size = 'md',
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      <Button
        variant={variant}
        size={size}
        disabled={disabled}
        onClick={onClick}
        className="rounded-r-none border-r-0"
      >
        {label}
      </Button>
      <Button
        variant={variant}
        size={size}
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className="rounded-l-none px-2 border-l border-white/20"
        aria-label="More options"
        aria-expanded={isOpen}
      >
        <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', isOpen && 'rotate-180')} />
      </Button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-1.5 z-50 w-48 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-1 shadow-popover backdrop-blur-md animate-in fade-in-50 zoom-in-95">
          {options.map((opt, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setIsOpen(false);
                opt.onClick();
              }}
              className="w-full text-left px-3 py-2 text-xs rounded-[var(--radius-sm)] text-[var(--text-primary)] hover:bg-[var(--surface-card-hover)] transition-colors"
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
