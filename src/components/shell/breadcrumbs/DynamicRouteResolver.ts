/**
 * Dynamic Route Resolver
 * Maps pathname strings (e.g. /people/employees/EMP-0042) to structured hierarchical breadcrumb segments.
 */

export interface RouteBreadcrumb {
  label: string;
  href?: string;
  isCurrent?: boolean;
}

const ROUTE_NAME_MAP: Record<string, string> = {
  dashboard: 'Dashboard',
  people: 'People',
  employees: 'Employees',
  attendance: 'Attendance',
  leave: 'Leave',
  talent: 'Talent',
  performance: 'Performance',
  recruitment: 'Recruitment',
  learning: 'Learning',
  operations: 'Operations',
  documents: 'Documents',
  workflows: 'Workflows',
  experience: 'Employee Experience',
  recognition: 'Recognition',
  communities: 'Communities',
  surveys: 'Surveys',
  ai: 'AI Intelligence',
  'hr-copilot': 'HR Copilot',
  'recruiter-copilot': 'Recruiter Copilot',
  'promotion-intelligence': 'Promotion Intelligence',
  'attrition-intelligence': 'Attrition Intelligence',
  'executive-copilot': 'Executive Copilot',
  admin: 'Administration',
  users: 'Users',
  roles: 'Roles',
  permissions: 'Permissions',
  'audit-logs': 'Audit Logs',
  settings: 'Settings',
};

export function resolveBreadcrumbs(pathname: string): RouteBreadcrumb[] {
  const cleanPath = pathname.split('?')[0].replace(/\/+$/, '');
  if (!cleanPath || cleanPath === '/' || cleanPath === '/dashboard') {
    return [{ label: 'Dashboard', href: '/dashboard', isCurrent: true }];
  }

  const segments = cleanPath.split('/').filter(Boolean);
  const breadcrumbs: RouteBreadcrumb[] = [
    { label: 'Dashboard', href: '/dashboard' },
  ];

  let accumulatedPath = '';
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    accumulatedPath += `/${seg}`;

    // If it's the root 'dashboard' segment, we already added it
    if (seg === 'dashboard' && i === 0) continue;

    // Check if segment is an entity code (e.g. EMP-0042, DOC-2026-001)
    let label = ROUTE_NAME_MAP[seg.toLowerCase()] || seg;
    if (/^[A-Z]{2,4}-\d{3,6}$/i.test(seg)) {
      label = seg.toUpperCase();
    } else if (label === seg) {
      // Capitalize slug if not mapped
      label = seg
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
    }

    const isCurrent = i === segments.length - 1;
    breadcrumbs.push({
      label,
      href: isCurrent ? undefined : accumulatedPath,
      isCurrent,
    });
  }

  return breadcrumbs;
}
