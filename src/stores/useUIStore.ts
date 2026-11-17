import { create } from 'zustand';

export type ThemeMode = 'dark' | 'light' | 'system';
export type CopilotMode = 'hr' | 'recruiter' | 'executive';

interface UIState {
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  copilotDrawerOpen: boolean;
  copilotMode: CopilotMode;

  setTheme: (theme: ThemeMode) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleCopilotDrawer: (mode?: CopilotMode) => void;
  setCopilotDrawerOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  theme: 'dark',
  sidebarCollapsed: false,
  copilotDrawerOpen: false,
  copilotMode: 'hr',

  setTheme: (theme) => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('nexus_theme', theme);
        const root = document.documentElement;
        if (theme === 'system') {
          const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
          root.setAttribute('data-theme', systemDark ? 'dark' : 'light');
        } else {
          root.setAttribute('data-theme', theme);
        }
      } catch {
        // Fallback
      }
    }
    set({ theme });
  },

  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
  toggleCopilotDrawer: (mode) =>
    set((state) => ({
      copilotDrawerOpen: mode ? true : !state.copilotDrawerOpen,
      copilotMode: mode ?? state.copilotMode,
    })),
  setCopilotDrawerOpen: (copilotDrawerOpen) => set({ copilotDrawerOpen }),
}));
