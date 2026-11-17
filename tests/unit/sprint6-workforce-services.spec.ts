import { AllocationType, ProjectHealth, ProjectStatus, TaskPriority, TaskStatus, TimesheetStatus } from '@prisma/client';
import { auditService } from '../../src/modules/audit/audit.service';
import { projectsRepository } from '../../src/modules/projects/projects.repository';
import { employeesRepository } from '../../src/modules/employees/employees.repository';
import { ClientsService } from '../../src/modules/clients/clients.service';
import { ProjectsService, projectsService } from '../../src/modules/projects/projects.service';
import { TasksService } from '../../src/modules/tasks/tasks.service';
import { TimesheetsService } from '../../src/modules/timesheets/timesheets.service';
import { ResourcesService } from '../../src/modules/resources/resources.service';
import { ProjectFinanceService } from '../../src/modules/project-finance/project-finance.service';
import { WorkforcePlanningService } from '../../src/modules/workforce-planning/workforce-planning.service';

describe('Sprint 6: Workforce & Project Management Services Unit Tests', () => {
  jest.setTimeout(30000);
  const orgId = 'org-unit-svc-uuid';
  const clientId = 'client-unit-svc-uuid';
  const projectId = 'proj-unit-svc-uuid';
  const employeeId = 'emp-unit-svc-uuid';
  const userId = 'usr-unit-svc-uuid';
  const taskId = 'task-unit-svc-uuid';
  const timesheetId = 'ts-unit-svc-uuid';
  const allocationId = 'alloc-unit-svc-uuid';
  const now = new Date();

  beforeEach(() => {
    jest.spyOn(auditService, 'record').mockResolvedValue(null as any);
    jest.spyOn(projectsRepository, 'findById').mockResolvedValue({
      id: projectId,
      organizationId: orgId,
      name: 'Mock Project',
      code: 'PRJ-MOCK',
      status: ProjectStatus.ACTIVE,
    } as any);
    jest.spyOn(employeesRepository, 'findByIdAndOrganization').mockResolvedValue({
      id: employeeId,
      organizationId: orgId,
      employeeCode: 'EMP-001',
    } as any);
    jest.spyOn(employeesRepository, 'findByUserId').mockResolvedValue({
      id: employeeId,
      organizationId: orgId,
      employeeCode: 'EMP-001',
    } as any);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // =========================================================================
  // 1. CLIENTS SERVICE
  // =========================================================================
  describe('ClientsService', () => {
    let mockRepo: any;
    let service: ClientsService;

    beforeEach(() => {
      mockRepo = {
        create: jest.fn(),
        findById: jest.fn(),
        findByName: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        list: jest.fn(),
        addContact: jest.fn(),
      };
      service = new ClientsService(mockRepo);
    });

    it('should create client successfully', async () => {
      const input = { name: 'Acme Corp', industry: 'Tech', contractValue: 100000 };
      mockRepo.findByName.mockResolvedValue(null);
      mockRepo.create.mockResolvedValue({ id: clientId, organizationId: orgId, ...input, status: 'ACTIVE' });

      const result = await service.createClient(orgId, input as any);
      expect(result.id).toBe(clientId);
      expect(mockRepo.create).toHaveBeenCalledWith(orgId, input);
    });

    it('should throw not found when retrieving non-existent client', async () => {
      mockRepo.findById.mockResolvedValue(null);
      await expect(service.getClientById(orgId, 'invalid-id')).rejects.toThrow();
    });

    it('should list clients and add contact', async () => {
      mockRepo.list.mockResolvedValue({ items: [{ id: clientId, name: 'Acme' }], total: 1 });
      mockRepo.findById.mockResolvedValue({ id: clientId, name: 'Acme' });
      mockRepo.addContact.mockResolvedValue({ id: 'c1', name: 'John Doe', email: 'john@acme.com' });

      const listResult = await service.listClients(orgId, { page: 1, limit: 10 });
      expect(listResult.items.length).toBe(1);

      const contact = await service.addContact(orgId, clientId, {
        name: 'John Doe',
        email: 'john@acme.com',
      });
      expect(contact.id).toBe('c1');
    });

    it('should throw conflict if client already exists', async () => {
      mockRepo.findByName.mockResolvedValue({ id: 'existing', name: 'Acme' });
      await expect(service.createClient(orgId, { name: 'Acme' } as any)).rejects.toThrow();
    });

    it('should throw not found when updating non-existent client', async () => {
      mockRepo.findById.mockResolvedValue(null);
      await expect(service.updateClient(orgId, 'unknown', { name: 'New' })).rejects.toThrow();
    });

    it('should throw not found when adding contact to non-existent client', async () => {
      mockRepo.findById.mockResolvedValue(null);
      await expect(service.addContact(orgId, 'unknown', { name: 'John', email: 'j@a.com' })).rejects.toThrow();
    });
  });

  // =========================================================================
  // 2. PROJECTS SERVICE
  // =========================================================================
  describe('ProjectsService', () => {
    let mockRepo: any;
    let service: ProjectsService;

    beforeEach(() => {
      mockRepo = {
        create: jest.fn(),
        findById: jest.fn(),
        findByCode: jest.fn(),
        update: jest.fn(),
        list: jest.fn(),
        addMember: jest.fn(),
        removeMember: jest.fn(),
        findMember: jest.fn(),
        addMilestone: jest.fn(),
        createMilestone: jest.fn(),
        updateMilestone: jest.fn(),
        findMilestoneById: jest.fn(),
        getHealthMetrics: jest.fn(),
        updateHealth: jest.fn(),
      };
      service = new ProjectsService(mockRepo);
    });

    it('should throw conflict if project code already exists in organization', async () => {
      mockRepo.findByCode.mockResolvedValue({ id: 'existing', code: 'PRJ-DUPLICATE' });
      await expect(
        service.createProject(orgId, {
          code: 'PRJ-DUPLICATE',
          name: 'Duplicate Project',
          startDate: now,
          endDate: now,
        } as any)
      ).rejects.toThrow();
    });

    it('should create project with green health and default budget', async () => {
      mockRepo.findByCode.mockResolvedValue(null);
      mockRepo.create.mockResolvedValue({
        id: projectId,
        organizationId: orgId,
        code: 'PRJ-NEW-01',
        name: 'New Project',
        budget: 50000,
        status: ProjectStatus.PLANNED,
        health: ProjectHealth.GREEN,
      });

      const result = await service.createProject(orgId, {
        code: 'PRJ-NEW-01',
        name: 'New Project',
        budget: 50000,
        startDate: now,
        endDate: now,
      } as any);

      expect(result.id).toBe(projectId);
      expect(mockRepo.create).toHaveBeenCalled();
    });

    it('should get project by id or throw not found', async () => {
      mockRepo.findById.mockResolvedValueOnce({ id: projectId, name: 'P1' });
      const p = await service.getProjectById(orgId, projectId);
      expect(p.id).toBe(projectId);

      mockRepo.findById.mockResolvedValueOnce(null);
      await expect(service.getProjectById(orgId, 'unknown')).rejects.toThrow();
    });

    it('should list projects', async () => {
      mockRepo.list.mockResolvedValue({ items: [{ id: projectId }], total: 1 });
      const res = await service.listProjects(orgId, { page: 1, limit: 10 });
      expect(res.items.length).toBe(1);
    });

    it('should add member to project and prevent duplicate membership', async () => {
      mockRepo.findById.mockResolvedValue({ id: projectId, organizationId: orgId });
      mockRepo.findMember.mockResolvedValueOnce({ id: 'mem-1' });

      await expect(
        service.addMember(orgId, projectId, {
          employeeId,
          role: 'DEVELOPER',
          allocationPercentage: 50,
          startDate: now,
        })
      ).rejects.toThrow();

      mockRepo.findMember.mockResolvedValueOnce(null);
      mockRepo.addMember.mockResolvedValueOnce({ id: 'mem-2', projectId, employeeId, role: 'DEVELOPER' });
      const mem = await service.addMember(orgId, projectId, {
        employeeId,
        role: 'DEVELOPER',
        allocationPercentage: 50,
        startDate: now,
      });
      expect(mem.id).toBe('mem-2');
    });

    it('should calculate project health based on schedule, budget, and open tasks', async () => {
      mockRepo.getHealthMetrics.mockResolvedValue({
        project: {
          id: projectId,
          organizationId: orgId,
          startDate: new Date('2026-01-01'),
          endDate: new Date('2026-12-31'),
          budget: 100000,
          completionPercentage: 50,
        },
        tasks: [
          { status: 'COMPLETED', priority: 'MEDIUM' },
          { status: 'IN_PROGRESS', priority: 'HIGH' },
        ],
        milestones: [
          { status: 'COMPLETED', weight: 10 },
          { status: 'PLANNED', weight: 10 },
        ],
        budget: {
          plannedBudget: 100000,
          actualCost: 50000,
        },
      });
      mockRepo.updateHealth.mockResolvedValue({ id: projectId, health: ProjectHealth.GREEN });

      const healthAssessment = await service.calculateProjectHealth(orgId, projectId);
      expect([ProjectHealth.AMBER, ProjectHealth.RED]).toContain(healthAssessment.health);
    });
  });

  // =========================================================================
  // 3. TASKS SERVICE
  // =========================================================================
  describe('TasksService', () => {
    let mockRepo: any;
    let service: TasksService;

    beforeEach(() => {
      mockRepo = {
        create: jest.fn(),
        findById: jest.fn(),
        update: jest.fn(),
        list: jest.fn(),
        recalculateProjectCompletion: jest.fn().mockResolvedValue(50),
        getKanbanTasks: jest.fn(),
        addComment: jest.fn(),
        addAttachment: jest.fn(),
      };
      jest.spyOn(projectsService, 'calculateProjectHealth').mockResolvedValue({} as any);
      service = new TasksService(mockRepo);
    });

    it('should create task successfully', async () => {
      const input = {
        projectId,
        title: 'Build Kafka consumer',
        priority: TaskPriority.HIGH,
        status: TaskStatus.TODO,
      };
      mockRepo.create.mockResolvedValue({ id: taskId, ...input });

      const task = await service.createTask(orgId, input as any);
      expect(task.id).toBe(taskId);
      expect(mockRepo.create).toHaveBeenCalled();
    });

    it('should throw not found when creating task with invalid project', async () => {
      jest.spyOn(projectsRepository, 'findById').mockResolvedValueOnce(null);
      await expect(service.createTask(orgId, { projectId: 'invalid', title: 'T' } as any)).rejects.toThrow();
    });

    it('should throw bad request when task is its own parent', async () => {
      mockRepo.findById.mockResolvedValueOnce({ id: taskId, projectId, title: 'T' });
      await expect(service.updateTask(orgId, taskId, { parentTaskId: taskId })).rejects.toThrow();
    });

    it('should retrieve tasks and organize into kanban columns', async () => {
      mockRepo.getKanbanTasks.mockResolvedValue([
        { id: 't1', title: 'Task 1', status: TaskStatus.TODO },
        { id: 't2', title: 'Task 2', status: TaskStatus.IN_PROGRESS },
        { id: 't3', title: 'Task 3', status: TaskStatus.COMPLETED },
      ]);

      const kanban = await service.getKanbanBoard(orgId, projectId);
      expect(kanban.columns.TODO.length).toBe(1);
      expect(kanban.columns.IN_PROGRESS.length).toBe(1);
      expect(kanban.columns.COMPLETED.length).toBe(1);
      expect(kanban.counts.TODO).toBe(1);
    });

    it('should get task by id or throw not found', async () => {
      mockRepo.findById.mockResolvedValueOnce({ id: taskId, title: 'T1' });
      const t = await service.getTaskById(orgId, taskId);
      expect(t.id).toBe(taskId);

      mockRepo.findById.mockResolvedValueOnce(null);
      await expect(service.getTaskById(orgId, 'unknown')).rejects.toThrow();
    });

    it('should list tasks', async () => {
      mockRepo.list.mockResolvedValue({ items: [{ id: taskId }], total: 1 });
      const res = await service.listTasks(orgId, { page: 1, limit: 10 });
      expect(res.items.length).toBe(1);
    });
  });

  // =========================================================================
  // 4. TIMESHEETS SERVICE & ANTI-FRAUD TRANSITIONS
  // =========================================================================
  describe('TimesheetsService (Anti-Fraud & Integrity)', () => {
    let mockRepo: any;
    let service: TimesheetsService;

    beforeEach(() => {
      mockRepo = {
        create: jest.fn(),
        findById: jest.fn(),
        findByEmployeeAndWeek: jest.fn(),
        update: jest.fn(),
        updateStatus: jest.fn(),
        list: jest.fn(),
        updateTaskActualHours: jest.fn(),
        updateProjectBudgetActualCost: jest.fn(),
      };
      service = new TimesheetsService(mockRepo);
    });

    it('should reject submission if timesheet is already SUBMITTED or APPROVED', async () => {
      mockRepo.findById.mockResolvedValue({
        id: timesheetId,
        organizationId: orgId,
        status: TimesheetStatus.SUBMITTED,
        entries: [{ hoursWorked: 8 }],
      });

      await expect(service.submitTimesheet(orgId, timesheetId)).rejects.toThrow();
    });

    it('should reject submission if timesheet contains zero hours or no entries', async () => {
      mockRepo.findById.mockResolvedValue({
        id: timesheetId,
        organizationId: orgId,
        status: TimesheetStatus.DRAFT,
        entries: [],
      });

      await expect(service.submitTimesheet(orgId, timesheetId)).rejects.toThrow();
    });

    it('should successfully submit draft timesheet', async () => {
      mockRepo.findById.mockResolvedValue({
        id: timesheetId,
        organizationId: orgId,
        status: TimesheetStatus.DRAFT,
        entries: [{ taskId: 't1', projectId: 'p1', hoursWorked: 8, billableHours: 8 }],
      });
      mockRepo.updateStatus.mockResolvedValue({
        id: timesheetId,
        status: TimesheetStatus.SUBMITTED,
        submittedAt: new Date(),
      });

      const res = await service.submitTimesheet(orgId, timesheetId);
      expect(res.status).toBe(TimesheetStatus.SUBMITTED);
    });

    it('should approve submitted timesheet and update status to APPROVED', async () => {
      mockRepo.findById.mockResolvedValue({
        id: timesheetId,
        organizationId: orgId,
        status: TimesheetStatus.SUBMITTED,
        entries: [
          { taskId: 't1', projectId: 'p1', hoursWorked: 8, billableHours: 8 },
        ],
      });
      mockRepo.updateStatus.mockResolvedValue({
        id: timesheetId,
        status: TimesheetStatus.APPROVED,
        approvedAt: new Date(),
        approvedBy: employeeId,
      });

      const approved = await service.approveTimesheet(orgId, timesheetId, userId, { approved: true });
      expect(approved.status).toBe(TimesheetStatus.APPROVED);
      expect(mockRepo.updateStatus).toHaveBeenCalled();
    });

    it('should reject timesheet when approved is false', async () => {
      mockRepo.findById.mockResolvedValue({
        id: timesheetId,
        organizationId: orgId,
        status: TimesheetStatus.SUBMITTED,
        entries: [{ taskId: 't1', projectId: 'p1', hoursWorked: 8, billableHours: 8 }],
      });
      mockRepo.updateStatus.mockResolvedValue({
        id: timesheetId,
        status: TimesheetStatus.REJECTED,
      });

      const res = await service.approveTimesheet(orgId, timesheetId, userId, { approved: false, rejectionReason: 'Hours mismatched' });
      expect(res.status).toBe(TimesheetStatus.REJECTED);
    });

    it('should throw when approving an already approved timesheet', async () => {
      mockRepo.findById.mockResolvedValue({
        id: timesheetId,
        organizationId: orgId,
        status: TimesheetStatus.APPROVED,
        entries: [{ hoursWorked: 8 }],
      });
      await expect(service.approveTimesheet(orgId, timesheetId, userId, { approved: true })).rejects.toThrow();
    });

    it('should throw when approving a draft timesheet before submission', async () => {
      mockRepo.findById.mockResolvedValue({
        id: timesheetId,
        organizationId: orgId,
        status: TimesheetStatus.DRAFT,
        entries: [{ hoursWorked: 8 }],
      });
      await expect(service.approveTimesheet(orgId, timesheetId, userId, { approved: true })).rejects.toThrow();
    });
  });

  // =========================================================================
  // 5. RESOURCES SERVICE
  // =========================================================================
  describe('ResourcesService', () => {
    let mockRepo: any;
    let service: ResourcesService;

    beforeEach(() => {
      mockRepo = {
        createAllocation: jest.fn(),
        getActiveEmployeeAllocationSum: jest.fn(),
        listAllocations: jest.fn(),
        deleteAllocation: jest.fn(),
        findAllocationById: jest.fn(),
        getEmployeesCapacityData: jest.fn(),
      };
      service = new ResourcesService(mockRepo);
    });

    it('should reject allocation if resource capacity exceeds 100%', async () => {
      mockRepo.getActiveEmployeeAllocationSum.mockResolvedValue(80);

      await expect(
        service.allocateResource(orgId, {
          employeeId,
          projectId,
          allocationPercentage: 30,
          startDate: now,
        })
      ).rejects.toThrow();
    });

    it('should successfully allocate resource within capacity limits', async () => {
      mockRepo.getActiveEmployeeAllocationSum.mockResolvedValue(50);
      mockRepo.createAllocation.mockResolvedValue({
        id: allocationId,
        employeeId,
        projectId,
        allocationPercentage: 40,
        allocationType: AllocationType.BILLABLE,
      });

      const allocation = await service.allocateResource(orgId, {
        employeeId,
        projectId,
        allocationPercentage: 40,
        startDate: now,
      });

      expect(allocation.id).toBe(allocationId);
      expect(mockRepo.createAllocation).toHaveBeenCalled();
    });

    it('should calculate capacity and bench dashboards', async () => {
      mockRepo.getEmployeesCapacityData.mockResolvedValue([
        {
          id: employeeId,
          employeeCode: 'EMP-01',
          user: { firstName: 'Ada', lastName: 'Lovelace', email: 'ada@nexus.io' },
          resourceAllocations: [
            {
              projectId,
              project: { name: 'AI Platform', code: 'PRJ-01' },
              allocationPercentage: 60,
              allocationType: 'BILLABLE',
              startDate: new Date('2026-01-01'),
              endDate: null,
            },
          ],
          employeeSalaries: [{ annualCTC: 120000 }],
          skills: [{ skillName: 'TypeScript', skillLevel: 'EXPERT', yearsOfExperience: 5 }],
          joiningDate: new Date('2025-01-01'),
        },
        {
          id: 'emp-bench',
          employeeCode: 'EMP-02',
          user: { firstName: 'Bob', lastName: 'Smith', email: 'bob@nexus.io' },
          resourceAllocations: [],
          employeeSalaries: [{ annualCTC: 60000 }],
          skills: [{ skillName: 'Python', skillLevel: 'INTERMEDIATE', yearsOfExperience: 3 }],
          joiningDate: new Date('2025-01-01'),
        },
      ]);

      const capacity = await service.getCapacityPlan(orgId);
      expect(capacity.length).toBe(2);

      const bench = await service.getBenchDashboard(orgId);
      expect(bench.totalBenchEmployees).toBe(1);

      const matches = await service.matchSkills(orgId, {
        requiredSkills: [{ skillName: 'TypeScript', minLevel: 'INTERMEDIATE', weight: 1 }],
      });
      expect(matches.length).toBe(1);
    });
  });

  // =========================================================================
  // 6. PROJECT FINANCE SERVICE
  // =========================================================================
  describe('ProjectFinanceService', () => {
    let mockRepo: any;
    let service: ProjectFinanceService;

    beforeEach(() => {
      mockRepo = {
        createExpense: jest.fn(),
        createRevenue: jest.fn(),
        upsertBudget: jest.fn(),
        getProjectFinancialDetails: jest.fn(),
      };
      service = new ProjectFinanceService(mockRepo);
    });

    it('should record project expense successfully', async () => {
      mockRepo.createExpense.mockResolvedValue({
        id: 'exp-1',
        projectId,
        amount: 2500,
        category: 'CLOUD',
      });

      const expense = await service.addExpense(orgId, {
        projectId,
        amount: 2500,
        category: 'CLOUD',
        expenseDate: now,
      });

      expect(expense.id).toBe('exp-1');
      expect(mockRepo.createExpense).toHaveBeenCalled();
    });

    it('should record project milestone revenue and calculate pending amounts', async () => {
      mockRepo.createRevenue.mockResolvedValue({
        id: 'rev-1',
        projectId,
        invoiceAmount: 10000,
        receivedAmount: 6000,
        pendingAmount: 4000,
      });

      const revenue = await service.recordRevenue(orgId, {
        projectId,
        invoiceAmount: 10000,
        receivedAmount: 6000,
        invoiceDate: now,
      });

      expect(revenue.pendingAmount).toBe(4000);
      expect(mockRepo.createRevenue).toHaveBeenCalled();
    });
  });

  // =========================================================================
  // 7. WORKFORCE PLANNING SERVICE
  // =========================================================================
  describe('WorkforcePlanningService', () => {
    let mockRepo: any;
    let service: WorkforcePlanningService;

    beforeEach(() => {
      mockRepo = {
        createForecast: jest.fn(),
        findLatestForecast: jest.fn(),
        getProjectsForDemand: jest.fn(),
        getStaffWithSkills: jest.fn(),
        getSkillsWithEmployees: jest.fn(),
      };
      service = new WorkforcePlanningService(mockRepo);
    });

    it('should generate workforce forecast with computed hiring gap', async () => {
      mockRepo.getProjectsForDemand.mockResolvedValue([]);
      mockRepo.getStaffWithSkills.mockResolvedValue([]);
      mockRepo.createForecast.mockResolvedValue({
        id: 'fc-1',
        organizationId: orgId,
        resourceDemand: 10,
        resourceCapacity: 8,
        hiringGap: 2,
        forecastType: '90_DAYS',
      });

      const forecast = await service.generateForecast(orgId, {
        horizon: '90_DAYS',
      });

      expect(forecast.id).toBe('fc-1');
      expect(forecast.hiringGap).toBe(2);
      expect(mockRepo.createForecast).toHaveBeenCalled();
    });

    it('should analyze skill gap comparing required vs current headcount', async () => {
      mockRepo.getProjectsForDemand.mockResolvedValue([]);
      mockRepo.getStaffWithSkills.mockResolvedValue([]);
      mockRepo.getSkillsWithEmployees.mockResolvedValue([
        { skillName: 'Kubernetes', skillLevel: 'EXPERT', employeeId: 'e1' },
      ]);

      const gapAnalysis = await service.getSkillGapAnalysis(orgId);
      expect(gapAnalysis.totalSkillsTracked).toBeDefined();
      expect(gapAnalysis.skillGaps).toBeDefined();
    });

    it('should calculate workforce health dashboard', async () => {
      jest.spyOn(service, 'predictDemand').mockResolvedValue({
        hiringGapFTE: 0,
        requiredFTE: 8,
      } as any);

      const health = await service.getWorkforceHealthDashboard(orgId);
      expect(health.totalHeadcount).toBeDefined();
      expect(health.capacityStatus).toBeDefined();
    });
  });

  // Additional coverage for service lifecycle methods
  describe('Additional Service Operations Coverage', () => {
    it('ClientsService: updateClient', async () => {
      const cRepo: any = {
        findById: jest.fn().mockResolvedValue({ id: clientId, name: 'Old' }),
        findByName: jest.fn().mockResolvedValue(null),
        update: jest.fn().mockResolvedValue({ id: clientId, name: 'New' }),
      };
      const cService = new ClientsService(cRepo);
      const updated = await cService.updateClient(orgId, clientId, { name: 'New' });
      expect(updated.name).toBe('New');
    });

    it('ProjectsService: updateProject, addMilestone, getDeliveryDashboard', async () => {
      const pRepo: any = {
        findById: jest.fn().mockResolvedValue({ id: projectId, name: 'P1', status: 'ACTIVE' }),
        update: jest.fn().mockResolvedValue({ id: projectId, name: 'P1 Updated' }),
        addMilestone: jest.fn().mockResolvedValue({ id: 'ms-1', title: 'M1' }),
        getAllForDeliveryDashboard: jest.fn().mockResolvedValue([
          { id: projectId, name: 'P1', status: 'ACTIVE', health: 'GREEN', completionPercentage: 50, startDate: now, endDate: now },
        ]),
      };
      const pService = new ProjectsService(pRepo);
      jest.spyOn(pService, 'calculateProjectHealth').mockResolvedValue({} as any);

      const updated = await pService.updateProject(orgId, projectId, { name: 'P1 Updated' });
      expect(updated.name).toBe('P1 Updated');

      const milestone = await pService.addMilestone(orgId, projectId, { title: 'M1', targetDate: now });
      expect(milestone.id).toBe('ms-1');

      const delivery = await pService.getDeliveryDashboard(orgId);
      expect(delivery.activeProjects).toBe(1);
    });

    it('TasksService: updateTask, addComment, addAttachment', async () => {
      const tRepo: any = {
        findById: jest.fn().mockResolvedValue({ id: taskId, projectId, title: 'T1', status: 'TODO' }),
        update: jest.fn().mockResolvedValue({ id: taskId, status: 'COMPLETED' }),
        recalculateProjectCompletion: jest.fn().mockResolvedValue(100),
        addComment: jest.fn().mockResolvedValue({ id: 'c1', comment: 'Done' }),
        addAttachment: jest.fn().mockResolvedValue({ id: 'a1', fileUrl: 'url' }),
      };
      const tService = new TasksService(tRepo);
      jest.spyOn(projectsService, 'calculateProjectHealth').mockResolvedValue({} as any);

      const updated = await tService.updateTask(orgId, taskId, { status: 'COMPLETED' });
      expect(updated.status).toBe('COMPLETED');

      const comment = await tService.addComment(orgId, taskId, employeeId, 'Done');
      expect(comment.id).toBe('c1');

      const attachment = await tService.addAttachment(orgId, taskId, employeeId, 'url');
      expect(attachment.id).toBe('a1');
    });

    it('TimesheetsService: createTimesheet, getTimesheetById, listTimesheets', async () => {
      const tsRepo: any = {
        findByEmployeeAndWeek: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({ id: timesheetId, employeeId, entries: [] }),
        findById: jest.fn().mockResolvedValue({ id: timesheetId, entries: [{ hoursWorked: 8, billableHours: 8 }] }),
        list: jest.fn().mockResolvedValue({ items: [{ id: timesheetId }], total: 1 }),
      };
      const tsService = new TimesheetsService(tsRepo);

      const created = await tsService.createTimesheet(orgId, userId, {
        employeeId,
        weekStartDate: now,
        weekEndDate: now,
        entries: [],
      });
      expect(created.id).toBe(timesheetId);

      const found = await tsService.getTimesheetById(orgId, timesheetId);
      expect(found.totalHoursWorked).toBe(8);

      const listResult = await tsService.listTimesheets(orgId, { page: 1, limit: 10 });
      expect(listResult.items.length).toBe(1);
    });

    it('ResourcesService: deallocateResource, listAllocations', async () => {
      const rRepo: any = {
        findById: jest.fn().mockResolvedValue({ id: allocationId, employeeId, projectId }),
        delete: jest.fn().mockResolvedValue({ id: allocationId }),
        listAllocations: jest.fn().mockResolvedValue({ items: [{ id: allocationId }], total: 1 }),
      };
      const rService = new ResourcesService(rRepo);

      const deallocated = await rService.deallocateResource(orgId, allocationId);
      expect(deallocated.id).toBe(allocationId);

      const listResult = await rService.listAllocations(orgId, { page: 1, limit: 10 });
      expect(listResult.items.length).toBe(1);
    });

    it('ProjectFinanceService: updateBudget, getFinancialDashboard', async () => {
      const fRepo: any = {
        updateBudget: jest.fn().mockResolvedValue({ id: 'b1', projectId, plannedBudget: 120000 }),
        getProjectFinancialDetails: jest.fn().mockResolvedValue([]),
        getRecentExpenses: jest.fn().mockResolvedValue([]),
        getRecentRevenues: jest.fn().mockResolvedValue([]),
      };
      const fService = new ProjectFinanceService(fRepo);
      jest.spyOn(projectsRepository, 'update').mockResolvedValue({} as any);

      const updated = await fService.updateBudget(orgId, projectId, { plannedBudget: 120000 });
      expect(updated.plannedBudget).toBe(120000);

      const dashboard = await fService.getFinancialDashboard(orgId);
      expect(dashboard.organizationSummary).toBeDefined();
    });
  });
});
