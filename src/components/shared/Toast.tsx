import { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastProps {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
  onClose: (id: string) => void;
}

export const Toast: React.FC<ToastProps> = ({
  id,
  type,
  title,
  message,
  duration = 4000,
  onClose,
}) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(id);
    }, duration);
    return () => clearTimeout(timer);
  }, [id, duration, onClose]);

  const icons = {
    success: <CheckCircle2 className="h-4 w-4 text-[var(--color-success)] shrink-0" />,
    error: <AlertCircle className="h-4 w-4 text-[var(--color-danger)] shrink-0" />,
    warning: <AlertTriangle className="h-4 w-4 text-[var(--color-warning)] shrink-0" />,
    info: <Info className="h-4 w-4 text-[var(--color-info)] shrink-0" />,
  };

  const borderStyles = {
    success: 'border-l-[var(--color-success)]',
    error: 'border-l-[var(--color-danger)]',
    warning: 'border-l-[var(--color-warning)]',
    info: 'border-l-[var(--color-info)]',
  };

  return (
    <div
      role="alert"
      className={cn(
        'flex w-80 items-start gap-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] border-l-4 bg-[var(--surface-panel)] p-3.5 shadow-xl animate-in slide-in-from-top-2',
        borderStyles[type]
      )}
    >
      {icons[type]}
      <div className="flex-1">
        <div className="text-xs font-semibold text-[var(--text-primary)]">{title}</div>
        {message && <div className="mt-0.5 text-2xs text-[var(--text-secondary)]">{message}</div>}
      </div>
      <button
        onClick={() => onClose(id)}
        className="p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        aria-label="Dismiss toast"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
