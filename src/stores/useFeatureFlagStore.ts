import { create } from 'zustand';

export const FeatureFlagKey = {
  HRMS: 'HRMS',
  PAYROLL: 'PAYROLL',
  PERFORMANCE: 'PERFORMANCE',
  PROJECT_MANAGEMENT: 'PROJECT_MANAGEMENT',
  CRM: 'CRM',
  FINANCE: 'FINANCE',
  KNOWLEDGE_BASE: 'KNOWLEDGE_BASE',
  AI_AGENTS: 'AI_AGENTS',
  AUTOMATION_ENGINE: 'AUTOMATION_ENGINE',
  WORKFORCE: 'WORKFORCE',
  RECRUITMENT: 'RECRUITMENT',
  LEARNING: 'LEARNING',
  DOCUMENT_MANAGEMENT: 'DOCUMENT_MANAGEMENT',
  WORKFLOW_ENGINE: 'WORKFLOW_ENGINE',
  EMPLOYEE_EXPERIENCE: 'EMPLOYEE_EXPERIENCE',
  AI_WORKFORCE_INTELLIGENCE: 'AI_WORKFORCE_INTELLIGENCE',
} as const;

export type FeatureFlagKeyName = (typeof FeatureFlagKey)[keyof typeof FeatureFlagKey];

interface FeatureFlagState {
  flags: Record<string, boolean>;
  isLoaded: boolean;

  setFlags: (flags: Record<string, boolean>) => void;
  isEnabled: (flagKey: string) => boolean;
}

export const useFeatureFlagStore = create<FeatureFlagState>((set, get) => ({
  flags: {
    HRMS: true,
    PAYROLL: true,
    PERFORMANCE: true,
    PROJECT_MANAGEMENT: true,
    CRM: true,
    FINANCE: true,
    KNOWLEDGE_BASE: true,
    AI_AGENTS: true,
    AUTOMATION_ENGINE: true,
    WORKFORCE: true,
    RECRUITMENT: true,
    LEARNING: true,
    DOCUMENT_MANAGEMENT: true,
    WORKFLOW_ENGINE: true,
    EMPLOYEE_EXPERIENCE: true,
    AI_WORKFORCE_INTELLIGENCE: true,
  },
  isLoaded: true,

  setFlags: (flags) => set({ flags, isLoaded: true }),
  isEnabled: (flagKey) => {
    const flags = get().flags;
    return flags[flagKey] ?? false;
  },
}));
