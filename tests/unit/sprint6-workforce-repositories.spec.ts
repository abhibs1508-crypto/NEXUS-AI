import { prisma } from '../../src/config/database';
import { clientsRepository } from '../../src/modules/clients/clients.repository';
import { projectsRepository } from '../../src/modules/projects/projects.repository';
import { tasksRepository } from '../../src/modules/tasks/tasks.repository';
import { timesheetsRepository } from '../../src/modules/timesheets/timesheets.repository';
import { resourcesRepository } from '../../src/modules/resources/resources.repository';
import { projectFinanceRepository } from '../../src/modules/project-finance/project-finance.repository';
import { workforcePlanningRepository } from '../../src/modules/workforce-planning/workforce-planning.repository';

describe('Sprint 6: Workforce & Project Management Repositories Unit Tests', () => {
  const orgId = '11111111-1111-4111-8111-111111111111';
  const clientId = '22222222-2222-4222-8222-222222222222';
  const projectId = '33333333-3333-4333-8333-333333333333';
  const taskId = '44444444-4444-4444-8444-444444444444';
  const timesheetId = '55555555-5555-4555-8555-555555555555';
  const allocationId = '66666666-6666-4666-8666-666666666666';
  const employeeId = '77777777-7777-4777-8777-777777777777';
  const now = new Date();

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // =========================================================================
  // 1. CLIENTS REPOSITORY
  // =========================================================================
  describe('ClientsRepository', () => {
    it('create, findById, findByName, update, list, addContact', async () => {
      jest.spyOn(prisma.client, 'create').mockResolvedValue({ id: clientId, name: 'Acme' } as any);
      jest.spyOn(prisma.client, 'findFirst').mockResolvedValue({ id: clientId, name: 'Acme' } as any);
      jest.spyOn(prisma.client, 'update').mockResolvedValue({ id: clientId, name: 'Acme Updated' } as any);
      jest.spyOn(prisma.client, 'findMany').mockResolvedValue([{ id: clientId, name: 'Acme' }] as any);
      jest.spyOn(prisma.client, 'count').mockResolvedValue(1);
      jest.spyOn(prisma.clientContact, 'create').mockResolvedValue({ id: 'c1', name: 'John' } as any);

      const created = await clientsRepository.create(orgId, { name: 'Acme' });
      expect(created.id).toBe(clientId);

      const found = await clientsRepository.findById(orgId, clientId);
      expect(found?.id).toBe(clientId);

      const foundByName = await clientsRepository.findByName(orgId, 'Acme');
      expect(foundByName?.id).toBe(clientId);

      const updated = await clientsRepository.update(orgId, clientId, { name: 'Acme Updated' });
      expect(updated.name).toBe('Acme Updated');

      const listed = await clientsRepository.list(orgId, { page: 1, limit: 10 });
      expect(listed.items.length).toBe(1);

      const contact = await clientsRepository.addContact(clientId, { name: 'John', email: 'john@acme.com' });
      expect(contact.id).toBe('c1');
    });
  });

  // =========================================================================
  // 2. PROJECTS REPOSITORY
  // =========================================================================
  describe('ProjectsRepository', () => {
    it('create, findById, findByCode, update, list, addMember, addMilestone, getHealthMetrics', async () => {
      const mockProject = {
        id: projectId,
        organizationId: orgId,
        code: 'PRJ-01',
        name: 'AI Platform',
        budget: 100000,
        status: 'ACTIVE',
        health: 'GREEN',
        startDate: now,
        endDate: now,
      };

      (prisma.$transaction as jest.Mock) = jest.fn().mockImplementation(async (cb: any) => {
        return cb({
          project: {
            create: jest.fn().mockResolvedValue(mockProject),
          },
          projectBudget: {
            create: jest.fn().mockResolvedValue({ id: 'b1', projectId, plannedBudget: 100000 }),
          },
        });
      });

      jest.spyOn(prisma.project, 'findFirst').mockResolvedValue(mockProject as any);
      jest.spyOn(prisma.project, 'findUnique').mockResolvedValue(mockProject as any);
      jest.spyOn(prisma.project, 'update').mockResolvedValue({ ...mockProject, name: 'Updated' } as any);
      jest.spyOn(prisma.project, 'findMany').mockResolvedValue([mockProject] as any);
      jest.spyOn(prisma.project, 'count').mockResolvedValue(1);
      jest.spyOn(prisma.projectMember, 'create').mockResolvedValue({ id: 'm1', projectId, employeeId } as any);
      jest.spyOn(prisma.projectMember, 'findUnique').mockResolvedValue({ id: 'm1' } as any);
      jest.spyOn(prisma.projectMilestone, 'create').mockResolvedValue({ id: 'ms1', projectId } as any);
      jest.spyOn(prisma.task, 'findMany').mockResolvedValue([] as any);
      jest.spyOn(prisma.projectMilestone, 'findMany').mockResolvedValue([] as any);
      jest.spyOn(prisma.projectBudget, 'findUnique').mockResolvedValue({ plannedBudget: 100000, actualCost: 20000 } as any);

      const created = await projectsRepository.create(orgId, {
        code: 'PRJ-01',
        name: 'AI Platform',
        budget: 100000,
        startDate: now,
        endDate: now,
      });
      expect(created.id).toBe(projectId);

      const found = await projectsRepository.findById(orgId, projectId);
      expect(found?.id).toBe(projectId);

      const foundCode = await projectsRepository.findByCode(orgId, 'PRJ-01');
      expect(foundCode?.code).toBe('PRJ-01');

      const updated = await projectsRepository.update(orgId, projectId, { name: 'Updated' });
      expect(updated.name).toBe('Updated');

      const listed = await projectsRepository.list(orgId, { page: 1, limit: 10 });
      expect(listed.items.length).toBe(1);

      const member = await projectsRepository.addMember(projectId, {
        employeeId,
        role: 'LEAD',
        allocationPercentage: 50,
        startDate: now,
      });
      expect(member.id).toBe('m1');

      const existingMember = await projectsRepository.findMember(projectId, employeeId);
      expect(existingMember?.id).toBe('m1');

      const milestone = await projectsRepository.addMilestone(projectId, {
        title: 'M1',
        targetDate: now,
      });
      expect(milestone.id).toBe('ms1');

      const healthMetrics = await projectsRepository.getHealthMetrics(projectId);
      expect(healthMetrics.project?.id).toBe(projectId);
    });
  });

  // =========================================================================
  // 3. TASKS REPOSITORY
  // =========================================================================
  describe('TasksRepository', () => {
    it('create, findById, update, list, addComment, addAttachment, recalculateProjectCompletion', async () => {
      const mockTask = {
        id: taskId,
        projectId,
        title: 'Task 1',
        priority: 'HIGH',
        status: 'TODO',
      };

      jest.spyOn(prisma.task, 'create').mockResolvedValue(mockTask as any);
      jest.spyOn(prisma.task, 'findFirst').mockResolvedValue(mockTask as any);
      jest.spyOn(prisma.task, 'update').mockResolvedValue({ ...mockTask, status: 'COMPLETED' } as any);
      jest.spyOn(prisma.task, 'findMany').mockResolvedValue([mockTask] as any);
      jest.spyOn(prisma.task, 'count').mockResolvedValue(1);
      jest.spyOn(prisma.taskComment, 'create').mockResolvedValue({ id: 'tc1', taskId, comment: 'Good' } as any);
      jest.spyOn(prisma.taskAttachment, 'create').mockResolvedValue({ id: 'ta1', taskId, fileUrl: 'url' } as any);
      jest.spyOn(prisma.project, 'update').mockResolvedValue({ id: projectId } as any);

      const created = await tasksRepository.create({
        projectId,
        title: 'Task 1',
      });
      expect(created.id).toBe(taskId);

      const found = await tasksRepository.findById(orgId, taskId);
      expect(found?.id).toBe(taskId);

      const updated = await tasksRepository.update(taskId, { status: 'COMPLETED' });
      expect(updated.status).toBe('COMPLETED');

      const listResult = await tasksRepository.list(orgId, { page: 1, limit: 10 });
      expect(listResult.items.length).toBe(1);

      const comment = await tasksRepository.addComment(taskId, employeeId, 'Good');
      expect(comment.id).toBe('tc1');

      const attachment = await tasksRepository.addAttachment(taskId, employeeId, 'url');
      expect(attachment.id).toBe('ta1');

      await tasksRepository.recalculateProjectCompletion(projectId);
      expect(prisma.project.update).toHaveBeenCalled();
    });
  });

  // =========================================================================
  // 4. TIMESHEETS REPOSITORY
  // =========================================================================
  describe('TimesheetsRepository', () => {
    it('create, findById, findByEmployeeAndWeek, updateStatus, list', async () => {
      const mockTimesheet = {
        id: timesheetId,
        organizationId: orgId,
        employeeId,
        weekStartDate: now,
        weekEndDate: now,
        status: 'DRAFT',
        entries: [],
      };

      jest.spyOn(prisma, '$transaction').mockImplementation(async (cb: any) => {
        return cb({
          timesheet: {
            create: jest.fn().mockResolvedValue(mockTimesheet),
          },
          timesheetEntry: {
            createMany: jest.fn().mockResolvedValue({ count: 1 }),
          },
        });
      });

      jest.spyOn(prisma.timesheet, 'findFirst').mockResolvedValue(mockTimesheet as any);
      jest.spyOn(prisma.timesheet, 'findUnique').mockResolvedValue(mockTimesheet as any);
      jest.spyOn(prisma.timesheet, 'update').mockResolvedValue({ ...mockTimesheet, status: 'SUBMITTED' } as any);
      jest.spyOn(prisma.timesheet, 'findMany').mockResolvedValue([mockTimesheet] as any);
      jest.spyOn(prisma.timesheet, 'count').mockResolvedValue(1);

      const created = await timesheetsRepository.create(orgId, employeeId, {
        weekStartDate: now,
        weekEndDate: now,
        entries: [],
      });
      expect(created.id).toBe(timesheetId);

      const found = await timesheetsRepository.findById(orgId, timesheetId);
      expect(found?.id).toBe(timesheetId);

      const foundByWeek = await timesheetsRepository.findByEmployeeAndWeek(orgId, employeeId, now);
      expect(foundByWeek?.id).toBe(timesheetId);

      const updated = await timesheetsRepository.updateStatus(timesheetId, 'SUBMITTED');
      expect(updated.status).toBe('SUBMITTED');

      const listResult = await timesheetsRepository.list(orgId, { page: 1, limit: 10 });
      expect(listResult.items.length).toBe(1);
    });
  });

  // =========================================================================
  // 5. RESOURCES REPOSITORY
  // =========================================================================
  describe('ResourcesRepository', () => {
    it('createAllocation, deleteAllocation, findAllocationById, getActiveEmployeeAllocationSum, getEmployeesCapacityData', async () => {
      const mockAlloc = {
        id: allocationId,
        employeeId,
        projectId,
        allocationPercentage: 50,
        allocationType: 'BILLABLE',
        startDate: now,
      };

      jest.spyOn(prisma.resourceAllocation, 'create').mockResolvedValue(mockAlloc as any);
      jest.spyOn(prisma.resourceAllocation, 'findFirst').mockResolvedValue(mockAlloc as any);
      jest.spyOn(prisma.resourceAllocation, 'delete').mockResolvedValue(mockAlloc as any);
      jest.spyOn(prisma.resourceAllocation, 'findMany').mockResolvedValue([{ allocationPercentage: 50 }] as any);
      jest.spyOn(prisma.resourceAllocation, 'aggregate').mockResolvedValue({
        _sum: { allocationPercentage: 50 },
      } as any);
      jest.spyOn(prisma.employee, 'findMany').mockResolvedValue([
        {
          id: employeeId,
          employeeCode: 'EMP-01',
          user: { firstName: 'Ada', lastName: 'Lovelace', email: 'ada@nexus.io' },
          resourceAllocations: [mockAlloc],
          employeeSalaries: [{ annualCTC: 120000 }],
          skills: [{ skillName: 'TypeScript', skillLevel: 'EXPERT', yearsOfExperience: 5 }],
        },
      ] as any);

      const created = await resourcesRepository.createAllocation({
        employeeId,
        projectId,
        allocationPercentage: 50,
        startDate: now,
      });
      expect(created.id).toBe(allocationId);

      const found = await resourcesRepository.findById(orgId, allocationId);
      expect(found?.id).toBe(allocationId);

      const sum = await resourcesRepository.getActiveEmployeeAllocationSum(employeeId, now);
      expect(sum).toBe(50);

      const capacityData = await resourcesRepository.getEmployeesCapacityData(orgId);
      expect(capacityData.length).toBe(1);

      jest.spyOn(prisma.resourceAllocation, 'count').mockResolvedValue(1);
      const listRes = await resourcesRepository.listAllocations(orgId, { page: 1, limit: 10, activeOnly: true });
      expect(listRes.items.length).toBe(1);

      const deleted = await resourcesRepository.delete(allocationId);
      expect(deleted.id).toBe(allocationId);
    });
  });

  // =========================================================================
  // 6. PROJECT FINANCE REPOSITORY
  // =========================================================================
  describe('ProjectFinanceRepository', () => {
    it('createExpense, createRevenue, updateBudget, getProjectFinancialDetails', async () => {
      jest.spyOn(prisma, '$transaction').mockImplementation(async (cb: any) => {
        return cb({
          projectExpense: {
            create: jest.fn().mockResolvedValue({ id: 'exp-1', projectId, amount: 1000 }),
          },
          projectBudget: {
            upsert: jest.fn().mockResolvedValue({ id: 'b1', projectId, plannedBudget: 80000 }),
          },
        });
      });
      jest.spyOn(prisma.projectExpense, 'create').mockResolvedValue({ id: 'exp-1', projectId, amount: 1000 } as any);
      jest.spyOn(prisma.projectRevenue, 'create').mockResolvedValue({ id: 'rev-1', projectId, invoiceAmount: 5000 } as any);
      jest.spyOn(prisma.projectBudget, 'upsert').mockResolvedValue({ id: 'b1', projectId, plannedBudget: 80000 } as any);
      jest.spyOn(prisma.projectExpense, 'findMany').mockResolvedValue([{ id: 'exp-1' }] as any);
      jest.spyOn(prisma.projectRevenue, 'findMany').mockResolvedValue([{ id: 'rev-1' }] as any);
      jest.spyOn(prisma.project, 'findMany').mockResolvedValue([
        {
          id: projectId,
          name: 'AI Agent Platform',
          code: 'PRJ-01',
          budget: 100000,
          budgetDetails: { plannedBudget: 100000, actualCost: 20000 },
          expenses: [],
          revenues: [],
          timesheetEntries: [],
        },
      ] as any);

      const expense = await projectFinanceRepository.createExpense({
        projectId,
        amount: 1000,
        category: 'CLOUD',
        expenseDate: now,
      });
      expect(expense.id).toBe('exp-1');

      const revenue = await projectFinanceRepository.createRevenue({
        projectId,
        invoiceAmount: 5000,
        invoiceDate: now,
      });
      expect(revenue.id).toBe('rev-1');

      const budget = await projectFinanceRepository.updateBudget(projectId, { plannedBudget: 80000 });
      expect(budget.id).toBe('b1');

      const details = await projectFinanceRepository.getProjectFinancialDetails(orgId, projectId);
      expect(details.length).toBe(1);

      const recentExp = await projectFinanceRepository.getRecentExpenses(orgId);
      const recentRev = await projectFinanceRepository.getRecentRevenues(orgId);
      expect(recentExp.length).toBe(1);
      expect(recentRev.length).toBe(1);
    });
  });

  // =========================================================================
  // 7. WORKFORCE PLANNING REPOSITORY
  // =========================================================================
  describe('WorkforcePlanningRepository', () => {
    it('createForecast, findLatestForecast, getProjectsForDemand, getStaffWithSkills, getSkillsWithEmployees', async () => {
      const mockForecast = {
        id: 'fc-1',
        organizationId: orgId,
        forecastDate: now,
        resourceDemand: 15,
        resourceCapacity: 12,
        hiringGap: 3,
        forecastType: '90_DAYS',
      };

      jest.spyOn(prisma.workforceForecast, 'create').mockResolvedValue(mockForecast as any);
      jest.spyOn(prisma.workforceForecast, 'findFirst').mockResolvedValue(mockForecast as any);
      jest.spyOn(prisma.workforceForecast, 'findMany').mockResolvedValue([mockForecast] as any);
      jest.spyOn(prisma.project, 'findMany').mockResolvedValue([{ id: projectId, name: 'P1' }] as any);
      jest.spyOn(prisma.employee, 'findMany').mockResolvedValue([{ id: employeeId, employeeCode: 'EMP-01' }] as any);
      jest.spyOn(prisma.employeeSkill, 'findMany').mockResolvedValue([{ id: 's1', skillName: 'React' }] as any);

      const created = await workforcePlanningRepository.createForecast(orgId, {
        forecastDate: now,
        resourceDemand: 15,
        resourceCapacity: 12,
        hiringGap: 3,
        forecastType: '90_DAYS',
      });
      expect(created.id).toBe('fc-1');

      const latest = await workforcePlanningRepository.getLatestForecast(orgId);
      expect(latest?.id).toBe('fc-1');

      const list = await workforcePlanningRepository.listForecasts(orgId);
      expect(list.length).toBe(1);

      const projects = await workforcePlanningRepository.getProjectsForDemand(orgId, now);
      expect(projects.length).toBe(1);

      const staff = await workforcePlanningRepository.getStaffWithSkills(orgId);
      expect(staff.length).toBe(1);
    });
  });
});
