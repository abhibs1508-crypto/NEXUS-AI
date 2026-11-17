import {
  LayoutDashboard,
  Users,
  Clock,
  CalendarOff,
  Sparkles,
  Award,
  BookOpen,
  FolderOpen,
  GitBranch,
  Smile,
  MessageSquare,
  BarChart3,
  Bot,
  UserCheck,
  TrendingUp,
  AlertTriangle,
  Compass,
  Shield,
  Key,
  ListOrdered,
  FileText,
  Building2,
  Layers,
  Network,
  LucideIcon,
} from 'lucide-react';
import { FeatureFlagKey } from '../../../stores/useFeatureFlagStore';

export interface NavChildItem {
  id: string;
  label: string;
  href: string;
  requiredPermission?: string;
  requiredFeatureFlag?: string;
  badge?: string | number;
}

export interface NavItemConfig {
  id: string;
  label: string;
  href?: string;
  icon: LucideIcon;
  requiredPermission?: string;
  requiredFeatureFlag?: string;
  badge?: string | number;
  children?: NavChildItem[];
}

export interface NavGroupConfig {
  id: string;
  title: string;
  requiredPermission?: string;
  requiredFeatureFlag?: string;
  items: NavItemConfig[];
}

export const SIDEBAR_NAVIGATION: NavGroupConfig[] = [
  {
    id: 'dashboard-group',
    title: 'Dashboard',
    items: [
      {
        id: 'nav-dashboard',
        label: 'Dashboard',
        href: '/dashboard',
        icon: LayoutDashboard,
      },
    ],
  },
  {
    id: 'people-group',
    title: 'People',
    requiredFeatureFlag: FeatureFlagKey.HRMS,
    items: [
      {
        id: 'nav-employees',
        label: 'Employees',
        href: '/people/employees',
        icon: Users,
        requiredPermission: 'employee.read',
      },
      {
        id: 'nav-departments',
        label: 'Departments',
        href: '/departments',
        icon: Building2,
        requiredPermission: 'employee.read',
      },
      {
        id: 'nav-teams',
        label: 'Teams & Pods',
        href: '/teams',
        icon: Layers,
        requiredPermission: 'employee.read',
      },
      {
        id: 'nav-designations',
        label: 'Designations',
        href: '/designations',
        icon: Award,
        requiredPermission: 'employee.read',
      },
      {
        id: 'nav-organization',
        label: 'Org Structure',
        href: '/organization',
        icon: Network,
        requiredPermission: 'employee.read',
      },
      {
        id: 'nav-attendance',
        label: 'Attendance',
        href: '/people/attendance',
        icon: Clock,
        requiredPermission: 'attendance.read',
      },
      {
        id: 'nav-leave',
        label: 'Leave',
        href: '/people/leave',
        icon: CalendarOff,
        requiredPermission: 'leave.read',
      },
    ],
  },
  {
    id: 'talent-group',
    title: 'Talent',
    requiredFeatureFlag: FeatureFlagKey.HRMS,
    items: [
      {
        id: 'nav-performance',
        label: 'Performance',
        href: '/talent/performance',
        icon: Award,
        requiredPermission: 'review.read',
        requiredFeatureFlag: FeatureFlagKey.PERFORMANCE,
      },
      {
        id: 'nav-recruitment',
        label: 'Recruitment',
        href: '/talent/recruitment',
        icon: Sparkles,
        requiredPermission: 'candidate.read',
        requiredFeatureFlag: FeatureFlagKey.RECRUITMENT,
      },
      {
        id: 'nav-learning',
        label: 'Learning',
        href: '/talent/learning',
        icon: BookOpen,
        requiredPermission: 'learning.read',
        requiredFeatureFlag: FeatureFlagKey.LEARNING,
      },
    ],
  },
  {
    id: 'operations-group',
    title: 'Operations',
    requiredFeatureFlag: FeatureFlagKey.HRMS,
    items: [
      {
        id: 'nav-documents',
        label: 'Documents',
        href: '/operations/documents',
        icon: FolderOpen,
        requiredPermission: 'document.read',
        requiredFeatureFlag: FeatureFlagKey.DOCUMENT_MANAGEMENT,
      },
      {
        id: 'nav-workflows',
        label: 'Workflows',
        href: '/operations/workflows',
        icon: GitBranch,
        requiredPermission: 'workflow.read',
        requiredFeatureFlag: FeatureFlagKey.WORKFLOW_ENGINE,
      },
    ],
  },
  {
    id: 'exp-group',
    title: 'Employee Experience',
    requiredFeatureFlag: FeatureFlagKey.EMPLOYEE_EXPERIENCE,
    items: [
      {
        id: 'nav-recognition',
        label: 'Recognition',
        href: '/experience/recognition',
        icon: Smile,
      },
      {
        id: 'nav-communities',
        label: 'Communities',
        href: '/experience/communities',
        icon: MessageSquare,
      },
      {
        id: 'nav-surveys',
        label: 'Surveys',
        href: '/experience/surveys',
        icon: BarChart3,
      },
    ],
  },
  {
    id: 'ai-group',
    title: 'AI Intelligence',
    requiredFeatureFlag: FeatureFlagKey.AI_WORKFORCE_INTELLIGENCE,
    items: [
      {
        id: 'nav-hr-copilot',
        label: 'HR Copilot',
        href: '/ai/hr-copilot',
        icon: Bot,
        requiredPermission: 'ai.copilot.chat',
      },
      {
        id: 'nav-recruiter-copilot',
        label: 'Recruiter Copilot',
        href: '/ai/recruiter-copilot',
        icon: UserCheck,
        requiredPermission: 'ai.recruiter.chat',
      },
      {
        id: 'nav-promotion-intel',
        label: 'Promotion Intelligence',
        href: '/ai/promotion-intelligence',
        icon: TrendingUp,
        requiredPermission: 'ai.promotion.read',
      },
      {
        id: 'nav-attrition-intel',
        label: 'Attrition Intelligence',
        href: '/ai/attrition-intelligence',
        icon: AlertTriangle,
        requiredPermission: 'ai.attrition.read',
      },
      {
        id: 'nav-executive-copilot',
        label: 'Executive Copilot',
        href: '/ai/executive-copilot',
        icon: Compass,
        requiredPermission: 'ai.executive.read',
      },
    ],
  },
  {
    id: 'admin-group',
    title: 'Administration',
    items: [
      {
        id: 'nav-users',
        label: 'Users',
        href: '/admin/users',
        icon: Shield,
        requiredPermission: 'user.read',
      },
      {
        id: 'nav-roles',
        label: 'Roles',
        href: '/admin/roles',
        icon: Key,
        requiredPermission: 'role.read',
      },
      {
        id: 'nav-permissions',
        label: 'Permissions',
        href: '/admin/permissions',
        icon: ListOrdered,
        requiredPermission: 'role.read',
      },
      {
        id: 'nav-audit-logs',
        label: 'Audit Logs',
        href: '/admin/audit-logs',
        icon: FileText,
        requiredPermission: 'audit.read',
      },
    ],
  },
];
