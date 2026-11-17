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

export interface FeatureFlagSeedDefinition {
  featureKey: FeatureFlagKeyName;
  defaultEnabled: boolean;
  description: string;
}

export const DEFAULT_FEATURE_FLAGS: readonly FeatureFlagSeedDefinition[] = [
  {
    featureKey: FeatureFlagKey.HRMS,
    defaultEnabled: true,
    description: 'Human Resource Management System (Departments, Teams, Employees, Attendance)',
  },
  {
    featureKey: FeatureFlagKey.PAYROLL,
    defaultEnabled: true,
    description: 'Payroll, Compensation, Benefits, Reimbursements & Workforce Finance',
  },
  {
    featureKey: FeatureFlagKey.PERFORMANCE,
    defaultEnabled: true,
    description: 'Performance Management, OKRs, KPIs, 360 Reviews & Talent Intelligence',
  },
  {
    featureKey: FeatureFlagKey.PROJECT_MANAGEMENT,
    defaultEnabled: true,
    description: 'Project & Task Management Workspace',
  },
  {
    featureKey: FeatureFlagKey.CRM,
    defaultEnabled: true,
    description: 'Customer Relationship Management & Sales Pipeline',
  },
  {
    featureKey: FeatureFlagKey.FINANCE,
    defaultEnabled: true,
    description: 'Financial Operations, Invoicing & Expense Tracking',
  },
  {
    featureKey: FeatureFlagKey.KNOWLEDGE_BASE,
    defaultEnabled: true,
    description: 'Enterprise Wiki & Document Knowledge Base',
  },
  {
    featureKey: FeatureFlagKey.AI_AGENTS,
    defaultEnabled: true,
    description: 'Autonomous AI Agents & Copilots',
  },
  {
    featureKey: FeatureFlagKey.AUTOMATION_ENGINE,
    defaultEnabled: true,
    description: 'Event-Driven Workflow & Automation Engine',
  },
  {
    featureKey: FeatureFlagKey.WORKFORCE,
    defaultEnabled: true,
    description: 'Workforce Planning, Project Portfolio, Resource Utilization & Capacity Forecasting',
  },
  {
    featureKey: FeatureFlagKey.RECRUITMENT,
    defaultEnabled: true,
    description: 'Recruitment, ATS, Interviews, Assessments, Offers, Referrals & Onboarding Suite',
  },
  {
    featureKey: FeatureFlagKey.LEARNING,
    defaultEnabled: true,
    description: 'Learning Management System (LMS), Skills Intelligence, Certifications, Training & Leadership Readiness',
  },
  {
    featureKey: FeatureFlagKey.DOCUMENT_MANAGEMENT,
    defaultEnabled: true,
    description: 'Enterprise Document Management System (DMS), Governance, Digital Signatures, Compliance & Retention',
  },
  {
    featureKey: FeatureFlagKey.WORKFLOW_ENGINE,
    defaultEnabled: true,
    description: 'Enterprise Workflow Engine, Approval Management Platform, Business Process Orchestration, SLA & Escalation Management',
  },
  {
    featureKey: FeatureFlagKey.EMPLOYEE_EXPERIENCE,
    defaultEnabled: true,
    description: 'Employee Experience Platform (EXP), Engagement, Recognition & Rewards, Pulse Surveys, Communities & Events',
  },
  {
    featureKey: FeatureFlagKey.AI_WORKFORCE_INTELLIGENCE,
    defaultEnabled: true,
    description: 'AI Knowledge Layer, Vector Intelligence Platform, Retrieval-Augmented Generation (RAG) & Semantic Search Infrastructure',
  },
] as const;
