import { hrmsService } from '../../src/services/hrms.service';
import { dashboardService } from '../../src/services/dashboard.service';
import { apiClient } from '../../src/api/client';

describe('Sprint 5: HRMS Core Platform & Employee Operating System', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Phase 1 & 8: Employee Service Contract', () => {
    it('should list employees with pagination metadata', async () => {
      const mockResponse = {
        data: {
          items: [
            {
              id: 'emp-1',
              employeeCode: 'EMP-001',
              userId: 'u-1',
              organizationId: 'org-1',
              joiningDate: '2026-01-15',
              employmentType: 'FULL_TIME',
              status: 'ACTIVE',
              user: {
                id: 'u-1',
                email: 'elena.rostova@nexus-ai.io',
                firstName: 'Elena',
                lastName: 'Rostova',
                status: 'ACTIVE',
              },
              department: { id: 'd-1', name: 'Engineering' },
              team: { id: 't-1', name: 'AI Research' },
              designation: { id: 'des-1', title: 'Senior ML Engineer', level: 5 },
              manager: null,
            },
          ],
          pagination: {
            page: 1,
            limit: 10,
            total: 1,
            totalPages: 1,
          },
        },
      };

      jest.spyOn(apiClient, 'get').mockResolvedValueOnce(mockResponse);

      const result = await hrmsService.listEmployees({ page: 1, limit: 10 });
      expect(result.items.length).toBe(1);
      expect(result.items[0].employeeCode).toBe('EMP-001');
      expect(result.items[0].user.firstName).toBe('Elena');
      expect(result.pagination.total).toBe(1);
    });

    it('should retrieve single employee by ID with relation entities', async () => {
      const mockEmployee = {
        data: {
          id: 'emp-101',
          employeeCode: 'EMP-101',
          userId: 'u-101',
          organizationId: 'org-1',
          joiningDate: '2026-02-01',
          employmentType: 'FULL_TIME',
          status: 'ACTIVE',
          user: {
            id: 'u-101',
            email: 'marcus.vance@nexus-ai.io',
            firstName: 'Marcus',
            lastName: 'Vance',
            status: 'ACTIVE',
          },
          department: { id: 'd-2', name: 'Cloud Infrastructure' },
          team: { id: 't-2', name: 'DevOps Pod' },
          designation: { id: 'des-2', title: 'Staff Cloud Architect', level: 6 },
          manager: { id: 'mgr-1', employeeCode: 'EMP-005', firstName: 'Sarah', lastName: 'Chen' },
          skills: [
            { id: 'sk-1', employeeId: 'emp-101', skillName: 'Kubernetes', skillLevel: 'EXPERT' },
          ],
          documents: [
            { id: 'doc-1', employeeId: 'emp-101', documentType: 'Contract', fileUrl: 'https://cdn.nexus.io/contract.pdf', uploadedAt: '2026-02-01' },
          ],
        },
      };

      jest.spyOn(apiClient, 'get').mockResolvedValueOnce(mockEmployee);

      const result = await hrmsService.getEmployeeById('emp-101');
      expect(result.id).toBe('emp-101');
      expect(result.employeeCode).toBe('EMP-101');
      expect(result.skills?.length).toBe(1);
      expect(result.documents?.length).toBe(1);
    });

    it('should create employee record through POST /employees', async () => {
      const mockCreated = {
        data: {
          id: 'emp-new',
          employeeCode: 'EMP-999',
          userId: 'u-new',
          organizationId: 'org-1',
          joiningDate: '2026-11-14',
          employmentType: 'FULL_TIME',
          status: 'ACTIVE',
          user: {
            id: 'u-new',
            email: 'new.hire@nexus-ai.io',
            firstName: 'Alex',
            lastName: 'Mercer',
            status: 'ACTIVE',
          },
          department: null,
          team: null,
          designation: null,
          manager: null,
        },
      };

      jest.spyOn(apiClient, 'post').mockResolvedValueOnce(mockCreated);

      const result = await hrmsService.createEmployee({
        firstName: 'Alex',
        lastName: 'Mercer',
        email: 'new.hire@nexus-ai.io',
        joiningDate: '2026-11-14',
      });

      expect(result.id).toBe('emp-new');
      expect(result.employeeCode).toBe('EMP-999');
    });

    it('should delete employee through DELETE /employees/:id', async () => {
      jest.spyOn(apiClient, 'delete').mockResolvedValueOnce({ data: { success: true } });
      await expect(hrmsService.deleteEmployee('emp-old')).resolves.not.toThrow();
    });
  });

  describe('Phase 4: Departments Module Contract', () => {
    it('should list departments with team and employee counts', async () => {
      const mockDepts = {
        data: {
          items: [
            {
              id: 'dept-1',
              organizationId: 'org-1',
              parentDepartmentId: null,
              name: 'Engineering',
              description: 'Core Engineering Division',
              status: 'ACTIVE',
              counts: { teams: 4, employees: 42 },
              createdAt: '2026-01-01',
              updatedAt: '2026-01-01',
            },
          ],
          pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
        },
      };

      jest.spyOn(apiClient, 'get').mockResolvedValueOnce(mockDepts);

      const result = await hrmsService.listDepartments();
      expect(result.items.length).toBe(1);
      expect(result.items[0].name).toBe('Engineering');
      expect(result.items[0].counts?.employees).toBe(42);
    });

    it('should create new department through POST /departments', async () => {
      const mockCreatedDept = {
        data: {
          id: 'dept-new',
          organizationId: 'org-1',
          parentDepartmentId: null,
          name: 'Applied AI',
          description: 'LLM Orchestration',
          status: 'ACTIVE',
          createdAt: '2026-11-14',
          updatedAt: '2026-11-14',
        },
      };

      jest.spyOn(apiClient, 'post').mockResolvedValueOnce(mockCreatedDept);

      const result = await hrmsService.createDepartment({
        name: 'Applied AI',
        description: 'LLM Orchestration',
      });

      expect(result.id).toBe('dept-new');
      expect(result.name).toBe('Applied AI');
    });
  });

  describe('Phase 5: Teams Module Contract', () => {
    it('should list teams with allocated staff headcount', async () => {
      const mockTeams = {
        data: {
          items: [
            {
              id: 'team-1',
              organizationId: 'org-1',
              departmentId: 'dept-1',
              name: 'Platform Infrastructure',
              description: 'Distributed Kubernetes and mesh networks',
              teamLeadId: 'emp-101',
              status: 'ACTIVE',
              department: { id: 'dept-1', name: 'Engineering' },
              teamLead: { id: 'emp-101', employeeCode: 'EMP-101', firstName: 'Marcus', lastName: 'Vance' },
              counts: { employees: 8 },
              createdAt: '2026-01-01',
              updatedAt: '2026-01-01',
            },
          ],
          pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
        },
      };

      jest.spyOn(apiClient, 'get').mockResolvedValueOnce(mockTeams);

      const result = await hrmsService.listTeams();
      expect(result.items.length).toBe(1);
      expect(result.items[0].name).toBe('Platform Infrastructure');
      expect(result.items[0].teamLead?.firstName).toBe('Marcus');
      expect(result.items[0].counts?.employees).toBe(8);
    });
  });

  describe('Phase 6: Designations & Roles Contract', () => {
    it('should list designations with level and seniority bands', async () => {
      const mockDesigs = {
        data: {
          items: [
            {
              id: 'desig-1',
              organizationId: 'org-1',
              title: 'Principal AI Architect',
              level: 8,
              description: 'Technical lead for neural multi-agent systems',
              counts: { employees: 3 },
              createdAt: '2026-01-01',
              updatedAt: '2026-01-01',
            },
          ],
          pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
        },
      };

      jest.spyOn(apiClient, 'get').mockResolvedValueOnce(mockDesigs);

      const result = await hrmsService.listDesignations();
      expect(result.items.length).toBe(1);
      expect(result.items[0].title).toBe('Principal AI Architect');
      expect(result.items[0].level).toBe(8);
    });
  });

  describe('Phase 10: Organization Hierarchy Topology', () => {
    it('should map departments and teams into recursive hierarchy nodes', async () => {
      jest.spyOn(hrmsService, 'listDepartments').mockResolvedValueOnce({
        items: [
          {
            id: 'dept-1',
            organizationId: 'org-1',
            parentDepartmentId: null,
            name: 'Engineering',
            description: null,
            status: 'ACTIVE',
            counts: { teams: 1, employees: 20 },
            createdAt: '2026-01-01',
            updatedAt: '2026-01-01',
          },
        ],
        pagination: { page: 1, limit: 100, total: 1, totalPages: 1 },
      });

      jest.spyOn(hrmsService, 'listTeams').mockResolvedValueOnce({
        items: [
          {
            id: 'team-1',
            organizationId: 'org-1',
            departmentId: 'dept-1',
            name: 'Vector Pod',
            description: null,
            teamLeadId: null,
            status: 'ACTIVE',
            counts: { employees: 6 },
            createdAt: '2026-01-01',
            updatedAt: '2026-01-01',
          },
        ],
        pagination: { page: 1, limit: 200, total: 1, totalPages: 1 },
      });

      const hierarchy = await hrmsService.getOrganizationStructure();
      expect(hierarchy.length).toBe(1);
      expect(hierarchy[0].name).toBe('Engineering');
      expect(hierarchy[0].type).toBe('department');
      expect(hierarchy[0].children?.length).toBe(1);
      expect(hierarchy[0].children?.[0].name).toBe('Vector Pod');
    });
  });

  describe('Phase 9: Real Data Workforce OS Integration', () => {
    it('should derive executive dashboard health metrics directly from live HRMS endpoints', async () => {
      jest.spyOn(apiClient, 'get').mockImplementation((url: string) => {
        if (url.includes('/employees')) {
          return Promise.resolve({
            data: {
              items: [
                { id: 'e1', status: 'ACTIVE' },
                { id: 'e2', status: 'ACTIVE' },
                { id: 'e3', status: 'ON_LEAVE' },
              ],
              pagination: { total: 3 },
            },
          });
        }
        if (url.includes('/departments')) {
          return Promise.resolve({
            data: {
              items: [{ name: 'Engineering', counts: { employees: 2 } }],
            },
          });
        }
        if (url.includes('/teams')) {
          return Promise.resolve({
            data: {
              items: [{ name: 'Core Pod' }],
            },
          });
        }
        return Promise.resolve({ data: {} });
      });

      const dashboard = await dashboardService.getDashboardData('30d');

      // Assert metrics reflect REAL employee and department numbers, never hardcoded mocks
      expect(dashboard.healthMetrics.totalEmployees.value).toBe(3);
      expect(dashboard.healthMetrics.activeEmployees.value).toBe(2);
      expect(dashboard.attendance.departmentComparison[0].department).toBe('Engineering');
      expect(dashboard.attendance.departmentComparison[0].headcount).toBe(2);
    });
  });
});
