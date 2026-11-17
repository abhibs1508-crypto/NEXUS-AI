import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
} from '../../src/core/exceptions/app-error';
import { FeaturesService } from '../../src/modules/features/features.service';
import { SalaryComponentsService } from '../../src/modules/salary-components/salary-components.service';
import { SalaryComponentsRepository } from '../../src/modules/salary-components/salary-components.repository';
import { SalaryStructuresService } from '../../src/modules/salary-structures/salary-structures.service';
import { SalaryStructuresRepository } from '../../src/modules/salary-structures/salary-structures.repository';
import { EmployeeSalaryService } from '../../src/modules/employee-salary/employee-salary.service';
import { EmployeeSalaryRepository } from '../../src/modules/employee-salary/employee-salary.repository';
import { PayrollCyclesService } from '../../src/modules/payroll-cycles/payroll-cycles.service';
import { PayrollCyclesRepository } from '../../src/modules/payroll-cycles/payroll-cycles.repository';
import { PayrollService } from '../../src/modules/payroll/payroll.service';
import { PayrollRepository } from '../../src/modules/payroll/payroll.repository';
import { PayslipsService } from '../../src/modules/payslips/payslips.service';
import { PayslipsRepository } from '../../src/modules/payslips/payslips.repository';
import { ReimbursementsService } from '../../src/modules/reimbursements/reimbursements.service';
import { ReimbursementsRepository } from '../../src/modules/reimbursements/reimbursements.repository';
import { LoansService } from '../../src/modules/loans/loans.service';
import { LoansRepository } from '../../src/modules/loans/loans.repository';
import { CompensationService } from '../../src/modules/compensation/compensation.service';
import { CompensationRepository } from '../../src/modules/compensation/compensation.repository';

describe('Sprint 4: Payroll, Compensation, Benefits & Workforce Finance Platform Unit Tests', () => {
  const orgId = 'org-nexus-01';
  const actorId = 'actor-user-01';
  const now = new Date();

  let mockFeatures: jest.Mocked<FeaturesService>;

  beforeEach(() => {
    mockFeatures = {
      assertFeatureEnabled: jest.fn().mockResolvedValue(undefined),
      isFeatureEnabled: jest.fn().mockResolvedValue(true),
    } as unknown as jest.Mocked<FeaturesService>;
  });

  // ==========================================
  // MODULE 1: SALARY COMPONENTS
  // ==========================================
  describe('SalaryComponentsService', () => {
    let mockRepo: jest.Mocked<SalaryComponentsRepository>;
    let service: SalaryComponentsService;

    const sampleComponent = {
      id: 'comp-basic',
      organizationId: orgId,
      name: 'Basic Salary',
      code: 'BASIC',
      componentType: 'EARNING',
      calculationType: 'PERCENTAGE',
      isTaxable: true,
      isActive: true,
      description: '50% of CTC',
      createdAt: now,
      updatedAt: now,
      _count: { structureItems: 1 },
    };

    beforeEach(() => {
      mockRepo = {
        findAllByOrganization: jest.fn().mockResolvedValue({ components: [sampleComponent], total: 1 }),
        findByIdAndOrganization: jest.fn().mockResolvedValue(sampleComponent),
        findByCodeOrName: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue(sampleComponent),
        update: jest.fn().mockResolvedValue(sampleComponent),
        delete: jest.fn().mockResolvedValue(undefined),
      } as unknown as jest.Mocked<SalaryComponentsRepository>;

      service = new SalaryComponentsService(mockRepo, mockFeatures);
    });

    it('lists salary components with pagination', async () => {
      const res = await service.listComponents(orgId, { page: 1, limit: 10 });
      expect(res.items).toHaveLength(1);
      expect(res.items[0].code).toBe('BASIC');
      expect(res.pagination.total).toBe(1);
    });

    it('creates salary component and normalizes code to uppercase', async () => {
      const res = await service.createComponent(
        orgId,
        {
          name: 'House Rent Allowance',
          code: 'hra',
          componentType: 'EARNING',
          calculationType: 'PERCENTAGE',
          isTaxable: true,
        },
        actorId
      );
      expect(res.code).toBe('BASIC');
      expect(mockRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({ code: 'HRA' })
      );
    });

    it('prevents duplicate salary component code or name', async () => {
      mockRepo.findByCodeOrName.mockResolvedValue(sampleComponent);
      await expect(
        service.createComponent(
          orgId,
          { name: 'Basic Salary', code: 'BASIC', componentType: 'EARNING' },
          actorId
        )
      ).rejects.toThrow(ConflictError);
    });

    it('updates salary component details', async () => {
      const res = await service.updateComponent(
        orgId,
        'comp-basic',
        { description: 'Updated basic description' },
        actorId
      );
      expect(res.id).toBe('comp-basic');
      expect(mockRepo.update).toHaveBeenCalled();
    });

    it('prevents deleting component assigned to salary structures', async () => {
      await expect(
        service.deleteComponent(orgId, 'comp-basic', actorId)
      ).rejects.toThrow(BadRequestError);
    });

    it('deletes unused salary component', async () => {
      mockRepo.findByIdAndOrganization.mockResolvedValue({
        ...sampleComponent,
        _count: { structureItems: 0 },
      });
      const res = await service.deleteComponent(orgId, 'comp-basic', actorId);
      expect(res.deleted).toBe(true);
      expect(mockRepo.delete).toHaveBeenCalledWith('comp-basic');
    });
  });

  // ==========================================
  // MODULE 2: SALARY STRUCTURES
  // ==========================================
  describe('SalaryStructuresService', () => {
    let mockRepo: jest.Mocked<SalaryStructuresRepository>;
    let service: SalaryStructuresService;

    const sampleComponent = {
      id: 'comp-basic',
      organizationId: orgId,
      name: 'Basic',
      code: 'BASIC',
      componentType: 'EARNING',
      calculationType: 'PERCENTAGE',
      isTaxable: true,
      isActive: true,
      description: null,
      createdAt: now,
      updatedAt: now,
    };

    const sampleStructure = {
      id: 'struct-eng',
      organizationId: orgId,
      name: 'Engineering Structure',
      description: 'Standard tech structure',
      isActive: true,
      createdAt: now,
      updatedAt: now,
      _count: { employeeSalaries: 2 },
      items: [
        {
          id: 'item-1',
          salaryStructureId: 'struct-eng',
          salaryComponentId: 'comp-basic',
          value: 50,
          valueType: 'PERCENTAGE',
          displayOrder: 1,
          createdAt: now,
          updatedAt: now,
          salaryComponent: sampleComponent,
        },
      ],
    };

    beforeEach(() => {
      mockRepo = {
        findAllByOrganization: jest.fn().mockResolvedValue({ structures: [sampleStructure], total: 1 }),
        findByIdAndOrganization: jest.fn().mockResolvedValue(sampleStructure),
        findByNameAndOrganization: jest.fn().mockResolvedValue(null),
        findOrganizationComponentsByIds: jest.fn().mockResolvedValue([sampleComponent]),
        create: jest.fn().mockResolvedValue(sampleStructure),
        update: jest.fn().mockResolvedValue(sampleStructure),
        delete: jest.fn().mockResolvedValue(undefined),
      } as unknown as jest.Mocked<SalaryStructuresRepository>;

      service = new SalaryStructuresService(mockRepo, mockFeatures);
    });

    it('lists salary structures and gets structure by ID', async () => {
      const list = await service.listStructures(orgId, { page: 1, limit: 10 });
      expect(list.items).toHaveLength(1);
      expect(list.items[0].name).toBe('Engineering Structure');

      const byId = await service.getStructureById(orgId, 'struct-eng');
      expect(byId.id).toBe('struct-eng');
      expect(byId.items).toHaveLength(1);
    });

    it('creates salary structure with validated items', async () => {
      const res = await service.createStructure(
        orgId,
        {
          name: 'Sales Structure',
          items: [{ salaryComponentId: 'comp-basic', value: 50, valueType: 'PERCENTAGE' }],
        },
        actorId
      );
      expect(res.name).toBe('Engineering Structure');
    });

    it('rejects structure with duplicate component IDs or negative values', async () => {
      await expect(
        service.createStructure(
          orgId,
          {
            name: 'Invalid Structure',
            items: [
              { salaryComponentId: 'comp-basic', value: 50 },
              { salaryComponentId: 'comp-basic', value: 20 },
            ],
          },
          actorId
        )
      ).rejects.toThrow(BadRequestError);

      await expect(
        service.createStructure(
          orgId,
          {
            name: 'Negative Structure',
            items: [{ salaryComponentId: 'comp-basic', value: -10 }],
          },
          actorId
        )
      ).rejects.toThrow(BadRequestError);
    });

    it('prevents deleting structure assigned to employees', async () => {
      await expect(
        service.deleteStructure(orgId, 'struct-eng', actorId)
      ).rejects.toThrow(BadRequestError);
    });

    it('deletes unused salary structure', async () => {
      mockRepo.findByIdAndOrganization.mockResolvedValue({
        ...sampleStructure,
        _count: { employeeSalaries: 0 },
      });
      const res = await service.deleteStructure(orgId, 'struct-eng', actorId);
      expect(res.deleted).toBe(true);
    });
  });

  // ==========================================
  // MODULE 3: EMPLOYEE SALARY & REVISION HISTORY
  // ==========================================
  describe('EmployeeSalaryService', () => {
    let mockRepo: jest.Mocked<EmployeeSalaryRepository>;
    let service: EmployeeSalaryService;

    const sampleEmployee = {
      id: 'emp-ada',
      organizationId: orgId,
      userId: 'u-ada',
      employeeCode: 'EMP-000001',
      user: {
        firstName: 'Ada',
        lastName: 'Lovelace',
      },
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: 'ada@nexus-ai.io',
      phone: null,
      dateOfBirth: null,
      joiningDate: now,
      status: 'ACTIVE' as const,
      employmentType: 'FULL_TIME',
      departmentId: null,
      teamId: null,
      designationId: null,
      managerId: null,
      shiftId: null,
      createdAt: now,
      updatedAt: now,
    };

    const sampleStructure = {
      id: 'struct-1',
      organizationId: orgId,
      name: 'Tech Structure',
      description: null,
      isActive: true,
      createdAt: now,
      updatedAt: now,
      items: [
        {
          id: 'item-1',
          salaryStructureId: 'struct-1',
          salaryComponentId: 'comp-1',
          value: 50,
          valueType: 'PERCENTAGE',
          displayOrder: 1,
          createdAt: now,
          updatedAt: now,
          salaryComponent: {
            id: 'comp-1',
            organizationId: orgId,
            name: 'Basic',
            code: 'BASIC',
            componentType: 'EARNING',
            calculationType: 'PERCENTAGE',
            isTaxable: true,
            isActive: true,
            description: null,
            createdAt: now,
            updatedAt: now,
          },
        },
        {
          id: 'item-2',
          salaryStructureId: 'struct-1',
          salaryComponentId: 'comp-2',
          value: 10,
          valueType: 'PERCENTAGE',
          displayOrder: 2,
          createdAt: now,
          updatedAt: now,
          salaryComponent: {
            id: 'comp-2',
            organizationId: orgId,
            name: 'PF Deduction',
            code: 'PF',
            componentType: 'DEDUCTION',
            calculationType: 'PERCENTAGE',
            isTaxable: false,
            isActive: true,
            description: null,
            createdAt: now,
            updatedAt: now,
          },
        },
      ],
    };

    const sampleEmployeeSalary = {
      id: 'sal-1',
      organizationId: orgId,
      employeeId: 'emp-ada',
      salaryStructureId: 'struct-1',
      annualCTC: 120000,
      monthlyGross: 10000,
      monthlyNetExpected: 9000,
      effectiveFrom: now,
      effectiveTo: null,
      isActive: true,
      createdAt: now,
      updatedAt: now,
      employee: sampleEmployee,
      salaryStructure: sampleStructure,
    };

    beforeEach(() => {
      mockRepo = {
        findActiveByEmployeeId: jest.fn().mockResolvedValue(sampleEmployeeSalary),
        findEmployeeById: jest.fn().mockResolvedValue(sampleEmployee),
        findSalaryStructureById: jest.fn().mockResolvedValue(sampleStructure),
        findRevisionsByEmployeeId: jest.fn().mockResolvedValue([
          {
            id: 'rev-1',
            organizationId: orgId,
            employeeId: 'emp-ada',
            previousCTC: 100000,
            newCTC: 120000,
            effectiveDate: now,
            reason: 'Annual Performance Appraisal',
            approvedById: actorId,
            createdAt: now,
            updatedAt: now,
          },
        ]),
        assignSalary: jest.fn().mockResolvedValue(sampleEmployeeSalary),
        updateSalary: jest.fn().mockResolvedValue(sampleEmployeeSalary),
      } as unknown as jest.Mocked<EmployeeSalaryRepository>;

      service = new EmployeeSalaryService(mockRepo, mockFeatures);
    });

    it('calculates monthly breakdown and prevents negative net salary', () => {
      const calc = service.calculateBreakdown(120000, sampleStructure);
      expect(calc.monthlyGross).toBe(10000);
      expect(calc.monthlyNetExpected).toBe(9000);
      expect(calc.componentsBreakdown).toHaveLength(2);

      // Structure with deductions exceeding earnings
      const excessiveDeductions = {
        ...sampleStructure,
        items: [
          {
            ...sampleStructure.items[1],
            value: 120, // 120% deduction
          },
        ],
      };
      expect(() => service.calculateBreakdown(120000, excessiveDeductions)).toThrow(
        BadRequestError
      );
    });

    it('assigns salary to employee and records revision history', async () => {
      const res = await service.assignSalary(
        orgId,
        {
          employeeId: 'emp-ada',
          salaryStructureId: 'struct-1',
          annualCTC: 120000,
          effectiveFrom: '2026-04-01',
          reason: 'Initial assignment',
        },
        actorId
      );

      expect(res.annualCTC).toBe(120000);
      expect(res.revisionHistory).toHaveLength(1);
      expect(mockRepo.assignSalary).toHaveBeenCalledWith(
        expect.objectContaining({ annualCTC: 120000, isRevision: false })
      );
    });

    it('revises salary and updates revision history tracking', async () => {
      const res = await service.reviseSalary(
        orgId,
        'emp-ada',
        {
          annualCTC: 140000,
          effectiveDate: '2026-07-01',
          reason: 'Promotion to Lead Architect',
        },
        actorId
      );

      expect(res.employeeId).toBe('emp-ada');
      expect(mockRepo.assignSalary).toHaveBeenCalledWith(
        expect.objectContaining({
          annualCTC: 140000,
          isRevision: true,
          previousCTC: 120000,
        })
      );
    });

    it('retrieves employee salary with component breakdown', async () => {
      const res = await service.getEmployeeSalary(orgId, 'emp-ada');
      expect(res.employeeCode).toBe('EMP-000001');
      expect(res.componentsBreakdown).toHaveLength(2);
      expect(res.revisionHistory[0].previousCTC).toBe(100000);
    });
  });

  // ==========================================
  // MODULE 4: PAYROLL CYCLES
  // ==========================================
  describe('PayrollCyclesService', () => {
    let mockRepo: jest.Mocked<PayrollCyclesRepository>;
    let service: PayrollCyclesService;

    const sampleCycle = {
      id: 'cycle-apr-2026',
      organizationId: orgId,
      name: 'April 2026 Payroll',
      month: 4,
      year: 2026,
      startDate: new Date('2026-04-01'),
      endDate: new Date('2026-04-30'),
      status: 'DRAFT',
      processedAt: null,
      createdAt: now,
      updatedAt: now,
      _count: { payrollRuns: 0 },
    };

    beforeEach(() => {
      mockRepo = {
        findAllByOrganization: jest.fn().mockResolvedValue({ cycles: [sampleCycle], total: 1 }),
        findByIdAndOrganization: jest.fn().mockResolvedValue(sampleCycle),
        findByMonthYear: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue(sampleCycle),
        update: jest.fn().mockResolvedValue(sampleCycle),
      } as unknown as jest.Mocked<PayrollCyclesRepository>;

      service = new PayrollCyclesService(mockRepo, mockFeatures);
    });

    it('lists and gets payroll cycle by ID', async () => {
      const list = await service.listCycles(orgId, { year: 2026 });
      expect(list.items).toHaveLength(1);
      expect(list.items[0].month).toBe(4);

      const byId = await service.getCycleById(orgId, 'cycle-apr-2026');
      expect(byId.id).toBe('cycle-apr-2026');
    });

    it('creates payroll cycle and prevents duplicate month/year', async () => {
      const created = await service.createCycle(
        orgId,
        {
          name: 'May 2026 Payroll',
          month: 5,
          year: 2026,
          startDate: '2026-05-01',
          endDate: '2026-05-31',
        },
        actorId
      );
      expect(created.name).toBe('April 2026 Payroll');

      mockRepo.findByMonthYear.mockResolvedValue(sampleCycle);
      await expect(
        service.createCycle(
          orgId,
          {
            name: 'Duplicate April',
            month: 4,
            year: 2026,
            startDate: '2026-04-01',
            endDate: '2026-04-30',
          },
          actorId
        )
      ).rejects.toThrow(ConflictError);
    });

    it('prevents modifying a LOCKED payroll cycle', async () => {
      mockRepo.findByIdAndOrganization.mockResolvedValue({
        ...sampleCycle,
        status: 'LOCKED',
      });

      await expect(
        service.updateCycle(orgId, 'cycle-apr-2026', { name: 'New Name' }, actorId)
      ).rejects.toThrow(BadRequestError);
    });
  });

  // ==========================================
  // MODULE 5: PAYROLL ENGINE (PREVIEW, PROCESS, LOCK, AUDIT MODE)
  // ==========================================
  describe('PayrollService (Payroll Engine)', () => {
    let mockRepo: jest.Mocked<PayrollRepository>;
    let service: PayrollService;

    const sampleCycle = {
      id: 'cycle-1',
      organizationId: orgId,
      name: 'April 2026',
      month: 4,
      year: 2026,
      startDate: new Date('2026-04-01'),
      endDate: new Date('2026-04-30'),
      status: 'DRAFT',
      processedAt: null,
      createdAt: now,
      updatedAt: now,
    };

    const sampleEmployeePayrollData = {
      id: 'emp-1',
      organizationId: orgId,
      userId: 'u-1',
      employeeCode: 'EMP-000001',
      user: {
        firstName: 'Ada',
        lastName: 'Lovelace',
      },
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: 'ada@nexus-ai.io',
      phone: null,
      dateOfBirth: null,
      joiningDate: now,
      status: 'ACTIVE' as const,
      employmentType: 'FULL_TIME',
      departmentId: 'dept-eng',
      teamId: null,
      designationId: null,
      managerId: null,
      shiftId: null,
      createdAt: now,
      updatedAt: now,
      shift: {
        id: 'shift-1',
        organizationId: orgId,
        name: 'Standard',
        description: null,
        startTime: '09:00',
        endTime: '18:00',
        graceMinutes: 15,
        workingDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'],
        isDefault: true,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      employeeSalaries: [
        {
          id: 'sal-1',
          organizationId: orgId,
          employeeId: 'emp-1',
          salaryStructureId: 'struct-1',
          annualCTC: 120000,
          monthlyGross: 10000,
          monthlyNetExpected: 9000,
          effectiveFrom: now,
          effectiveTo: null,
          isActive: true,
          createdAt: now,
          updatedAt: now,
          salaryStructure: {
            id: 'struct-1',
            organizationId: orgId,
            name: 'Eng Struct',
            description: null,
            isActive: true,
            createdAt: now,
            updatedAt: now,
            items: [
              {
                id: 'item-1',
                salaryStructureId: 'struct-1',
                salaryComponentId: 'comp-pf',
                value: 1000,
                valueType: 'FIXED',
                displayOrder: 1,
                createdAt: now,
                updatedAt: now,
                salaryComponent: {
                  id: 'comp-pf',
                  organizationId: orgId,
                  name: 'PF',
                  code: 'PF',
                  componentType: 'DEDUCTION',
                  calculationType: 'FIXED',
                  isTaxable: false,
                  isActive: true,
                  description: null,
                  createdAt: now,
                  updatedAt: now,
                },
              },
            ],
          },
        },
      ],
      reimbursements: [
        {
          id: 'reimb-1',
          organizationId: orgId,
          employeeId: 'emp-1',
          title: 'Internet Allowance',
          category: 'INTERNET',
          amount: 100,
          receiptUrl: null,
          reason: null,
          status: 'APPROVED',
          approvedById: actorId,
          reviewComment: 'Approved',
          reviewedAt: now,
          createdAt: now,
          updatedAt: now,
        },
      ],
      employeeLoans: [
        {
          id: 'loan-1',
          organizationId: orgId,
          employeeId: 'emp-1',
          title: 'Advance',
          principalAmount: 1000,
          interestPercentage: 0,
          monthlyDeduction: 200,
          remainingAmount: 600,
          startDate: now,
          endDate: null,
          status: 'ACTIVE',
          createdAt: now,
          updatedAt: now,
        },
      ],
      attendanceLogs: [
        {
          id: 'att-1',
          organizationId: orgId,
          employeeId: 'emp-1',
          shiftId: 'shift-1',
          attendanceDate: new Date('2026-04-01'),
          checkInAt: new Date('2026-04-01T09:00:00Z'),
          checkOutAt: new Date('2026-04-01T18:00:00Z'),
          workMinutes: 540,
          overtimeMinutes: 0,
          lateMinutes: 0,
          status: 'PRESENT',
          ipAddress: null,
          notes: null,
          regularized: false,
          regularizedBy: null,
          regularizedAt: null,
          createdAt: now,
          updatedAt: now,
        },
      ],
      leaveRequests: [],
    };

    const sampleRunFull = {
      id: 'run-1',
      organizationId: orgId,
      payrollCycleId: 'cycle-1',
      employeeId: 'emp-1',
      attendanceDays: 22,
      leaveDays: 0,
      paidDays: 30,
      lwpDays: 0,
      grossSalary: 10000,
      totalAllowances: 0,
      totalBonuses: 0,
      totalDeductions: 1200,
      netSalary: 8900,
      status: 'PROCESSED',
      processedAt: now,
      createdAt: now,
      updatedAt: now,
      employee: {
        ...sampleEmployeePayrollData,
        department: { name: 'Engineering' },
        designation: { title: 'Staff Engineer' },
      },
      payrollCycle: sampleCycle,
      payslip: {
        id: 'ps-1',
        organizationId: orgId,
        payrollRunId: 'run-1',
        employeeId: 'emp-1',
        month: 4,
        year: 2026,
        pdfUrl: '/api/v1/payslips/run-1/download',
        generatedAt: now,
        createdAt: now,
        updatedAt: now,
      },
    };

    beforeEach(() => {
      mockRepo = {
        findCycleById: jest.fn().mockResolvedValue(sampleCycle),
        findHolidaysBetween: jest.fn().mockResolvedValue([]),
        findEmployeesForPayroll: jest.fn().mockResolvedValue([sampleEmployeePayrollData]),
        findRunById: jest.fn().mockResolvedValue(sampleRunFull),
        findAllRuns: jest.fn().mockResolvedValue({ runs: [sampleRunFull], total: 1 }),
        commitPayrollProcessing: jest.fn().mockResolvedValue([sampleRunFull]),
        lockCycleAndRuns: jest.fn().mockResolvedValue({ ...sampleCycle, status: 'LOCKED' }),
      } as unknown as jest.Mocked<PayrollRepository>;

      service = new PayrollService(mockRepo, mockFeatures);
    });

    it('calculates payroll preview without committing to database (Dry-Run Mode)', async () => {
      const preview = await service.previewPayroll(orgId, 'cycle-1');
      expect(preview.isDryRun).toBe(true);
      expect(preview.summary.totalEmployees).toBe(1);
      expect(preview.runs).toHaveLength(1);
      expect(preview.runs[0].grossSalary).toBe(10000);
      expect(preview.runs[0].auditBreakdown).toBeDefined();
      expect(preview.runs[0].auditBreakdown?.formulaUsed.earnedSalary).toBe(10000);
      expect(mockRepo.commitPayrollProcessing).not.toHaveBeenCalled();
    });

    it('processes batch payroll and commits runs, payslips, and loan deductions', async () => {
      const processed = await service.processPayroll(orgId, 'cycle-1', actorId);
      expect(processed.status).toBe('COMPLETED');
      expect(processed.summary.totalEmployeesProcessed).toBe(1);
      expect(mockRepo.commitPayrollProcessing).toHaveBeenCalledWith(
        expect.objectContaining({
          cycleId: 'cycle-1',
          runs: expect.arrayContaining([
            expect.objectContaining({
              employeeId: 'emp-1',
              grossSalary: 10000,
            }),
          ]),
        })
      );
    });

    it('locks payroll cycle and all associated runs', async () => {
      const locked = await service.lockPayroll(orgId, 'cycle-1', actorId);
      expect(locked.locked).toBe(true);
      expect(mockRepo.lockCycleAndRuns).toHaveBeenCalledWith('cycle-1', orgId);
    });

    it('retrieves run by ID with Payroll Audit Mode details', async () => {
      const run = await service.getRunById(orgId, 'run-1');
      expect(run.id).toBe('run-1');
      expect(run.auditBreakdown).toBeDefined();
      expect(run.auditBreakdown?.finalSalary.netSalary).toBe(8900);
      expect(run.auditBreakdown?.deductionsUsed).toHaveLength(1);
    });
  });

  // ==========================================
  // MODULE 6: PAYSLIPS & DOWNLOAD PACKAGE
  // ==========================================
  describe('PayslipsService', () => {
    let mockRepo: jest.Mocked<PayslipsRepository>;
    let service: PayslipsService;

    const samplePayslipFull = {
      id: 'ps-100',
      organizationId: orgId,
      payrollRunId: 'run-100',
      employeeId: 'emp-ada',
      month: 4,
      year: 2026,
      pdfUrl: '/api/v1/payslips/ps-100/download',
      generatedAt: now,
      createdAt: now,
      updatedAt: now,
      employee: {
        id: 'emp-ada',
        organizationId: orgId,
        userId: 'u-ada',
        employeeCode: 'EMP-000001',
        user: {
          firstName: 'Ada',
          lastName: 'Lovelace',
        },
        firstName: 'Ada',
        lastName: 'Lovelace',
        email: 'ada@nexus-ai.io',
        phone: null,
        dateOfBirth: null,
        joiningDate: now,
        status: 'ACTIVE' as const,
        employmentType: 'FULL_TIME',
        departmentId: null,
        teamId: null,
        designationId: null,
        managerId: null,
        shiftId: null,
        createdAt: now,
        updatedAt: now,
        department: { name: 'Engineering' },
        designation: { title: 'Principal Architect' },
      },
      payrollRun: {
        id: 'run-100',
        organizationId: orgId,
        payrollCycleId: 'cycle-100',
        employeeId: 'emp-ada',
        attendanceDays: 22,
        leaveDays: 0,
        paidDays: 30,
        lwpDays: 0,
        grossSalary: 12000,
        totalAllowances: 1000,
        totalBonuses: 500,
        totalDeductions: 1500,
        netSalary: 12000,
        status: 'PROCESSED',
        processedAt: now,
        createdAt: now,
        updatedAt: now,
      },
      organization: {
        id: orgId,
        name: 'NEXUS AI HQ',
        slug: 'nexus-hq',
        domain: 'nexus-ai.io',
        industry: 'AI',
        size: '100',
        isActive: true,
        settings: {},
        createdAt: now,
        updatedAt: now,
      },
    };

    beforeEach(() => {
      mockRepo = {
        findEmployeeByUserId: jest.fn().mockResolvedValue(samplePayslipFull.employee),
        findByIdAndOrganization: jest.fn().mockResolvedValue(samplePayslipFull),
        findAllByEmployee: jest.fn().mockResolvedValue({ items: [samplePayslipFull], total: 1 }),
      } as unknown as jest.Mocked<PayslipsRepository>;

      service = new PayslipsService(mockRepo, mockFeatures);
    });

    it('lists employee personal payslips', async () => {
      const res = await service.getMyPayslips(orgId, 'u-ada', { page: 1 });
      expect(res.items).toHaveLength(1);
      expect(res.items[0].netSalary).toBe(12000);
      expect(res.items[0].period).toBe('April 2026');
    });

    it('authorizes payslip view for owner', async () => {
      const payslip = await service.getPayslipById(orgId, 'ps-100', 'u-ada', []);
      expect(payslip.employeeCode).toBe('EMP-000001');
    });

    it('authorizes payslip view for admin with payroll.read', async () => {
      const payslip = await service.getPayslipById(orgId, 'ps-100', 'u-admin', ['payroll.read']);
      expect(payslip.id).toBe('ps-100');
    });

    it('blocks unauthorized access to another employee payslip', async () => {
      mockRepo.findEmployeeByUserId.mockResolvedValue({
        ...samplePayslipFull.employee,
        id: 'different-emp-id',
      });

      await expect(
        service.getPayslipById(orgId, 'ps-100', 'u-other-emp', [])
      ).rejects.toThrow(ForbiddenError);
    });

    it('generates payslip download data with net salary in words', async () => {
      const download = await service.downloadPayslip(orgId, 'ps-100', 'u-ada', []);
      expect(download.employeeName).toBe('Ada Lovelace');
      expect(download.netSalaryWords).toContain('USD');
      expect(download.downloadUrl).toContain('/api/v1/payslips/ps-100/download');
    });
  });

  // ==========================================
  // MODULE 7: REIMBURSEMENTS WORKFLOW
  // ==========================================
  describe('ReimbursementsService', () => {
    let mockRepo: jest.Mocked<ReimbursementsRepository>;
    let service: ReimbursementsService;

    const sampleReimbursement = {
      id: 'reimb-01',
      organizationId: orgId,
      employeeId: 'emp-ada',
      title: 'Customer Dinner',
      category: 'MEALS',
      amount: 150.5,
      receiptUrl: 'https://cdn.nexus-ai.io/receipt.pdf',
      reason: 'Dinner with enterprise client',
      status: 'PENDING',
      approvedById: null,
      reviewComment: null,
      reviewedAt: null,
      createdAt: now,
      updatedAt: now,
      employee: {
        id: 'emp-ada',
        organizationId: orgId,
        userId: 'u-ada',
        employeeCode: 'EMP-000001',
        user: {
          firstName: 'Ada',
          lastName: 'Lovelace',
        },
        firstName: 'Ada',
        lastName: 'Lovelace',
        email: 'ada@nexus-ai.io',
        phone: null,
        dateOfBirth: null,
        joiningDate: now,
        status: 'ACTIVE' as const,
        employmentType: 'FULL_TIME',
        departmentId: null,
        teamId: null,
        designationId: null,
        managerId: null,
        shiftId: null,
        createdAt: now,
        updatedAt: now,
        department: { name: 'Executive' },
      },
    };

    beforeEach(() => {
      mockRepo = {
        findEmployeeByUserId: jest.fn().mockResolvedValue(sampleReimbursement.employee),
        findEmployeeById: jest.fn().mockResolvedValue(sampleReimbursement.employee),
        findByIdAndOrganization: jest.fn().mockResolvedValue(sampleReimbursement),
        findAllByOrganization: jest.fn().mockResolvedValue({ items: [sampleReimbursement], total: 1 }),
        create: jest.fn().mockResolvedValue(sampleReimbursement),
        updateStatus: jest.fn().mockResolvedValue({
          ...sampleReimbursement,
          status: 'APPROVED',
          approvedById: actorId,
          reviewedAt: now,
        }),
      } as unknown as jest.Mocked<ReimbursementsRepository>;

      service = new ReimbursementsService(mockRepo, mockFeatures);
    });

    it('submits a new reimbursement request in PENDING status', async () => {
      const created = await service.requestReimbursement(orgId, 'u-ada', {
        title: 'Customer Dinner',
        category: 'MEALS',
        amount: 150.5,
      });
      expect(created.status).toBe('PENDING');
      expect(mockRepo.create).toHaveBeenCalled();
    });

    it('approves a PENDING reimbursement request', async () => {
      const approved = await service.approveReimbursement(orgId, 'reimb-01', actorId, {
        reviewComment: 'Approved for payroll',
      });
      expect(approved.status).toBe('APPROVED');
      expect(mockRepo.updateStatus).toHaveBeenCalledWith('reimb-01', expect.objectContaining({ status: 'APPROVED' }));
    });

    it('rejects a PENDING reimbursement request', async () => {
      mockRepo.updateStatus.mockResolvedValue({
        ...sampleReimbursement,
        status: 'REJECTED',
        approvedById: actorId,
        reviewedAt: now,
      });

      const rejected = await service.rejectReimbursement(orgId, 'reimb-01', actorId, {
        reviewComment: 'Receipt illegible',
      });
      expect(rejected.status).toBe('REJECTED');
    });

    it('prevents approving an already approved or rejected reimbursement', async () => {
      mockRepo.findByIdAndOrganization.mockResolvedValue({
        ...sampleReimbursement,
        status: 'APPROVED',
      });

      await expect(
        service.approveReimbursement(orgId, 'reimb-01', actorId, {})
      ).rejects.toThrow(BadRequestError);
    });
  });

  // ==========================================
  // MODULE 8: LOANS & ADVANCES MANAGEMENT
  // ==========================================
  describe('LoansService', () => {
    let mockRepo: jest.Mocked<LoansRepository>;
    let service: LoansService;

    const sampleLoan = {
      id: 'loan-01',
      organizationId: orgId,
      employeeId: 'emp-ada',
      title: 'Relocation Advance',
      principalAmount: 3000,
      interestPercentage: 0,
      monthlyDeduction: 500,
      remainingAmount: 3000,
      startDate: new Date('2026-05-01'),
      endDate: null,
      status: 'ACTIVE',
      createdAt: now,
      updatedAt: now,
      employee: {
        id: 'emp-ada',
        organizationId: orgId,
        userId: 'u-ada',
        employeeCode: 'EMP-000001',
        user: {
          firstName: 'Ada',
          lastName: 'Lovelace',
        },
        firstName: 'Ada',
        lastName: 'Lovelace',
        email: 'ada@nexus-ai.io',
        phone: null,
        dateOfBirth: null,
        joiningDate: now,
        status: 'ACTIVE' as const,
        employmentType: 'FULL_TIME',
        departmentId: null,
        teamId: null,
        designationId: null,
        managerId: null,
        shiftId: null,
        createdAt: now,
        updatedAt: now,
        department: { name: 'Executive' },
      },
    };

    beforeEach(() => {
      mockRepo = {
        findEmployeeById: jest.fn().mockResolvedValue(sampleLoan.employee),
        findByIdAndOrganization: jest.fn().mockResolvedValue(sampleLoan),
        findAllByOrganization: jest.fn().mockResolvedValue({ items: [sampleLoan], total: 1 }),
        create: jest.fn().mockResolvedValue(sampleLoan),
        update: jest.fn().mockResolvedValue(sampleLoan),
      } as unknown as jest.Mocked<LoansRepository>;

      service = new LoansService(mockRepo, mockFeatures);
    });

    it('creates loan with calculated interest', async () => {
      const created = await service.createLoan(
        orgId,
        {
          employeeId: 'emp-ada',
          title: 'Relocation Advance',
          principalAmount: 3000,
          interestPercentage: 10,
          monthlyDeduction: 500,
          startDate: '2026-05-01',
        },
        actorId
      );
      expect(created.title).toBe('Relocation Advance');
      expect(mockRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({ remainingAmount: 3300 })
      );
    });

    it('updates loan and marks COMPLETED if remaining amount reaches zero', async () => {
      mockRepo.update.mockResolvedValue({
        ...sampleLoan,
        remainingAmount: 0,
        status: 'COMPLETED',
      });

      const updated = await service.updateLoan(
        orgId,
        'loan-01',
        { remainingAmount: 0 },
        actorId
      );
      expect(updated.status).toBe('COMPLETED');
    });

    it('prevents modifying COMPLETED or CANCELLED loans', async () => {
      mockRepo.findByIdAndOrganization.mockResolvedValue({
        ...sampleLoan,
        status: 'COMPLETED',
      });

      await expect(
        service.updateLoan(orgId, 'loan-01', { monthlyDeduction: 100 }, actorId)
      ).rejects.toThrow(BadRequestError);
    });
  });

  // ==========================================
  // MODULE 9: COMPENSATION ANALYTICS, BENCHMARK & SIMULATOR
  // ==========================================
  describe('CompensationService', () => {
    let mockRepo: jest.Mocked<CompensationRepository>;
    let service: CompensationService;

    const sampleEmployees = [
      {
        id: 'emp-1',
        organizationId: orgId,
        userId: 'u-1',
        employeeCode: 'EMP-000001',
        user: {
          firstName: 'Ada',
          lastName: 'Lovelace',
        },
        firstName: 'Ada',
        lastName: 'Lovelace',
        email: 'ada@nexus-ai.io',
        phone: null,
        dateOfBirth: null,
        joiningDate: now,
        status: 'ACTIVE' as const,
        employmentType: 'FULL_TIME',
        departmentId: 'dept-eng',
        teamId: null,
        designationId: 'desig-arch',
        managerId: null,
        shiftId: null,
        createdAt: now,
        updatedAt: now,
        department: {
          id: 'dept-eng',
          organizationId: orgId,
          name: 'Engineering',
          code: 'ENG',
          description: null,
          parentDepartmentId: null,
          createdAt: now,
          updatedAt: now,
        },
        designation: {
          id: 'desig-arch',
          organizationId: orgId,
          title: 'Chief Architect',
          code: 'ARCH',
          description: null,
          level: 'L7',
          createdAt: now,
          updatedAt: now,
        },
        employeeSalaries: [
          {
            id: 'sal-1',
            organizationId: orgId,
            employeeId: 'emp-1',
            salaryStructureId: 'struct-1',
            annualCTC: 200000,
            monthlyGross: 16666.67,
            monthlyNetExpected: 14000,
            effectiveFrom: now,
            effectiveTo: null,
            isActive: true,
            createdAt: now,
            updatedAt: now,
          },
        ],
      },
      {
        id: 'emp-2',
        organizationId: orgId,
        userId: 'u-2',
        employeeCode: 'EMP-000002',
        user: {
          firstName: 'Charles',
          lastName: 'Babbage',
        },
        firstName: 'Charles',
        lastName: 'Babbage',
        email: 'charles@nexus-ai.io',
        phone: null,
        dateOfBirth: null,
        joiningDate: now,
        status: 'ACTIVE' as const,
        employmentType: 'FULL_TIME',
        departmentId: 'dept-eng',
        teamId: null,
        designationId: 'desig-eng',
        managerId: null,
        shiftId: null,
        createdAt: now,
        updatedAt: now,
        department: {
          id: 'dept-eng',
          organizationId: orgId,
          name: 'Engineering',
          code: 'ENG',
          description: null,
          parentDepartmentId: null,
          createdAt: now,
          updatedAt: now,
        },
        designation: {
          id: 'desig-eng',
          organizationId: orgId,
          title: 'Software Engineer',
          code: 'SWE',
          description: null,
          level: 'L3',
          createdAt: now,
          updatedAt: now,
        },
        employeeSalaries: [
          {
            id: 'sal-2',
            organizationId: orgId,
            employeeId: 'emp-2',
            salaryStructureId: 'struct-1',
            annualCTC: 100000,
            monthlyGross: 8333.33,
            monthlyNetExpected: 7000,
            effectiveFrom: now,
            effectiveTo: null,
            isActive: true,
            createdAt: now,
            updatedAt: now,
          },
        ],
      },
    ];

    beforeEach(() => {
      mockRepo = {
        getEmployeesWithActiveSalary: jest.fn().mockResolvedValue(sampleEmployees),
        getCompletedPayrollRuns: jest.fn().mockResolvedValue([
          {
            id: 'run-1',
            organizationId: orgId,
            payrollCycleId: 'cycle-1',
            employeeId: 'emp-1',
            attendanceDays: 22,
            leaveDays: 0,
            paidDays: 30,
            lwpDays: 0,
            grossSalary: 16666.67,
            totalAllowances: 0,
            totalBonuses: 0,
            totalDeductions: 2000,
            netSalary: 14666.67,
            status: 'COMPLETED',
            processedAt: now,
            createdAt: now,
            updatedAt: now,
            payrollCycle: {
              id: 'cycle-1',
              organizationId: orgId,
              name: 'March 2026',
              month: 3,
              year: 2026,
              startDate: now,
              endDate: now,
              status: 'COMPLETED',
              processedAt: now,
              createdAt: now,
              updatedAt: now,
            },
          },
        ]),
      } as unknown as jest.Mocked<CompensationRepository>;

      service = new CompensationService(mockRepo, mockFeatures);
    });

    it('generates Employee Cost Dashboard with metrics, highest/lowest paid, and monthly trends', async () => {
      const dashboard = await service.getDashboard(orgId);
      expect(dashboard.summary.totalEmployeesWithSalary).toBe(2);
      expect(dashboard.summary.totalAnnualPayrollCost).toBe(300000);
      expect(dashboard.summary.averageAnnualCTC).toBe(150000);
      expect(dashboard.highestPaid[0].employeeCode).toBe('EMP-000001');
      expect(dashboard.lowestPaid[0].employeeCode).toBe('EMP-000002');
      expect(dashboard.departmentPayrollCosts).toHaveLength(1);
      expect(dashboard.departmentPayrollCosts[0].percentageOfTotal).toBe(100);
      expect(dashboard.salaryDistribution).toHaveLength(4);
      expect(dashboard.monthlyCostTrend).toHaveLength(1);
    });

    it('generates Compensation Benchmark Report across bands, levels, and departments', async () => {
      const benchmark = await service.getBenchmark(orgId);
      expect(benchmark.bandWiseCost.length).toBeGreaterThan(0);
      expect(benchmark.levelWiseCost).toHaveLength(2);
      expect(benchmark.departmentWiseCost).toHaveLength(1);
      expect(benchmark.departmentWiseCost[0].avgCTC).toBe(150000);
    });

    it('simulates 12% salary increment and projects organizational and departmental impact', async () => {
      const simulation = await service.simulateIncrement(orgId, { percentage: 12 });
      expect(simulation.simulatedPercentage).toBe(12);
      expect(simulation.organizationCostImpact.currentTotalAnnualCTC).toBe(300000);
      expect(simulation.organizationCostImpact.projectedTotalAnnualCTC).toBe(336000);
      expect(simulation.organizationCostImpact.additionalAnnualCost).toBe(36000);
      expect(simulation.departmentCostImpact[0].additionalCost).toBe(36000);
    });
  });
});
