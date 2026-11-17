// Layouts & Containers
export * from './layout/AppShell';
export * from './layout/AuthenticatedLayout';
export * from './layout/DashboardLayout';
export * from './layout/PageContainer';
export * from './layout/ContentViewport';
export * from './layout/SectionContainer';
export * from './layout/ResponsiveWorkspace';

// Sidebar Navigation
export * from './sidebar/Sidebar';
export * from './sidebar/SidebarHeader';
export * from './sidebar/SidebarFooter';
export * from './sidebar/SidebarGroup';
export * from './sidebar/SidebarItem';
export * from './sidebar/SidebarCollapser';
export * from './sidebar/SidebarWorkspaceIndicator';
export * from './sidebar/navigationData';

// Header System
export * from './header/Header';
export * from './header/TopNavigation';
export * from './header/GlobalSearchInput';
export * from './header/NotificationButton';
export * from './header/ThemeSwitcher';
export * from './header/OrganizationSwitcherTrigger';
export * from './header/UserMenu';
export * from './header/QuickActionsMenu';

// Organization Switcher
export * from './org-switcher/OrganizationSwitcher';
export * from './org-switcher/TenantPicker';
export * from './org-switcher/OrganizationSearch';
export * from './org-switcher/OrganizationBadge';
export * from './org-switcher/RecentOrganizations';

// Notifications Center
export * from './notifications/NotificationDrawer';
export * from './notifications/NotificationList';
export * from './notifications/NotificationGroup';
export * from './notifications/NotificationItem';
export * from './notifications/UnreadBadge';

// Global Search
export * from './search/SearchBar';
export * from './search/SearchOverlay';
export * from './search/SearchResults';
export * from './search/SearchEmptyState';
export * from './search/searchProviders';

// Command Palette
export * from './command/CommandPalette';
export * from './command/CommandActions';
export * from './command/CommandSearch';
export * from './command/RecentActions';
export * from './command/FavoriteActions';

// Breadcrumbs
export * from './breadcrumbs/Breadcrumbs';
export * from './breadcrumbs/BreadcrumbItem';
export * from './breadcrumbs/DynamicRouteResolver';

// Observability
export * from './observability/shellObservability';
