import { FeatureFlagKey } from '../features/features.constants';
import { featuresService, FeaturesService } from '../features/features.service';
import {
  CompensationRepository,
  compensationRepository,
} from './compensation.repository';
import {
  CompensationBenchmarkDto,
  CompensationDashboardDto,
  DepartmentCostItem,
  IncrementSimulatorDto,
  IncrementSimulatorQueryDto,
} from './compensation.types';

export class CompensationService {
  constructor(
    private readonly repository: CompensationRepository = compensationRepository,
    private readonly features: FeaturesService = featuresService
  ) {}

  private async assertPayrollFeaturesEnabled(organizationId: string): Promise<void> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.PAYROLL);
  }

  public async getDashboard(organizationId: string): Promise<CompensationDashboardDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const employees = await this.repository.getEmployeesWithActiveSalary(organizationId);

    let totalAnnualCTC = 0;
    let totalMonthlyGross = 0;

    const empList = employees.map((emp) => {
      const activeSalary = emp.employeeSalaries[0];
      const annualCTC = activeSalary ? activeSalary.annualCTC : 0;
      const monthlyGross = activeSalary ? activeSalary.monthlyGross : 0;

      totalAnnualCTC += annualCTC;
      totalMonthlyGross += monthlyGross;

      return {
        employeeId: emp.id,
        employeeCode: emp.employeeCode,
        employeeName: `${emp.user.firstName} ${emp.user.lastName}`,
        departmentId: emp.department?.id || 'unassigned',
        departmentName: emp.department?.name || 'Unassigned',
        designationTitle: emp.designation?.title || 'Staff',
        annualCTC,
        monthlyGross,
      };
    });

    const totalCount = empList.length;
    const averageAnnualCTC =
      totalCount > 0 ? Math.round((totalAnnualCTC / totalCount) * 100) / 100 : 0;
    const averageMonthlyGross =
      totalCount > 0 ? Math.round((totalMonthlyGross / totalCount) * 100) / 100 : 0;

    // Highest and Lowest Paid
    const sortedByCTC = [...empList].sort((a, b) => b.annualCTC - a.annualCTC);
    const highestPaid = sortedByCTC.slice(0, 5).map((e) => ({
      employeeId: e.employeeId,
      employeeCode: e.employeeCode,
      employeeName: e.employeeName,
      designationTitle: e.designationTitle,
      departmentName: e.departmentName,
      annualCTC: e.annualCTC,
    }));
    const lowestPaid = [...sortedByCTC]
      .reverse()
      .slice(0, 5)
      .map((e) => ({
        employeeId: e.employeeId,
        employeeCode: e.employeeCode,
        employeeName: e.employeeName,
        designationTitle: e.designationTitle,
        departmentName: e.departmentName,
        annualCTC: e.annualCTC,
      }));

    // Department costs
    const deptMap = new Map<string, { name: string; count: number; total: number }>();
    for (const e of empList) {
      const entry = deptMap.get(e.departmentId) || {
        name: e.departmentName,
        count: 0,
        total: 0,
      };
      entry.count += 1;
      entry.total += e.annualCTC;
      deptMap.set(e.departmentId, entry);
    }

    const departmentPayrollCosts: DepartmentCostItem[] = [];
    for (const [deptId, dData] of deptMap.entries()) {
      const percentageOfTotal =
        totalAnnualCTC > 0
          ? Math.round(((dData.total / totalAnnualCTC) * 100) * 100) / 100
          : 0;

      departmentPayrollCosts.push({
        departmentId: deptId,
        departmentName: dData.name,
        employeeCount: dData.count,
        totalAnnualCTC: Math.round(dData.total * 100) / 100,
        averageAnnualCTC:
          dData.count > 0 ? Math.round((dData.total / dData.count) * 100) / 100 : 0,
        percentageOfTotal,
      });
    }

    // Salary Distribution Brackets
    const brackets = [
      { label: '< $50,000', min: 0, max: 50000 },
      { label: '$50,000 - $100,000', min: 50000, max: 100000 },
      { label: '$100,000 - $150,000', min: 100000, max: 150000 },
      { label: '> $150,000', min: 150000, max: Infinity },
    ];

    const salaryDistribution = brackets.map((b) => {
      const inBracket = empList.filter(
        (e) => e.annualCTC >= b.min && (b.max === Infinity ? true : e.annualCTC < b.max)
      );
      const totalCTC = inBracket.reduce((sum, e) => sum + e.annualCTC, 0);
      return {
        bracket: b.label,
        employeeCount: inBracket.length,
        totalCTC: Math.round(totalCTC * 100) / 100,
        percentage:
          totalCount > 0
            ? Math.round(((inBracket.length / totalCount) * 100) * 100) / 100
            : 0,
      };
    });

    // Monthly Cost Trend from completed runs
    const pastRuns = await this.repository.getCompletedPayrollRuns(organizationId);
    const trendMap = new Map<
      string,
      {
        month: number;
        year: number;
        headcount: number;
        totalGross: number;
        totalNet: number;
      }
    >();

    for (const r of pastRuns) {
      const key = `${r.payrollCycle.year}-${r.payrollCycle.month}`;
      const entry = trendMap.get(key) || {
        month: r.payrollCycle.month,
        year: r.payrollCycle.year,
        headcount: 0,
        totalGross: 0,
        totalNet: 0,
      };
      entry.headcount += 1;
      entry.totalGross += r.grossSalary;
      entry.totalNet += r.netSalary;
      trendMap.set(key, entry);
    }

    const monthlyCostTrend = Array.from(trendMap.values()).map((t) => ({
      month: t.month,
      year: t.year,
      period: `${t.year}-${String(t.month).padStart(2, '0')}`,
      headcount: t.headcount,
      totalGrossSalary: Math.round(t.totalGross * 100) / 100,
      totalNetSalary: Math.round(t.totalNet * 100) / 100,
    }));

    return {
      generatedAt: new Date(),
      summary: {
        totalEmployeesWithSalary: totalCount,
        totalAnnualPayrollCost: Math.round(totalAnnualCTC * 100) / 100,
        totalMonthlyGrossCost: Math.round(totalMonthlyGross * 100) / 100,
        averageAnnualCTC,
        averageMonthlyGross,
      },
      highestPaid,
      lowestPaid,
      departmentPayrollCosts,
      salaryDistribution,
      monthlyCostTrend,
    };
  }

  public async getBenchmark(organizationId: string): Promise<CompensationBenchmarkDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const employees = await this.repository.getEmployeesWithActiveSalary(organizationId);

    // Band-wise breakdown
    const bands = [
      { band: 'Junior / Entry', minRange: 0, maxRange: 60000 },
      { band: 'Mid-Level', minRange: 60000, maxRange: 100000 },
      { band: 'Senior', minRange: 100000, maxRange: 150000 },
      { band: 'Lead / Principal', minRange: 150000, maxRange: 220000 },
      { band: 'Executive / Director', minRange: 220000, maxRange: Infinity },
    ];

    const bandWiseCost = bands.map((b) => {
      const inBand = employees.filter((emp) => {
        const ctc = emp.employeeSalaries[0]?.annualCTC ?? 0;
        return ctc >= b.minRange && (b.maxRange === Infinity ? true : ctc < b.maxRange);
      });
      const totalCTC = inBand.reduce(
        (sum, emp) => sum + (emp.employeeSalaries[0]?.annualCTC ?? 0),
        0
      );
      return {
        band: b.band,
        minRange: b.minRange,
        maxRange: b.maxRange === Infinity ? 999999999 : b.maxRange,
        employeeCount: inBand.length,
        totalCTC: Math.round(totalCTC * 100) / 100,
        averageCTC:
          inBand.length > 0 ? Math.round((totalCTC / inBand.length) * 100) / 100 : 0,
      };
    });

    // Level-wise (Designation) breakdown
    const desigMap = new Map<string, { title: string; ctcs: number[] }>();
    for (const emp of employees) {
      if (emp.designation) {
        const entry = desigMap.get(emp.designation.id) || {
          title: emp.designation.title,
          ctcs: [],
        };
        const ctc = emp.employeeSalaries[0]?.annualCTC ?? 0;
        entry.ctcs.push(ctc);
        desigMap.set(emp.designation.id, entry);
      }
    }

    const levelWiseCost = Array.from(desigMap.entries()).map(([desigId, val]) => {
      const sorted = [...val.ctcs].sort((a, b) => a - b);
      const total = sorted.reduce((sum, n) => sum + n, 0);
      const mid = Math.floor(sorted.length / 2);
      const medianCTC =
        sorted.length % 2 !== 0
          ? sorted[mid]
          : ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2;

      return {
        designationId: desigId,
        designationTitle: val.title,
        employeeCount: sorted.length,
        minCTC: sorted[0] || 0,
        maxCTC: sorted[sorted.length - 1] || 0,
        avgCTC: sorted.length > 0 ? Math.round((total / sorted.length) * 100) / 100 : 0,
        medianCTC: Math.round(medianCTC * 100) / 100,
      };
    });

    // Department-wise breakdown
    const deptMap = new Map<string, { name: string; ctcs: number[] }>();
    for (const emp of employees) {
      const deptId = emp.department?.id || 'unassigned';
      const deptName = emp.department?.name || 'Unassigned';
      const entry = deptMap.get(deptId) || { name: deptName, ctcs: [] };
      const ctc = emp.employeeSalaries[0]?.annualCTC ?? 0;
      entry.ctcs.push(ctc);
      deptMap.set(deptId, entry);
    }

    const departmentWiseCost = Array.from(deptMap.entries()).map(([deptId, val]) => {
      const sorted = [...val.ctcs].sort((a, b) => a - b);
      const total = sorted.reduce((sum, n) => sum + n, 0);

      return {
        departmentId: deptId,
        departmentName: val.name,
        employeeCount: sorted.length,
        minCTC: sorted[0] || 0,
        maxCTC: sorted[sorted.length - 1] || 0,
        avgCTC: sorted.length > 0 ? Math.round((total / sorted.length) * 100) / 100 : 0,
        totalCTC: Math.round(total * 100) / 100,
      };
    });

    return {
      generatedAt: new Date(),
      bandWiseCost,
      levelWiseCost,
      departmentWiseCost,
    };
  }

  public async simulateIncrement(
    organizationId: string,
    query: IncrementSimulatorQueryDto
  ): Promise<IncrementSimulatorDto> {
    await this.assertPayrollFeaturesEnabled(organizationId);

    const employees = await this.repository.getEmployeesWithActiveSalary(
      organizationId,
      query.departmentId
    );

    let currentTotalAnnualCTC = 0;
    const deptMap = new Map<string, { name: string; current: number; count: number }>();

    for (const emp of employees) {
      const ctc = emp.employeeSalaries[0]?.annualCTC ?? 0;
      currentTotalAnnualCTC += ctc;

      const deptId = emp.department?.id || 'unassigned';
      const deptName = emp.department?.name || 'Unassigned';
      const entry = deptMap.get(deptId) || { name: deptName, current: 0, count: 0 };
      entry.current += ctc;
      entry.count += 1;
      deptMap.set(deptId, entry);
    }

    const multiplier = 1 + query.percentage / 100;
    const projectedTotalAnnualCTC = Math.round(currentTotalAnnualCTC * multiplier * 100) / 100;
    const additionalAnnualCost =
      Math.round((projectedTotalAnnualCTC - currentTotalAnnualCTC) * 100) / 100;

    const currentMonthlyGross = Math.round((currentTotalAnnualCTC / 12) * 100) / 100;
    const projectedMonthlyGross = Math.round((projectedTotalAnnualCTC / 12) * 100) / 100;
    const additionalMonthlyCost =
      Math.round((projectedMonthlyGross - currentMonthlyGross) * 100) / 100;

    const departmentCostImpact = Array.from(deptMap.entries()).map(([deptId, val]) => {
      const projected = Math.round(val.current * multiplier * 100) / 100;
      return {
        departmentId: deptId,
        departmentName: val.name,
        employeeCount: val.count,
        currentAnnualCTC: Math.round(val.current * 100) / 100,
        projectedAnnualCTC: projected,
        additionalCost: Math.round((projected - val.current) * 100) / 100,
      };
    });

    return {
      simulatedPercentage: query.percentage,
      departmentFilter: query.departmentId,
      generatedAt: new Date(),
      organizationCostImpact: {
        currentTotalAnnualCTC: Math.round(currentTotalAnnualCTC * 100) / 100,
        projectedTotalAnnualCTC,
        additionalAnnualCost,
        currentMonthlyGross,
        projectedMonthlyGross,
        additionalMonthlyCost,
        percentageIncrease: query.percentage,
      },
      departmentCostImpact,
    };
  }
}

export const compensationService = new CompensationService();
