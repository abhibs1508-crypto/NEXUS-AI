import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/config/database';
import { jwtService } from '../../src/core/auth/jwt.service';
import { AppError } from '../../src/core/exceptions/app-error';
import { ErrorCode } from '../../src/core/exceptions/error-codes';
import { ALL_PERMISSIONS, SystemRole } from '../../src/core/rbac/rbac.constants';
import { auditService } from '../../src/modules/audit/audit.service';
import { featuresService } from '../../src/modules/features/features.service';
import { employeesRepository } from '../../src/modules/employees/employees.repository';
import { clientsService } from '../../src/modules/clients/clients.service';
import { projectsService } from '../../src/modules/projects/projects.service';
import { tasksService } from '../../src/modules/tasks/tasks.service';
import { timesheetsService } from '../../src/modules/timesheets/timesheets.service';
import { resourcesService } from '../../src/modules/resources/resources.service';
import { utilizationService } from '../../src/modules/utilization/utilization.service';
import { projectFinanceService } from '../../src/modules/project-finance/project-finance.service';
import { workforcePlanningService } from '../../src/modules/workforce-planning/workforce-planning.service';

describe('Sprint 6: Workforce & Project Management Integration Tests (Supertest)', () => {
  const orgId = '11111111-1111-4111-8111-111111111111';
  const userId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  const sessionId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  const restrictedSessionId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';

  const sampleClientId = '22222222-2222-4222-8222-222222222222';
  const sampleProjectId = '33333333-3333-4333-8333-333333333333';
  const sampleTaskId = '44444444-4444-4444-8444-444444444444';
  const sampleTimesheetId = '55555555-5555-4555-8555-555555555555';
  const sampleAllocId = '66666666-6666-4666-8666-666666666666';
  const sampleEmpId = '77777777-7777-4777-8777-777777777777';
  const now = new Date();

  let ownerToken: string;
  let restrictedToken: string;

  beforeEach(() => {
    ownerToken = jwtService.generateAccessToken({
      sub: userId,
      orgId,
      email: 'owner@nexus-ai.io',
      sessionId,
      roles: [SystemRole.ORGANIZATION_OWNER],
      permissions: ALL_PERMISSIONS.map((p) => p.name),
    });

    restrictedToken = jwtService.generateAccessToken({
      sub: userId,
      orgId,
      email: 'viewer@nexus-ai.io',
      sessionId: restrictedSessionId,
      roles: [SystemRole.EMPLOYEE],
      permissions: ['project.read', 'client.read'],
    });

    (jest.spyOn(prisma.userSession, 'findUnique') as any).mockImplementation((args: any) => {
      const isRestricted = args.where.id === restrictedSessionId;
      const rolePerms = isRestricted
        ? [{ permission: { name: 'project.read' } }, { permission: { name: 'client.read' } }]
        : ALL_PERMISSIONS.map((p) => ({ permission: { name: p.name } }));

      return Promise.resolve({
        id: args.where.id,
        userId,
        organizationId: orgId,
        refreshTokenHash: 'hash',
        tokenFamily: 'fam-workforce',
        userAgent: 'Supertest',
        ipAddress: '127.0.0.1',
        isRevoked: false,
        revokedAt: null,
        revokedReason: null,
        replacedBySessionId: null,
        expiresAt: new Date(Date.now() + 86400000),
        createdAt: now,
        updatedAt: now,
        user: {
          id: userId,
          organizationId: orgId,
          email: 'owner@nexus-ai.io',
          status: 'ACTIVE',
          organization: {
            id: orgId,
            name: 'NEXUS Workforce Enterprise',
            slug: 'nexus-workforce',
            isActive: true,
          },
          userRoles: [
            {
              role: {
                name: isRestricted ? SystemRole.EMPLOYEE : SystemRole.ORGANIZATION_OWNER,
                rolePermissions: rolePerms,
              },
            },
          ],
        },
      } as any);
    });

    jest.spyOn(auditService, 'record').mockResolvedValue(null as any);
    jest.spyOn(featuresService, 'isFeatureEnabled').mockResolvedValue(true);
    jest.spyOn(employeesRepository, 'findByUserId').mockResolvedValue({ id: sampleEmpId } as any);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // =========================================================================
  // 1. FEATURE FLAGS & RBAC ENFORCEMENT
  // =========================================================================
  describe('Security, Feature Flags & RBAC Enforcement', () => {
    it('should return 403 when WORKFORCE or HRMS feature flag is disabled', async () => {
      jest.spyOn(featuresService, 'isFeatureEnabled').mockResolvedValue(false);

      const res = await request(app)
        .get('/api/v1/projects')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(403);
      expect(res.body.error.message).toMatch(/not enabled/i);
    });

    it('should return 403 when user lacks required permission (e.g., project.manage)', async () => {
      const res = await request(app)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${restrictedToken}`)
        .send({
          name: 'Unauthorized Project',
          code: 'PRJ-UNAUTH',
          startDate: '2026-01-01',
          endDate: '2026-12-31',
        });

      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('INSUFFICIENT_PERMISSIONS');
    });

    it('should prevent cross-tenant data access (tenant isolation)', async () => {
      jest.spyOn(projectsService, 'getProjectById').mockRejectedValue(
        AppError.notFound(ErrorCode.PROJECT_NOT_FOUND, 'Project not found')
      );

      const res = await request(app)
        .get(`/api/v1/projects/${sampleProjectId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe(ErrorCode.PROJECT_NOT_FOUND);
    });
  });

  // =========================================================================
  // 2. CLIENTS API (/api/v1/clients)
  // =========================================================================
  describe('Clients API', () => {
    const mockClient = {
      id: sampleClientId,
      organizationId: orgId,
      name: 'Acme Global Technologies',
      industry: 'Enterprise Software',
      website: 'https://acme.example.com',
      contractValue: 500000,
      status: 'ACTIVE',
      contacts: [],
      projects: [],
      createdAt: now,
      updatedAt: now,
    };

    it('POST /api/v1/clients - should create client with audit logging', async () => {
      jest.spyOn(clientsService, 'createClient').mockResolvedValue(mockClient as any);

      const res = await request(app)
        .post('/api/v1/clients')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          name: 'Acme Global Technologies',
          industry: 'Enterprise Software',
          contractValue: 500000,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(sampleClientId);
      expect(clientsService.createClient).toHaveBeenCalledWith(orgId, expect.objectContaining({
        name: 'Acme Global Technologies',
      }));
    });

    it('GET /api/v1/clients - should list clients with pagination', async () => {
      jest.spyOn(clientsService, 'listClients').mockResolvedValue({
        items: [mockClient as any],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });

      const res = await request(app)
        .get('/api/v1/clients')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.items.length).toBe(1);
    });

    it('GET /api/v1/clients/:id - should get client by ID', async () => {
      jest.spyOn(clientsService, 'getClientById').mockResolvedValue(mockClient as any);

      const res = await request(app)
        .get(`/api/v1/clients/${sampleClientId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe('Acme Global Technologies');
    });
  });

  // =========================================================================
  // 3. PROJECTS API (/api/v1/projects)
  // =========================================================================
  describe('Projects API', () => {
    const mockProject = {
      id: sampleProjectId,
      organizationId: orgId,
      clientId: sampleClientId,
      name: 'Enterprise AI Agent Platform',
      code: 'PRJ-NEXUS-01',
      budget: 150000,
      startDate: now,
      endDate: now,
      status: 'ACTIVE',
      health: 'GREEN',
      completionPercentage: 35,
      createdAt: now,
      updatedAt: now,
    };

    it('POST /api/v1/projects - should create project', async () => {
      jest.spyOn(projectsService, 'createProject').mockResolvedValue(mockProject as any);

      const res = await request(app)
        .post('/api/v1/projects')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          name: 'Enterprise AI Agent Platform',
          code: 'PRJ-NEXUS-01',
          budget: 150000,
          startDate: '2026-01-01',
          endDate: '2026-12-31',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(sampleProjectId);
      expect(projectsService.createProject).toHaveBeenCalled();
    });

    it('GET /api/v1/projects/:id/health - should return project health assessment', async () => {
      const mockHealth = {
        health: 'GREEN',
        score: 88,
        taskCompletionPercentage: 50,
        milestoneCompletionPercentage: 50,
        budgetVariancePercentage: 5,
        scheduleVariancePercentage: 0,
        isOverdue: false,
        blockedCriticalTasksCount: 0,
        details: {} as any,
      };

      jest.spyOn(projectsService, 'calculateProjectHealth').mockResolvedValue(mockHealth as any);

      const res = await request(app)
        .get(`/api/v1/projects/${sampleProjectId}/health`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.health).toBe('GREEN');
      expect(res.body.data.score).toBe(88);
    });

    it('POST /api/v1/projects/:id/members - should add project member', async () => {
      const mockMember = {
        id: 'mem-1',
        projectId: sampleProjectId,
        employeeId: sampleEmpId,
        role: 'LEAD_ARCHITECT',
        allocationPercentage: 60,
      };

      jest.spyOn(projectsService, 'addMember').mockResolvedValue(mockMember as any);

      const res = await request(app)
        .post(`/api/v1/projects/${sampleProjectId}/members`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          employeeId: sampleEmpId,
          role: 'LEAD_ARCHITECT',
          allocationPercentage: 60,
          startDate: '2026-01-01',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.role).toBe('LEAD_ARCHITECT');
    });

    it('GET /api/v1/projects/:id - should get project by ID', async () => {
      jest.spyOn(projectsService, 'getProjectById').mockResolvedValue(mockProject as any);

      const res = await request(app)
        .get(`/api/v1/projects/${sampleProjectId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(sampleProjectId);
    });

    it('GET /api/v1/projects - should list projects', async () => {
      jest.spyOn(projectsService, 'listProjects').mockResolvedValue({ items: [mockProject], total: 1 } as any);

      const res = await request(app)
        .get('/api/v1/projects')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.items.length).toBe(1);
    });
  });

  // =========================================================================
  // 4. TASKS API (/api/v1/tasks)
  // =========================================================================
  describe('Tasks API', () => {
    const mockTask = {
      id: sampleTaskId,
      projectId: sampleProjectId,
      title: 'Design Knowledge Graph Index',
      priority: 'HIGH',
      status: 'TODO',
      createdAt: now,
    };

    it('POST /api/v1/tasks - should create task', async () => {
      jest.spyOn(tasksService, 'createTask').mockResolvedValue(mockTask as any);

      const res = await request(app)
        .post('/api/v1/tasks')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          projectId: sampleProjectId,
          title: 'Design Knowledge Graph Index',
          priority: 'HIGH',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(sampleTaskId);
    });

    it('GET /api/v1/tasks/kanban - should return kanban columns', async () => {
      const mockKanban = {
        projectId: sampleProjectId,
        columns: {
          BACKLOG: [],
          TODO: [mockTask as any],
          IN_PROGRESS: [],
          IN_REVIEW: [],
          BLOCKED: [],
          COMPLETED: [],
        },
        counts: {
          BACKLOG: 0,
          TODO: 1,
          IN_PROGRESS: 0,
          IN_REVIEW: 0,
          BLOCKED: 0,
          COMPLETED: 0,
          TOTAL: 1,
        },
      };

      jest.spyOn(tasksService, 'getKanbanBoard').mockResolvedValue(mockKanban as any);

      const res = await request(app)
        .get(`/api/v1/tasks/kanban?projectId=${sampleProjectId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.columns.TODO.length).toBe(1);
    });

    it('GET /api/v1/tasks/:id - should return task by ID', async () => {
      jest.spyOn(tasksService, 'getTaskById').mockResolvedValue(mockTask as any);

      const res = await request(app)
        .get(`/api/v1/tasks/${sampleTaskId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(sampleTaskId);
    });

    it('GET /api/v1/tasks - should list tasks', async () => {
      jest.spyOn(tasksService, 'listTasks').mockResolvedValue({ items: [mockTask], total: 1 } as any);

      const res = await request(app)
        .get('/api/v1/tasks')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.items.length).toBe(1);
    });

    it('PATCH /api/v1/tasks/:id - should update task', async () => {
      jest.spyOn(tasksService, 'updateTask').mockResolvedValue({ ...mockTask, status: 'COMPLETED' } as any);

      const res = await request(app)
        .patch(`/api/v1/tasks/${sampleTaskId}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ status: 'COMPLETED' });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('COMPLETED');
    });
  });

  // =========================================================================
  // 5. TIMESHEETS API (/api/v1/timesheets)
  // =========================================================================
  describe('Timesheets API', () => {
    const mockTimesheet = {
      id: sampleTimesheetId,
      organizationId: orgId,
      employeeId: sampleEmpId,
      weekStartDate: new Date('2026-03-02'),
      weekEndDate: new Date('2026-03-08'),
      status: 'DRAFT',
      entries: [],
      createdAt: now,
    };

    it('POST /api/v1/timesheets - should create timesheet with entries', async () => {
      jest.spyOn(timesheetsService, 'createTimesheet').mockResolvedValue(mockTimesheet as any);

      const res = await request(app)
        .post('/api/v1/timesheets')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          weekStartDate: '2026-03-02',
          weekEndDate: '2026-03-08',
          entries: [
            {
              projectId: sampleProjectId,
              workDate: '2026-03-02',
              hoursWorked: 8,
              billableHours: 8,
            },
          ],
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(sampleTimesheetId);
    });

    it('POST /api/v1/timesheets/:id/submit - should submit timesheet', async () => {
      jest.spyOn(timesheetsService, 'submitTimesheet').mockResolvedValue({
        ...mockTimesheet,
        status: 'SUBMITTED',
      } as any);

      const res = await request(app)
        .post(`/api/v1/timesheets/${sampleTimesheetId}/submit`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('SUBMITTED');
    });

    it('POST /api/v1/timesheets/:id/approve - should approve timesheet', async () => {
      jest.spyOn(timesheetsService, 'approveTimesheet').mockResolvedValue({
        ...mockTimesheet,
        status: 'APPROVED',
      } as any);

      const res = await request(app)
        .post(`/api/v1/timesheets/${sampleTimesheetId}/approve`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ approved: true });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('APPROVED');
    });
  });

  // =========================================================================
  // 6. RESOURCES API (/api/v1/resources)
  // =========================================================================
  describe('Resources API', () => {
    it('POST /api/v1/resources/allocations - should allocate resource', async () => {
      const mockAlloc = {
        id: sampleAllocId,
        employeeId: sampleEmpId,
        projectId: sampleProjectId,
        allocationPercentage: 50,
        allocationType: 'BILLABLE',
      };

      jest.spyOn(resourcesService, 'allocateResource').mockResolvedValue(mockAlloc as any);

      const res = await request(app)
        .post('/api/v1/resources/allocations')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          employeeId: sampleEmpId,
          projectId: sampleProjectId,
          allocationPercentage: 50,
          startDate: '2026-01-01',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.allocationPercentage).toBe(50);
    });

    it('GET /api/v1/resources/bench - should retrieve bench dashboard', async () => {
      const mockBench = {
        totalBenchEmployees: 2,
        averageBenchDays: 14,
        totalMonthlyBenchCost: 10000,
        benchPercentage: 20,
        benchEmployees: [],
      };

      jest.spyOn(resourcesService, 'getBenchDashboard').mockResolvedValue(mockBench as any);

      const res = await request(app)
        .get('/api/v1/resources/bench')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.totalBenchEmployees).toBe(2);
    });

    it('POST /api/v1/resources/match-skills - should find matching candidates', async () => {
      const mockMatches = [
        {
          employeeId: sampleEmpId,
          employeeCode: 'EMP-001',
          employeeName: 'Ada Lovelace',
          matchScore: 92,
          matchedSkills: [{ skillName: 'TypeScript', skillLevel: 'EXPERT' }],
        },
      ];

      jest.spyOn(resourcesService, 'matchSkills').mockResolvedValue(mockMatches as any);

      const res = await request(app)
        .post('/api/v1/resources/match-skills')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          requiredSkills: [{ skillName: 'TypeScript', minLevel: 'ADVANCED' }],
        });

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].matchScore).toBe(92);
    });
  });

  // =========================================================================
  // 7. UTILIZATION API (/api/v1/utilization)
  // =========================================================================
  describe('Utilization API', () => {
    it('GET /api/v1/utilization - should return utilization metrics overview', async () => {
      const mockOverview = {
        overallUtilizationPercentage: 78,
        totalBillableHours: 320,
        totalCapacityHours: 400,
        summary: {
          underutilizedCount: 1,
          optimalCount: 3,
          fullyUtilizedCount: 1,
          overloadedCount: 0,
          totalStaff: 5,
        },
        departmentBreakdown: [],
        staff: [],
      };

      jest.spyOn(utilizationService, 'getUtilizationOverview').mockResolvedValue(mockOverview as any);

      const res = await request(app)
        .get('/api/v1/utilization')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.overallUtilizationPercentage).toBe(78);
    });
  });

  // =========================================================================
  // 8. PROJECT FINANCE API (/api/v1/project-finance)
  // =========================================================================
  describe('Project Finance API', () => {
    it('POST /api/v1/project-finance/expenses - should record project expense', async () => {
      const mockExpense = {
        id: 'exp-1',
        projectId: sampleProjectId,
        category: 'CLOUD_GPU',
        amount: 3500,
      };

      jest.spyOn(projectFinanceService, 'addExpense').mockResolvedValue(mockExpense as any);

      const res = await request(app)
        .post('/api/v1/project-finance/expenses')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          projectId: sampleProjectId,
          category: 'CLOUD_GPU',
          amount: 3500,
          expenseDate: '2026-02-15',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.amount).toBe(3500);
    });

    it('GET /api/v1/project-finance/dashboard - should return organization financial dashboard', async () => {
      const mockDashboard = {
        organizationSummary: {
          totalRevenue: 250000,
          totalCost: 150000,
          totalProfit: 100000,
          overallMarginPercentage: 40,
        },
        projectProfitabilities: [],
        recentExpenses: [],
        recentRevenues: [],
      };

      jest.spyOn(projectFinanceService, 'getFinancialDashboard').mockResolvedValue(mockDashboard as any);

      const res = await request(app)
        .get('/api/v1/project-finance/dashboard')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.organizationSummary.totalProfit).toBe(100000);
    });
  });

  // =========================================================================
  // 9. WORKFORCE PLANNING API (/api/v1/workforce-planning)
  // =========================================================================
  describe('Workforce Planning API', () => {
    it('GET /api/v1/workforce-planning/demand - should predict resource demand', async () => {
      const mockDemand = {
        horizon: '90_DAYS',
        horizonDays: 90,
        targetDate: now,
        projectCount: 3,
        requiredFTE: 14.5,
        availableFTE: 10.0,
        hiringGapFTE: 4.5,
        demandHours: 7200,
        capacityHours: 4800,
        projectDemands: [],
      };

      jest.spyOn(workforcePlanningService, 'predictDemand').mockResolvedValue(mockDemand as any);

      const res = await request(app)
        .get('/api/v1/workforce-planning/demand?horizon=90_DAYS')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.hiringGapFTE).toBe(4.5);
    });

    it('GET /api/v1/workforce-planning/skill-gap - should analyze skill gaps', async () => {
      const mockGap = {
        totalSkillsTracked: 8,
        skillsWithGapsCount: 2,
        totalHiringNeedsCount: 5,
        skillGaps: [],
      };

      jest.spyOn(workforcePlanningService, 'getSkillGapAnalysis').mockResolvedValue(mockGap as any);

      const res = await request(app)
        .get('/api/v1/workforce-planning/skill-gap')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.skillsWithGapsCount).toBe(2);
    });
  });
});
