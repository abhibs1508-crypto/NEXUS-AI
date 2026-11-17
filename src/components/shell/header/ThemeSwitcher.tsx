import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useUIStore } from '../../../stores/useUIStore';
import { Tooltip } from '../../shared/Tooltip';

export const ThemeSwitcher: React.FC = () => {
  const { theme, setTheme } = useUIStore();

  const handleToggle = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <Tooltip content={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'} side="bottom">
      <button
        type="button"
        onClick={handleToggle}
        aria-label="Toggle visual theme"
        className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:bg-[var(--surface-card)] hover:text-[var(--text-primary)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)]"
      >
        {theme === 'dark' ? (
          <Sun className="h-4 w-4 text-[var(--color-warning)]" />
        ) : (
          <Moon className="h-4 w-4" />
        )}
      </button>
    </Tooltip>
  );
};
