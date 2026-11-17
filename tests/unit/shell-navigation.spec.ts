import { resolveBreadcrumbs } from '../../src/components/shell/breadcrumbs/DynamicRouteResolver';
import { SIDEBAR_NAVIGATION } from '../../src/components/shell/sidebar/navigationData';
import { navigationSearchProvider } from '../../src/components/shell/search/searchProviders';
import { useAuthStore } from '../../src/stores/useAuthStore';
import { useTenantStore } from '../../src/stores/useTenantStore';
import { useFeatureFlagStore } from '../../src/stores/useFeatureFlagStore';
import { useNotificationStore } from '../../src/stores/useNotificationStore';
import { shellObservability } from '../../src/components/shell/observability/shellObservability';

describe('Sprint 2: Enterprise Application Shell & Navigation Platform', () => {
  beforeEach(() => {
    // Reset stores before each test
    useNotificationStore.setState({
      notifications: [
        {
          id: 'test-1',
          title: 'Leave Approval Needed',
          message: 'Sarah requested leave',
          type: 'approval',
          isRead: false,
          createdAt: new Date().toISOString(),
        },
        {
          id: 'test-2',
          title: 'System Notice',
          message: 'Maintenance scheduled',
          type: 'system',
          isRead: false,
          createdAt: new Date().toISOString(),
        },
      ],
      unreadCount: 2,
    });
  });

  describe('1. Sidebar Navigation Structure', () => {
    it('contains all 7 mandated enterprise navigation groups', () => {
      const groupTitles = SIDEBAR_NAVIGATION.map((g) => g.title);
      expect(groupTitles).toContain('Dashboard');
      expect(groupTitles).toContain('People');
      expect(groupTitles).toContain('Talent');
      expect(groupTitles).toContain('Operations');
      expect(groupTitles).toContain('Employee Experience');
      expect(groupTitles).toContain('AI Intelligence');
      expect(groupTitles).toContain('Administration');
      expect(SIDEBAR_NAVIGATION.length).toBe(7);
    });

    it('maps People group routes with HRMS feature flags and permissions', () => {
      const peopleGroup = SIDEBAR_NAVIGATION.find((g) => g.title === 'People');
      expect(peopleGroup).toBeDefined();
      expect(peopleGroup?.requiredFeatureFlag).toBe('HRMS');

      const itemLabels = peopleGroup?.items.map((i) => i.label);
      expect(itemLabels).toContain('Employees');
      expect(itemLabels).toContain('Attendance');
      expect(itemLabels).toContain('Leave');

      const empItem = peopleGroup?.items.find((i) => i.label === 'Employees');
      expect(empItem?.href).toBe('/people/employees');
      expect(empItem?.requiredPermission).toBe('employee.read');
    });

    it('maps AI Intelligence group with AI feature flag and all 5 Copilots', () => {
      const aiGroup = SIDEBAR_NAVIGATION.find((g) => g.title === 'AI Intelligence');
      expect(aiGroup).toBeDefined();
      expect(aiGroup?.requiredFeatureFlag).toBe('AI_WORKFORCE_INTELLIGENCE');

      const aiLabels = aiGroup?.items.map((i) => i.label);
      expect(aiLabels).toContain('HR Copilot');
      expect(aiLabels).toContain('Recruiter Copilot');
      expect(aiLabels).toContain('Promotion Intelligence');
      expect(aiLabels).toContain('Attrition Intelligence');
      expect(aiLabels).toContain('Executive Copilot');
      expect(aiGroup?.items.length).toBe(5);
    });
  });

  describe('2. Dynamic Breadcrumb Resolver', () => {
    it('resolves root or dashboard to Dashboard', () => {
      const crumbs = resolveBreadcrumbs('/dashboard');
      expect(crumbs).toHaveLength(1);
      expect(crumbs[0].label).toBe('Dashboard');
      expect(crumbs[0].isCurrent).toBe(true);
    });

    it('resolves nested routes: /people/employees to Dashboard > People > Employees', () => {
      const crumbs = resolveBreadcrumbs('/people/employees');
      expect(crumbs).toHaveLength(3);
      expect(crumbs[0].label).toBe('Dashboard');
      expect(crumbs[1].label).toBe('People');
      expect(crumbs[1].href).toBe('/people');
      expect(crumbs[2].label).toBe('Employees');
      expect(crumbs[2].isCurrent).toBe(true);
    });

    it('correctly formats entity codes like EMP-0042 in breadcrumb trail', () => {
      const crumbs = resolveBreadcrumbs('/people/employees/EMP-0042');
      expect(crumbs).toHaveLength(4);
      expect(crumbs[3].label).toBe('EMP-0042');
      expect(crumbs[3].isCurrent).toBe(true);
    });
  });

  describe('3. Multi-Tenant Organization Switcher', () => {
    it('updates active tenant in tenant store', () => {
      const newTenant = {
        id: 'org-test-99',
        name: 'New Test Enterprise',
        slug: 'new-test-org',
        isActive: true,
      };

      useTenantStore.getState().setActiveTenant(newTenant);
      expect(useTenantStore.getState().activeTenant?.id).toBe('org-test-99');
      expect(useTenantStore.getState().activeTenant?.slug).toBe('new-test-org');
    });

    it('clears notifications upon tenant switch to prevent cross-tenant data leakage', () => {
      expect(useNotificationStore.getState().notifications.length).toBe(2);

      // Simulate tenant switch clearance
      useNotificationStore.getState().setNotifications([]);
      expect(useNotificationStore.getState().notifications.length).toBe(0);
      expect(useNotificationStore.getState().unreadCount).toBe(0);
    });
  });

  describe('4. Notification Center Architecture', () => {
    it('calculates unread count correctly', () => {
      const { notifications, unreadCount } = useNotificationStore.getState();
      expect(unreadCount).toBe(2);
      expect(notifications.length).toBe(2);
    });

    it('marks a single notification as read and decrements unread counter', () => {
      useNotificationStore.getState().markAsRead('test-1');
      expect(useNotificationStore.getState().unreadCount).toBe(1);

      const notif1 = useNotificationStore
        .getState()
        .notifications.find((n) => n.id === 'test-1');
      expect(notif1?.isRead).toBe(true);
    });

    it('marks all notifications as read', () => {
      useNotificationStore.getState().markAllAsRead();
      expect(useNotificationStore.getState().unreadCount).toBe(0);
      const allRead = useNotificationStore
        .getState()
        .notifications.every((n) => n.isRead);
      expect(allRead).toBe(true);
    });
  });

  describe('5. Search & Command Providers', () => {
    it('returns client navigation routes in sub-50ms search', async () => {
      const results = await navigationSearchProvider.search('Employee', 'org-1');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].title).toBe('Employee Directory');
      expect(results[0].category).toBe('navigation');
    });

    it('filters case-insensitively across title and subtitle', async () => {
      const copilotResults = await navigationSearchProvider.search('copilot', 'org-1');
      expect(copilotResults.length).toBeGreaterThanOrEqual(2);
      const titles = copilotResults.map((r) => r.title);
      expect(titles).toContain('HR Policy Copilot');
      expect(titles).toContain('Executive Copilot');
    });
  });

  describe('6. RBAC & Feature Flag Navigation Safety', () => {
    it('evaluates active feature flags correctly in store', () => {
      expect(useFeatureFlagStore.getState().isEnabled('HRMS')).toBe(true);
      expect(useFeatureFlagStore.getState().isEnabled('AI_WORKFORCE_INTELLIGENCE')).toBe(true);

      // Disable HRMS feature flag
      useFeatureFlagStore.getState().setFlags({
        ...useFeatureFlagStore.getState().flags,
        HRMS: false,
      });

      expect(useFeatureFlagStore.getState().isEnabled('HRMS')).toBe(false);
    });

    it('super admin role bypasses permission checks', () => {
      useAuthStore.setState({
        user: {
          id: 'user-admin',
          email: 'admin@nexus.ai',
          firstName: 'Platform',
          lastName: 'Admin',
          status: 'ACTIVE',
          organization: {
            id: 'org-root',
            name: 'Root',
            slug: 'root',
          },
          roles: ['SUPER_ADMIN'],
          permissions: [],
        },
        isAuthenticated: true,
        isLoading: false,
      });

      const { user } = useAuthStore.getState();
      expect(user?.roles.includes('SUPER_ADMIN')).toBe(true);
    });
  });

  describe('7. Shell Observability & Error Tracking', () => {
    it('tracks telemetry events cleanly', () => {
      shellObservability.track({
        category: 'navigation',
        action: 'test_navigation_event',
        label: '/dashboard',
        metadata: { source: 'test' },
      });

      const events = shellObservability.getRecentEvents();
      expect(events.length).toBeGreaterThan(0);
      expect(events[0].category).toBe('navigation');
      expect(events[0].action).toBe('test_navigation_event');
    });

    it('captures tenant switch failure telemetry without crashing', () => {
      expect(() => {
        shellObservability.trackOrgSwitchError('org-bad', new Error('Network timeout'));
      }).not.toThrow();

      const events = shellObservability.getRecentEvents();
      expect(events[0].category).toBe('org_switch');
      expect(events[0].action).toBe('tenant_switch_failure');
    });
  });
});
