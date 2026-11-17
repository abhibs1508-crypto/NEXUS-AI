import { create } from 'zustand';

interface CommandPaletteState {
  isOpen: boolean;
  query: string;
  recentSearches: string[];

  open: () => void;
  close: () => void;
  toggle: () => void;
  setQuery: (query: string) => void;
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
}

export const useCommandPaletteStore = create<CommandPaletteState>((set) => ({
  isOpen: false,
  query: '',
  recentSearches: ['Parental Leave Policy', 'EMP-0012', 'Q4 Payroll Preview'],

  open: () => set({ isOpen: true, query: '' }),
  close: () => set({ isOpen: false, query: '' }),
  toggle: () => set((state) => ({ isOpen: !state.isOpen, query: '' })),
  setQuery: (query) => set({ query }),
  addRecentSearch: (query) =>
    set((state) => {
      const filtered = state.recentSearches.filter((s) => s !== query);
      return { recentSearches: [query, ...filtered].slice(0, 5) };
    }),
  clearRecentSearches: () => set({ recentSearches: [] }),
}));
