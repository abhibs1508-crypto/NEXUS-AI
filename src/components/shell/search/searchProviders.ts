/**
 * Global Search Provider Architecture
 * Standardized search interface prepared for future backend providers:
 * - Employees
 * - Policies
 * - Documents
 * - Candidates
 * - Courses
 * - Workflows
 * - AI Knowledge
 */

export type SearchCategory =
  | 'employees'
  | 'policies'
  | 'documents'
  | 'candidates'
  | 'courses'
  | 'workflows'
  | 'ai_knowledge'
  | 'navigation';

export interface SearchResultItem {
  id: string;
  category: SearchCategory;
  title: string;
  subtitle?: string;
  href: string;
  metadata?: Record<string, string>;
  score?: number;
}

export interface SearchProvider {
  id: SearchCategory;
  label: string;
  search: (query: string, orgId: string) => Promise<SearchResultItem[]>;
}

/**
 * Built-in Client Navigation Provider
 * Always available locally for sub-50ms route jumping
 */
export const navigationSearchProvider: SearchProvider = {
  id: 'navigation',
  label: 'Navigation',
  search: async (query: string) => {
    const q = query.toLowerCase();
    const navItems = [
      { id: 'nav-1', category: 'navigation' as const, title: 'Dashboard', subtitle: 'Executive & Operational Home', href: '/dashboard' },
      { id: 'nav-2', category: 'navigation' as const, title: 'Employee Directory', subtitle: 'People > Staff Registry', href: '/people/employees' },
      { id: 'nav-3', category: 'navigation' as const, title: 'Attendance Logs', subtitle: 'People > Clock-In & Regularization', href: '/people/attendance' },
      { id: 'nav-4', category: 'navigation' as const, title: 'Leave Management', subtitle: 'People > Requests & Balances', href: '/people/leave' },
      { id: 'nav-5', category: 'navigation' as const, title: 'Performance Reviews', subtitle: 'Talent > OKRs & 9-Box Matrix', href: '/talent/performance' },
      { id: 'nav-6', category: 'navigation' as const, title: 'Recruitment ATS', subtitle: 'Talent > Job Postings & Pipeline', href: '/talent/recruitment' },
      { id: 'nav-7', category: 'navigation' as const, title: 'Course Catalog', subtitle: 'Talent > LMS & Certifications', href: '/talent/learning' },
      { id: 'nav-8', category: 'navigation' as const, title: 'Document Vault', subtitle: 'Operations > DMS & Signatures', href: '/operations/documents' },
      { id: 'nav-9', category: 'navigation' as const, title: 'Workflow Approvals', subtitle: 'Operations > Inboxes & SLA Monitor', href: '/operations/workflows' },
      { id: 'nav-10', category: 'navigation' as const, title: 'HR Policy Copilot', subtitle: 'AI Intelligence > Conversational Assistant', href: '/ai/hr-copilot' },
      { id: 'nav-11', category: 'navigation' as const, title: 'Executive Copilot', subtitle: 'AI Intelligence > Decision Modeling', href: '/ai/executive-copilot' },
      { id: 'nav-12', category: 'navigation' as const, title: 'User Management', subtitle: 'Administration > Users & Roles', href: '/admin/users' },
    ];

    return navItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q))
    );
  },
};
