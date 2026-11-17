import { AllocationType, SkillLevel } from '@prisma/client';
import { prisma } from '../../src/config/database';
import { projectsService } from '../../src/modules/projects/projects.service';
import { resourcesService } from '../../src/modules/resources/resources.service';
import { utilizationService } from '../../src/modules/utilization/utilization.service';
import { projectFinanceService } from '../../src/modules/project-finance/project-finance.service';
import { workforcePlanningService } from '../../src/modules/workforce-planning/workforce-planning.service';

describe('Sprint 6: Workforce & Project Management Business Engines', () => {
  const orgId = 'org-engine-test-uuid';
  const projectId = 'proj-engine-test-uuid';

  // =========================================================================
  // 1. PROJECT HEALTH ENGINE
  // =========================================================================
  describe('Project Health Engine', () => {
    it('should classify project health as GREEN when on schedule, on budget, and no blockers', async () => {
      const now = new Date();
      const mockMetrics = {
        project: {
          id: projectId,
          startDate: new Date(now.getTime() - 10 * 86400000),
          endDate: new Date(now.getTime() + 50 * 86400000),
          budget: 100000,
          completionPercentage: 50,
        },
        tasks: [
          { status: 'COMPLETED', priority: 'HIGH' },
          { status: 'IN_PROGRESS', priority: 'MEDIUM' },
        ],
        milestones: [
          { weight: 1.0, status: 'COMPLETED' },
          { weight: 1.0, status: 'PENDING' },
        ],
        budget: {
          plannedBudget: 100000,
          actualCost: 15000,
        },
      };

      const mockRepo = {
        getHealthMetrics: jest.fn().mockResolvedValue(mockMetrics),
        update: jest.fn().mockResolvedValue({ id: projectId, health: 'GREEN' }),
      };

      const pService = new (projectsService.constructor as any)(mockRepo);
      const assessment = await pService.calculateProjectHealth(orgId, projectId);

      expect(assessment.health).toBe('GREEN');
      expect(assessment.score).toBeGreaterThanOrEqual(75);
      expect(mockRepo.update).toHaveBeenCalledWith(orgId, projectId, expect.objectContaining({ health: 'GREEN' }));
    });

    it('should classify project health as AMBER when budget variance is moderate (>10%) or blocked tasks exist', async () => {
      const now = new Date();
      const mockMetrics = {
        project: {
          id: projectId,
          startDate: new Date(now.getTime() - 10 * 86400000),
          endDate: new Date(now.getTime() + 50 * 86400000),
          budget: 100000,
          completionPercentage: 50,
        },
        tasks: [
          { status: 'COMPLETED', priority: 'HIGH' },
          { status: 'BLOCKED', priority: 'HIGH' },
        ],
        milestones: [
          { weight: 1.0, status: 'COMPLETED' },
          { weight: 1.0, status: 'PENDING' },
        ],
        budget: {
          plannedBudget: 100000,
          actualCost: 112000, // 12% over planned budget
        },
      };

      const mockRepo = {
        getHealthMetrics: jest.fn().mockResolvedValue(mockMetrics),
        update: jest.fn().mockResolvedValue({ id: projectId, health: 'AMBER' }),
      };

      const pService = new (projectsService.constructor as any)(mockRepo);
      const assessment = await pService.calculateProjectHealth(orgId, projectId);

      expect(assessment.health).toBe('AMBER');
      expect(assessment.blockedCriticalTasksCount).toBe(1);
    });

    it('should classify project health as RED when budget overrun exceeds 25% or project is overdue', async () => {
      const now = new Date();
      const mockMetrics = {
        project: {
          id: projectId,
          startDate: new Date(now.getTime() - 60 * 86400000),
          endDate: new Date(now.getTime() - 10 * 86400000), // Overdue!
          budget: 100000,
          completionPercentage: 60,
        },
        tasks: [
          { status: 'IN_PROGRESS', priority: 'CRITICAL' },
        ],
        milestones: [
          { weight: 1.0, status: 'PENDING' },
        ],
        budget: {
          plannedBudget: 100000,
          actualCost: 135000, // 35% overrun!
        },
      };

      const mockRepo = {
        getHealthMetrics: jest.fn().mockResolvedValue(mockMetrics),
        update: jest.fn().mockResolvedValue({ id: projectId, health: 'RED' }),
      };

      const pService = new (projectsService.constructor as any)(mockRepo);
      const assessment = await pService.calculateProjectHealth(orgId, projectId);

      expect(assessment.health).toBe('RED');
      expect(assessment.isOverdue).toBe(true);
    });
  });

  // =========================================================================
  // 2. UTILIZATION ENGINE & HEATMAP
  // =========================================================================
  describe('Utilization Engine', () => {
    it('should classify utilization percentage correctly via pure function', () => {
      expect(utilizationService.classifyUtilization(35)).toBe('UNDERUTILIZED');
      expect(utilizationService.classifyUtilization(65)).toBe('OPTIMAL');
      expect(utilizationService.classifyUtilization(90)).toBe('FULLY_UTILIZED');
      expect(utilizationService.classifyUtilization(115)).toBe('OVERLOADED');
    });

    it('should calculate utilization heatmap and department aggregations from database records', async () => {
      const mockEmployees = [
        {
          id: 'emp-1',
          employeeCode: 'EMP-001',
          user: { firstName: 'Alice', lastName: 'Engineer', email: 'alice@nexus.io' },
          department: { id: 'dept-1', name: 'Engineering' },
          designation: { id: 'des-1', title: 'Senior Backend' },
          timesheets: [
            {
              entries: [
                { hoursWorked: 140, billableHours: 120 },
              ],
            },
          ],
        },
        {
          id: 'emp-2',
          employeeCode: 'EMP-002',
          user: { firstName: 'Bob', lastName: 'Developer', email: 'bob@nexus.io' },
          department: { id: 'dept-1', name: 'Engineering' },
          designation: { id: 'des-1', title: 'Senior Backend' },
          timesheets: [
            {
              entries: [
                { hoursWorked: 60, billableHours: 40 },
              ],
            },
          ],
        },
      ];

      jest.spyOn(prisma.employee, 'findMany').mockResolvedValue(mockEmployees as any);

      const overview = await utilizationService.getUtilizationOverview(orgId, {
        startDate: '2026-03-01',
        endDate: '2026-03-28',
      });

      expect(overview.summary.totalStaff).toBe(2);
      expect(overview.departmentBreakdown.length).toBe(1);
      expect(overview.departmentBreakdown[0].departmentName).toBe('Engineering');
      expect(overview.staff.length).toBe(2);
    });
  });

  // =========================================================================
  // 3. CAPACITY PLANNING ENGINE & BENCH MANAGEMENT
  // =========================================================================
  describe('Capacity Planning & Bench Management Engine', () => {
    it('should evaluate employee capacity status (AVAILABLE, PARTIALLY_AVAILABLE, UNAVAILABLE)', async () => {
      const mockCapacityEmployees = [
        {
          id: 'emp-10',
          employeeCode: 'EMP-010',
          joiningDate: new Date('2025-01-01'),
          user: { firstName: 'John', lastName: 'Doe', email: 'john@nexus.io' },
          department: { id: 'd1', name: 'Engineering' },
          designation: { id: 'des-1', title: 'Fullstack' },
          resourceAllocations: [
            {
              id: 'a1',
              allocationPercentage: 50,
              allocationType: AllocationType.BILLABLE,
              startDate: new Date('2026-01-01'),
              endDate: null,
              project: { id: 'p1', name: 'Proj 1', code: 'P1' },
            },
          ],
          employeeSalaries: [{ annualCTC: 120000 }],
        },
        {
          id: 'emp-20',
          employeeCode: 'EMP-020',
          joiningDate: new Date('2025-01-01'),
          user: { firstName: 'Jane', lastName: 'Smith', email: 'jane@nexus.io' },
          department: { id: 'd1', name: 'Engineering' },
          designation: { id: 'des-1', title: 'Architect' },
          resourceAllocations: [
            {
              id: 'a2',
              allocationPercentage: 100,
              allocationType: AllocationType.BILLABLE,
              startDate: new Date('2026-01-01'),
              endDate: null,
              project: { id: 'p2', name: 'Proj 2', code: 'P2' },
            },
          ],
          employeeSalaries: [{ annualCTC: 150000 }],
        },
      ];

      const mockRepo = {
        getEmployeesCapacityData: jest.fn().mockResolvedValue(mockCapacityEmployees),
      };

      const rService = new (resourcesService.constructor as any)(mockRepo);
      const capacityPlan = await rService.getCapacityPlan(orgId);

      expect(capacityPlan.length).toBe(2);
      const emp10 = capacityPlan.find((e: any) => e.employeeId === 'emp-10');
      const emp20 = capacityPlan.find((e: any) => e.employeeId === 'emp-20');

      expect(emp10.status).toBe('AVAILABLE');
      expect(emp20.status).toBe('UNAVAILABLE');
    });

    it('should identify bench resources (0 active billable/non-billable allocations) and bench cost', async () => {
      const mockCapacityEmployees = [
        {
          id: 'emp-bench-1',
          employeeCode: 'EMP-B1',
          joiningDate: new Date(Date.now() - 30 * 86400000), // 30 days ago
          user: { firstName: 'Bench', lastName: 'Developer', email: 'b1@nexus.io' },
          department: { id: 'd1', name: 'Engineering' },
          designation: { id: 'des-1', title: 'Junior Dev' },
          resourceAllocations: [], // Zero allocations -> on bench!
          employeeSalaries: [{ annualCTC: 65000 }],
          skills: [{ skillName: 'React', skillLevel: SkillLevel.INTERMEDIATE, yearsOfExperience: 2 }],
        },
      ];

      const mockRepo = {
        getEmployeesCapacityData: jest.fn().mockResolvedValue(mockCapacityEmployees),
      };

      const rService = new (resourcesService.constructor as any)(mockRepo);
      const benchDashboard = await rService.getBenchDashboard(orgId);

      expect(benchDashboard.totalBenchEmployees).toBe(1);
      expect(benchDashboard.benchPercentage).toBe(100);
      expect(benchDashboard.benchEmployees.length).toBe(1);
      expect(benchDashboard.totalMonthlyBenchCost).toBeGreaterThan(0);
    });
  });

  // =========================================================================
  // 4. SKILL MATCHING ENGINE
  // =========================================================================
  describe('Skill Matching Engine', () => {
    it('should match candidates with requested skills and minimum skill levels', async () => {
      const mockEmployees = [
        {
          id: 'emp-ada',
          employeeCode: 'EMP-002',
          user: { firstName: 'Ada', lastName: 'Lovelace', email: 'ada@nexus.io' },
          department: { name: 'AI & Engineering' },
          designation: { title: 'Principal Architect' },
          resourceAllocations: [
            {
              allocationPercentage: 50,
              startDate: new Date('2026-01-01'),
              endDate: null,
            },
          ],
          skills: [
            { skillName: 'TypeScript', skillLevel: SkillLevel.EXPERT, yearsOfExperience: 5 },
            { skillName: 'Distributed Systems', skillLevel: SkillLevel.ADVANCED, yearsOfExperience: 4 },
          ],
        },
      ];

      const mockRepo = {
        getEmployeesCapacityData: jest.fn().mockResolvedValue(mockEmployees),
      };

      const rService = new (resourcesService.constructor as any)(mockRepo);
      const candidates = await rService.matchSkills(orgId, {
        requiredSkills: [{ skillName: 'TypeScript', minLevel: 'ADVANCED' }],
        minAvailabilityPercentage: 40,
      });

      expect(candidates.length).toBe(1);
      expect(candidates[0].employeeCode).toBe('EMP-002');
      expect(candidates[0].matchedSkills.length).toBe(1);
      expect(candidates[0].availableCapacityPercentage).toBe(50);
    });
  });

  // =========================================================================
  // 5. PROJECT FINANCIAL INTELLIGENCE & PROFITABILITY ENGINE
  // =========================================================================
  describe('Project Cost & Profitability Engine', () => {
    it('should calculate project labor cost, expenses, overhead, revenue, and profit margin', async () => {
      const mockProject = {
        id: projectId,
        code: 'PRJ-FIN-01',
        name: 'Financial Platform',
        budget: 100000,
        organizationId: orgId,
        startDate: new Date('2026-01-01'),
        endDate: new Date('2026-12-31'),
        client: { name: 'Acme Corp' },
        expenses: [
          { amount: 5000 },
          { amount: 3000 },
        ],
        revenues: [
          { invoiceAmount: 40000, receivedAmount: 35000, pendingAmount: 5000 },
          { invoiceAmount: 20000, receivedAmount: 20000, pendingAmount: 0 },
        ],
        timesheetEntries: [
          {
            hoursWorked: 160,
            timesheet: {
              employee: {
                employeeSalaries: [{ annualCTC: 104000 }], // 104000 / 2080 = $50/hr => 160 * 50 = $8,000 labor cost
              },
            },
          },
        ],
      };

      const mockRepo = {
        getProjectFinancialDetails: jest.fn().mockResolvedValue([mockProject]),
      };

      const fService = new (projectFinanceService.constructor as any)(mockRepo);
      const profitabilities = await fService.getProjectProfitabilities(orgId, projectId);

      expect(profitabilities.length).toBe(1);
      const p = profitabilities[0];

      expect(p.costBreakdown.laborCost).toBe(8000);
      expect(p.costBreakdown.expensesCost).toBe(8000); // 5000 + 3000
      expect(p.costBreakdown.overheadCost).toBe(1200); // 15% of 8000 = 1200
      expect(p.costBreakdown.totalCost).toBe(17200); // 8000 + 8000 + 1200
      expect(p.revenue).toBe(60000); // 40000 + 20000
      expect(p.profit).toBe(42800); // 60000 - 17200
      expect(p.isProfitable).toBe(true);
      expect(p.budgetStatus.burnRateDaily).toBeGreaterThan(0);
    });
  });

  // =========================================================================
  // 6. WORKFORCE DEMAND & CAPACITY FORECASTING ENGINE
  // =========================================================================
  describe('Workforce Demand & Capacity Forecasting Engine', () => {
    it('should project demand, available FTE, and hiring gap across horizons', async () => {
      const activeProjects = [
        {
          id: 'p1',
          name: 'AI Agent Platform',
          code: 'PRJ-01',
          startDate: new Date('2026-01-01'),
          endDate: new Date('2026-12-31'),
          budget: 150000,
          members: [
            { allocationPercentage: 60 },
            { allocationPercentage: 40 },
          ],
        },
      ];

      const staff = [
        {
          id: 'emp-1',
          employeeCode: 'EMP-01',
          user: { firstName: 'Alice', lastName: 'Engineer' },
          resourceAllocations: [{ allocationPercentage: 50 }],
          skills: [{ skillName: 'Node.js', skillLevel: 'EXPERT' }],
        },
        {
          id: 'emp-2',
          employeeCode: 'EMP-02',
          user: { firstName: 'Bob', lastName: 'Developer' },
          resourceAllocations: [{ allocationPercentage: 80 }],
          skills: [{ skillName: 'React', skillLevel: 'ADVANCED' }],
        },
      ];

      const mockRepo = {
        getProjectsForDemand: jest.fn().mockResolvedValue(activeProjects),
        getStaffWithSkills: jest.fn().mockResolvedValue(staff),
      };

      const wService = new (workforcePlanningService.constructor as any)(mockRepo);
      const demand = await wService.predictDemand(orgId, '60_DAYS');

      expect(demand.horizon).toBe('60_DAYS');
      expect(demand.horizonDays).toBe(60);
      expect(demand.projectDemands.length).toBe(1);
      expect(demand.requiredFTE).toBe(1); // (60 + 40) / 100 = 1.0 FTE
      expect(demand.availableFTE).toBeGreaterThan(0);
      expect(demand.hiringGapFTE).toBeDefined();
    });
  });
});
