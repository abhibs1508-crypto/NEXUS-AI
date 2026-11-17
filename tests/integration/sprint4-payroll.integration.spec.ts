import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/config/database';
import { jwtService } from '../../src/core/auth/jwt.service';
import { ALL_PERMISSIONS, SystemRole } from '../../src/core/rbac/rbac.constants';
import { auditService } from '../../src/modules/audit/audit.service';
import { featuresService } from '../../src/modules/features/features.service';
import { salaryComponentsService } from '../../src/modules/salary-components/salary-components.service';
import { salaryStructuresService } from '../../src/modules/salary-structures/salary-structures.service';
import { employeeSalaryService } from '../../src/modules/employee-salary/employee-salary.service';
import { payrollCyclesService } from '../../src/modules/payroll-cycles/payroll-cycles.service';
import { payrollService } from '../../src/modules/payroll/payroll.service';
import { payslipsService } from '../../src/modules/payslips/payslips.service';
import { reimbursementsService } from '../../src/modules/reimbursements/reimbursements.service';
import { loansService } from '../../src/modules/loans/loans.service';
import { compensationService } from '../../src/modules/compensation/compensation.service';

describe('Sprint 4: Payroll & Workforce Finance Integration Tests (Supertest)', () => {
  const orgId = '22222222-2222-4222-8222-222222222222';
  const userId = '11111111-1111-4111-8111-111111111111';
  const sessionId = '99999999-9999-4999-8999-999999999999';
  const sampleCompId = '33333333-3333-4333-8333-333333333333';
  const sampleStructId = '44444444-4444-4444-8444-444444444444';
  const sampleEmpId = '55555555-5555-4555-8555-555555555555';
  const sampleCycleId = '66666666-6666-4666-8666-666666666666';
  const samplePayslipId = '77777777-7777-4777-8777-777777777777';
  const sampleReimbId = '88888888-8888-4888-8888-888888888888';
  const sampleLoanId = '99999999-8888-4999-8999-999999999999';
  const now = new Date();
  let validAccessToken: string;

  beforeEach(() => {
    validAccessToken = jwtService.generateAccessToken({
      sub: userId,
      orgId,
      email: 'finance@nexus-ai.io',
      sessionId,
      roles: [SystemRole.ORGANIZATION_OWNER],
      permissions: ALL_PERMISSIONS.map((p) => p.name),
    });

    jest.spyOn(prisma.userSession, 'findUnique').mockResolvedValue({
      id: sessionId,
      userId,
      organizationId: orgId,
      refreshTokenHash: 'hash',
      tokenFamily: 'fam-payroll',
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
        email: 'finance@nexus-ai.io',
        status: 'ACTIVE',
        organization: {
          id: orgId,
          name: 'NEXUS AI Enterprise',
          slug: 'nexus-enterprise',
          isActive: true,
        },
        userRoles: [
          {
            role: {
              name: SystemRole.ORGANIZATION_OWNER,
              rolePermissions: ALL_PERMISSIONS.map((p) => ({
                permission: { name: p.name },
              })),
            },
          },
        ],
      },
    } as unknown as Awaited<ReturnType<typeof prisma.userSession.findUnique>>);

    jest.spyOn(auditService, 'record').mockResolvedValue(null);
    jest.spyOn(featuresService, 'isFeatureEnabled').mockResolvedValue(true);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // ==========================================
  // MODULE 1: SALARY COMPONENTS
  // ==========================================
  describe('Salary Components API (/api/v1/salary-components)', () => {
    const sampleComp = {
      id: sampleCompId,
      organizationId: orgId,
      name: 'Basic Pay',
      code: 'BASIC',
      componentType: 'EARNING',
      calculationType: 'PERCENTAGE',
      isTaxable: true,
      isActive: true,
      description: '50% of CTC',
      structureUsageCount: 2,
      createdAt: now,
      updatedAt: now,
    };

    it('GET /api/v1/salary-components returns paginated components', async () => {
      jest.spyOn(salaryComponentsService, 'listComponents').mockResolvedValueOnce({
        items: [sampleComp],
        pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
      });

      const res = await request(app)
        .get('/api/v1/salary-components')
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.items).toHaveLength(1);
      expect(res.body.data.items[0].code).toBe('BASIC');
    });

    it('POST /api/v1/salary-components creates a new component', async () => {
      jest.spyOn(salaryComponentsService, 'createComponent').mockResolvedValueOnce({
        ...sampleComp,
        id: sampleCompId,
        name: 'House Rent Allowance',
        code: 'HRA',
      });

      const res = await request(app)
        .post('/api/v1/salary-components')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          name: 'House Rent Allowance',
          code: 'HRA',
          componentType: 'EARNING',
          calculationType: 'PERCENTAGE',
          isTaxable: true,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.code).toBe('HRA');
    });

    it('PATCH /api/v1/salary-components/:id updates component', async () => {
      jest.spyOn(salaryComponentsService, 'updateComponent').mockResolvedValueOnce({
        ...sampleComp,
        name: 'HRA Updated',
      });

      const res = await request(app)
        .patch(`/api/v1/salary-components/${sampleCompId}`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ name: 'HRA Updated' });

      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe('HRA Updated');
    });

    it('DELETE /api/v1/salary-components/:id removes component', async () => {
      jest.spyOn(salaryComponentsService, 'deleteComponent').mockResolvedValueOnce({ deleted: true });

      const res = await request(app)
        .delete(`/api/v1/salary-components/${sampleCompId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.deleted).toBe(true);
    });
  });

  // ==========================================
  // MODULE 2: SALARY STRUCTURES
  // ==========================================
  describe('Salary Structures API (/api/v1/salary-structures)', () => {
    const sampleStruct = {
      id: sampleStructId,
      organizationId: orgId,
      name: 'Engineering Compensation',
      description: 'Tech band',
      isActive: true,
      assignedEmployeesCount: 12,
      items: [],
      createdAt: now,
      updatedAt: now,
    };

    it('GET /api/v1/salary-structures lists structures', async () => {
      jest.spyOn(salaryStructuresService, 'listStructures').mockResolvedValueOnce({
        items: [sampleStruct],
        pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
      });

      const res = await request(app)
        .get('/api/v1/salary-structures')
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.items).toHaveLength(1);
    });

    it('POST /api/v1/salary-structures creates a structure with items', async () => {
      jest.spyOn(salaryStructuresService, 'createStructure').mockResolvedValueOnce(sampleStruct);

      const res = await request(app)
        .post('/api/v1/salary-structures')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          name: 'Engineering Compensation',
          items: [
            {
              salaryComponentId: sampleCompId,
              value: 50,
              valueType: 'PERCENTAGE',
              displayOrder: 1,
            },
          ],
        });

      expect(res.status).toBe(201);
      expect(res.body.data.name).toBe('Engineering Compensation');
    });

    it('GET /api/v1/salary-structures/:id returns single structure', async () => {
      jest.spyOn(salaryStructuresService, 'getStructureById').mockResolvedValueOnce(sampleStruct);

      const res = await request(app)
        .get(`/api/v1/salary-structures/${sampleStructId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(sampleStructId);
    });

    it('DELETE /api/v1/salary-structures/:id removes structure', async () => {
      jest.spyOn(salaryStructuresService, 'deleteStructure').mockResolvedValueOnce({ deleted: true });

      const res = await request(app)
        .delete(`/api/v1/salary-structures/${sampleStructId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.deleted).toBe(true);
    });
  });

  // ==========================================
  // MODULE 3: EMPLOYEE SALARY
  // ==========================================
  describe('Employee Salary API (/api/v1/employee-salary)', () => {
    const sampleEmpSal = {
      id: 'sal-1',
      organizationId: orgId,
      employeeId: sampleEmpId,
      employeeCode: 'EMP-000001',
      employeeName: 'Ada Lovelace',
      salaryStructureId: sampleStructId,
      salaryStructureName: 'Eng Base',
      annualCTC: 120000,
      monthlyGross: 10000,
      monthlyNetExpected: 9000,
      effectiveFrom: now,
      effectiveTo: null,
      isActive: true,
      componentsBreakdown: [],
      revisionHistory: [],
      createdAt: now,
      updatedAt: now,
    };

    it('GET /api/v1/employee-salary/:employeeId returns salary breakdown', async () => {
      jest.spyOn(employeeSalaryService, 'getEmployeeSalary').mockResolvedValueOnce(sampleEmpSal);

      const res = await request(app)
        .get(`/api/v1/employee-salary/${sampleEmpId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.annualCTC).toBe(120000);
    });

    it('POST /api/v1/employee-salary assigns salary', async () => {
      jest.spyOn(employeeSalaryService, 'assignSalary').mockResolvedValueOnce(sampleEmpSal);

      const res = await request(app)
        .post('/api/v1/employee-salary')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          employeeId: sampleEmpId,
          salaryStructureId: sampleStructId,
          annualCTC: 120000,
          effectiveFrom: '2026-04-01',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.employeeId).toBe(sampleEmpId);
    });

    it('PATCH /api/v1/employee-salary/:employeeId revises CTC', async () => {
      jest.spyOn(employeeSalaryService, 'reviseSalary').mockResolvedValueOnce({
        ...sampleEmpSal,
        annualCTC: 140000,
      });

      const res = await request(app)
        .patch(`/api/v1/employee-salary/${sampleEmpId}`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          annualCTC: 140000,
          effectiveDate: '2026-07-01',
          reason: 'Mid-year promotion',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.annualCTC).toBe(140000);
    });
  });

  // ==========================================
  // MODULE 4: PAYROLL CYCLES
  // ==========================================
  describe('Payroll Cycles API (/api/v1/payroll-cycles)', () => {
    const sampleCycle = {
      id: sampleCycleId,
      organizationId: orgId,
      name: 'April 2026',
      month: 4,
      year: 2026,
      startDate: new Date('2026-04-01'),
      endDate: new Date('2026-04-30'),
      status: 'DRAFT',
      counts: { payrollRuns: 0 },
      processedAt: null,
      createdAt: now,
      updatedAt: now,
    };

    it('GET /api/v1/payroll-cycles lists cycles', async () => {
      jest.spyOn(payrollCyclesService, 'listCycles').mockResolvedValueOnce({
        items: [sampleCycle],
        pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
      });

      const res = await request(app)
        .get('/api/v1/payroll-cycles')
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.items[0].month).toBe(4);
    });

    it('POST /api/v1/payroll-cycles creates new cycle', async () => {
      jest.spyOn(payrollCyclesService, 'createCycle').mockResolvedValueOnce(sampleCycle);

      const res = await request(app)
        .post('/api/v1/payroll-cycles')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          name: 'April 2026',
          month: 4,
          year: 2026,
          startDate: '2026-04-01',
          endDate: '2026-04-30',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(sampleCycleId);
    });
  });

  // ==========================================
  // MODULE 5: PAYROLL ENGINE
  // ==========================================
  describe('Payroll Engine API (/api/v1/payroll)', () => {
    it('POST /api/v1/payroll/preview runs dry run preview', async () => {
      jest.spyOn(payrollService, 'previewPayroll').mockResolvedValueOnce({
        payrollCycleId: sampleCycleId,
        cycleName: 'April 2026',
        month: 4,
        year: 2026,
        startDate: new Date('2026-04-01'),
        endDate: new Date('2026-04-30'),
        isDryRun: true,
        summary: {
          totalEmployees: 1,
          totalGrossPayroll: 10000,
          totalNetPayroll: 8900,
          totalDeductions: 1100,
          totalBonuses: 0,
          totalReimbursements: 0,
          totalLoanRecovery: 0,
        },
        runs: [],
      });

      const res = await request(app)
        .post('/api/v1/payroll/preview')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ payrollCycleId: sampleCycleId });

      expect(res.status).toBe(200);
      expect(res.body.data.summary.totalEmployees).toBe(1);
    });

    it('POST /api/v1/payroll/process executes batch payroll run', async () => {
      jest.spyOn(payrollService, 'processPayroll').mockResolvedValueOnce({
        payrollCycleId: sampleCycleId,
        cycleName: 'April 2026',
        month: 4,
        year: 2026,
        isDryRun: false,
        status: 'COMPLETED',
        processedAt: now,
        summary: {
          totalEmployeesProcessed: 1,
          totalGrossPayroll: 10000,
          totalNetPayroll: 8900,
          totalDeductions: 1100,
          totalBonuses: 0,
          totalReimbursementsPaid: 0,
          totalLoanDeductions: 0,
          payslipsGenerated: 1,
        },
        runs: [],
      });

      const res = await request(app)
        .post('/api/v1/payroll/process')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ payrollCycleId: sampleCycleId });

      expect(res.status).toBe(201);
      expect(res.body.data.status).toBe('COMPLETED');
    });

    it('POST /api/v1/payroll/lock locks payroll cycle', async () => {
      jest.spyOn(payrollService, 'lockPayroll').mockResolvedValueOnce({
        locked: true,
        cycleId: sampleCycleId,
      });

      const res = await request(app)
        .post('/api/v1/payroll/lock')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ payrollCycleId: sampleCycleId });

      expect(res.status).toBe(200);
      expect(res.body.data.locked).toBe(true);
    });
  });

  // ==========================================
  // MODULE 6: PAYSLIPS
  // ==========================================
  describe('Payslips API (/api/v1/payslips)', () => {
    it('GET /api/v1/payslips/me lists employee payslips', async () => {
      jest.spyOn(payslipsService, 'getMyPayslips').mockResolvedValueOnce({
        items: [
          {
            id: samplePayslipId,
            organizationId: orgId,
            payrollRunId: 'run-1',
            employeeId: sampleEmpId,
            employeeCode: 'EMP-000001',
            employeeName: 'Ada Lovelace',
            month: 4,
            year: 2026,
            period: 'April 2026',
            grossSalary: 10000,
            totalAllowances: 0,
            totalBonuses: 0,
            totalDeductions: 1100,
            netSalary: 8900,
            pdfUrl: `/api/v1/payslips/${samplePayslipId}/download`,
            generatedAt: now,
            createdAt: now,
          },
        ],
        pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
      });

      const res = await request(app)
        .get('/api/v1/payslips/me')
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.items[0].netSalary).toBe(8900);
    });

    it('GET /api/v1/payslips/:id/download retrieves payslip payload', async () => {
      jest.spyOn(payslipsService, 'downloadPayslip').mockResolvedValueOnce({
        payslipId: samplePayslipId,
        organizationName: 'NEXUS AI HQ',
        organizationSlug: 'nexus-hq',
        employeeCode: 'EMP-000001',
        employeeName: 'Ada Lovelace',
        departmentName: 'Engineering',
        designationTitle: 'Principal Architect',
        month: 4,
        year: 2026,
        period: 'April 2026',
        attendanceDays: 22,
        paidDays: 30,
        lwpDays: 0,
        grossSalary: 10000,
        totalAllowances: 0,
        totalBonuses: 0,
        totalDeductions: 1100,
        netSalary: 8900,
        netSalaryWords: 'Eight Thousand Nine Hundred',
        downloadUrl: `/api/v1/payslips/${samplePayslipId}/download`,
        generatedAt: now,
      });

      const res = await request(app)
        .get(`/api/v1/payslips/${samplePayslipId}/download`)
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.netSalaryWords).toBe('Eight Thousand Nine Hundred');
    });
  });

  // ==========================================
  // MODULE 7: REIMBURSEMENTS
  // ==========================================
  describe('Reimbursements API (/api/v1/reimbursements)', () => {
    it('POST /api/v1/reimbursements submits request', async () => {
      jest.spyOn(reimbursementsService, 'requestReimbursement').mockResolvedValueOnce({
        id: sampleReimbId,
        organizationId: orgId,
        employeeId: sampleEmpId,
        employeeCode: 'EMP-000001',
        employeeName: 'Ada Lovelace',
        title: 'Team Offsite Lunch',
        category: 'MEALS',
        amount: 240,
        receiptUrl: 'https://cdn.nexus-ai.io/receipt.pdf',
        reason: 'Q2 Strategy session',
        status: 'PENDING',
        approvedById: null,
        reviewComment: null,
        reviewedAt: null,
        createdAt: now,
        updatedAt: now,
      });

      const res = await request(app)
        .post('/api/v1/reimbursements')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          title: 'Team Offsite Lunch',
          category: 'MEALS',
          amount: 240,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.status).toBe('PENDING');
    });

    it('PATCH /api/v1/reimbursements/:id/approve approves request', async () => {
      jest.spyOn(reimbursementsService, 'approveReimbursement').mockResolvedValueOnce({
        id: sampleReimbId,
        organizationId: orgId,
        employeeId: sampleEmpId,
        employeeCode: 'EMP-000001',
        employeeName: 'Ada Lovelace',
        title: 'Team Offsite Lunch',
        category: 'MEALS',
        amount: 240,
        receiptUrl: null,
        reason: null,
        status: 'APPROVED',
        approvedById: userId,
        reviewComment: 'Approved',
        reviewedAt: now,
        createdAt: now,
        updatedAt: now,
      });

      const res = await request(app)
        .patch(`/api/v1/reimbursements/${sampleReimbId}/approve`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ reviewComment: 'Approved' });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('APPROVED');
    });
  });

  // ==========================================
  // MODULE 8: LOANS & ADVANCES
  // ==========================================
  describe('Loans API (/api/v1/loans)', () => {
    it('POST /api/v1/loans creates loan', async () => {
      jest.spyOn(loansService, 'createLoan').mockResolvedValueOnce({
        id: sampleLoanId,
        organizationId: orgId,
        employeeId: sampleEmpId,
        employeeCode: 'EMP-000001',
        employeeName: 'Ada Lovelace',
        title: 'Education Advance',
        principalAmount: 5000,
        interestPercentage: 0,
        monthlyDeduction: 500,
        remainingAmount: 5000,
        startDate: new Date('2026-05-01'),
        endDate: null,
        status: 'ACTIVE',
        createdAt: now,
        updatedAt: now,
      });

      const res = await request(app)
        .post('/api/v1/loans')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          employeeId: sampleEmpId,
          title: 'Education Advance',
          principalAmount: 5000,
          monthlyDeduction: 500,
          startDate: '2026-05-01',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.remainingAmount).toBe(5000);
    });

    it('GET /api/v1/loans lists loans', async () => {
      jest.spyOn(loansService, 'listLoans').mockResolvedValueOnce({
        items: [],
        pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
      });

      const res = await request(app)
        .get('/api/v1/loans')
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.items).toEqual([]);
    });
  });

  // ==========================================
  // MODULE 9: COMPENSATION ANALYTICS & SIMULATOR
  // ==========================================
  describe('Compensation Analytics API (/api/v1/compensation)', () => {
    it('GET /api/v1/compensation/dashboard returns org compensation summary', async () => {
      jest.spyOn(compensationService, 'getDashboard').mockResolvedValueOnce({
        generatedAt: now,
        summary: {
          totalEmployeesWithSalary: 4,
          totalAnnualPayrollCost: 500000,
          totalMonthlyGrossCost: 41666.67,
          averageAnnualCTC: 125000,
          averageMonthlyGross: 10416.67,
        },
        highestPaid: [],
        lowestPaid: [],
        departmentPayrollCosts: [],
        salaryDistribution: [],
        monthlyCostTrend: [],
      });

      const res = await request(app)
        .get('/api/v1/compensation/dashboard')
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.summary.totalAnnualPayrollCost).toBe(500000);
    });

    it('GET /api/v1/compensation/simulate-increment runs salary increment simulation', async () => {
      jest.spyOn(compensationService, 'simulateIncrement').mockResolvedValueOnce({
        simulatedPercentage: 10,
        departmentFilter: undefined,
        generatedAt: now,
        organizationCostImpact: {
          currentTotalAnnualCTC: 500000,
          projectedTotalAnnualCTC: 550000,
          additionalAnnualCost: 50000,
          currentMonthlyGross: 41666.67,
          projectedMonthlyGross: 45833.34,
          additionalMonthlyCost: 4166.67,
          percentageIncrease: 10,
        },
        departmentCostImpact: [],
      });

      const res = await request(app)
        .get('/api/v1/compensation/increment-simulator?percentage=10')
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.organizationCostImpact.additionalAnnualCost).toBe(50000);
    });
  });
});
