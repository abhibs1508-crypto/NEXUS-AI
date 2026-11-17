import { SkillLevel } from '@prisma/client';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { employeesRepository } from '../employees/employees.repository';
import { projectsRepository } from '../projects/projects.repository';
import { ResourcesRepository, resourcesRepository } from './resources.repository';
import {
  BenchDashboardDto,
  BenchResourceDto,
  CapacityStatus,
  CreateResourceAllocationInput,
  EmployeeCapacityDto,
  ListAllocationsQuery,
  MatchedCandidateDto,
  SkillMatchRequestInput,
} from './resources.types';

const SKILL_LEVEL_WEIGHT: Record<SkillLevel, number> = {
  BEGINNER: 1,
  INTERMEDIATE: 2,
  ADVANCED: 3,
  EXPERT: 4,
};

export class ResourcesService {
  constructor(private readonly repository: ResourcesRepository = resourcesRepository) {}

  public async allocateResource(organizationId: string, input: CreateResourceAllocationInput) {
    const project = await projectsRepository.findById(organizationId, input.projectId);
    if (!project) {
      throw AppError.notFound(
        ErrorCode.PROJECT_NOT_FOUND,
        `Project with id '${input.projectId}' not found`
      );
    }

    const employee = await employeesRepository.findByIdAndOrganization(input.employeeId, organizationId);
    if (!employee) {
      throw AppError.notFound(
        ErrorCode.EMPLOYEE_NOT_FOUND,
        `Employee with id '${input.employeeId}' not found in organization`
      );
    }

    const startDate = new Date(input.startDate);
    const currentAllocation = await this.repository.getActiveEmployeeAllocationSum(
      input.employeeId,
      startDate
    );

    // Prevent unauthorized over-allocation (>100%)
    if (currentAllocation + input.allocationPercentage > 100) {
      throw AppError.badRequest(
        ErrorCode.RESOURCE_OVERALLOCATED,
        `Resource cannot be allocated ${input.allocationPercentage}%. Current allocation is ${currentAllocation}%, exceeding 100% limit.`
      );
    }

    const allocation = await this.repository.createAllocation(input);

    await auditService.record({
      organizationId,
      action: 'RESOURCE_ALLOCATED',
      resource: 'resource_allocations',
      resourceId: allocation.id,
      newValue: {
        employeeId: input.employeeId,
        projectId: input.projectId,
        allocationPercentage: input.allocationPercentage,
        allocationType: allocation.allocationType,
      },
    });

    return allocation;
  }

  public async deallocateResource(organizationId: string, id: string) {
    const allocation = await this.repository.findById(organizationId, id);
    if (!allocation) {
      throw AppError.notFound(
        ErrorCode.RESOURCE_ALLOCATION_NOT_FOUND,
        `Resource allocation with id '${id}' not found`
      );
    }

    const deleted = await this.repository.delete(id);

    await auditService.record({
      organizationId,
      action: 'RESOURCE_DEALLOCATED',
      resource: 'resource_allocations',
      resourceId: id,
      oldValue: {
        employeeId: allocation.employeeId,
        projectId: allocation.projectId,
        allocationPercentage: allocation.allocationPercentage,
      },
    });

    return deleted;
  }

  public async listAllocations(organizationId: string, query: ListAllocationsQuery) {
    return this.repository.listAllocations(organizationId, query);
  }

  /**
   * CAPACITY PLANNING ENGINE
   * Evaluates Current Allocation, Future Allocation, Project Demand, and Available Capacity
   * Returns: AVAILABLE (<=50%) | PARTIALLY_AVAILABLE (>50% & <100%) | UNAVAILABLE (>=100%)
   */
  public async getCapacityPlan(
    organizationId: string,
    departmentId?: string,
    statusFilter?: CapacityStatus
  ): Promise<EmployeeCapacityDto[]> {
    const employees = await this.repository.getEmployeesCapacityData(
      organizationId,
      departmentId
    );
    const now = new Date();

    const result: EmployeeCapacityDto[] = [];

    for (const emp of employees) {
      let currentAllocation = 0;
      let futureAllocation = 0;
      const activeProjects: EmployeeCapacityDto['activeProjects'] = [];

      for (const a of emp.resourceAllocations) {
        const start = new Date(a.startDate);
        const end = a.endDate ? new Date(a.endDate) : null;

        const isCurrentlyActive = start <= now && (!end || end >= now);
        const isFuture = start > now;

        if (isCurrentlyActive) {
          currentAllocation += a.allocationPercentage;
          activeProjects.push({
            projectId: a.projectId,
            projectName: a.project.name,
            projectCode: a.project.code,
            allocationPercentage: a.allocationPercentage,
            allocationType: a.allocationType,
            startDate: a.startDate,
            endDate: a.endDate,
          });
        } else if (isFuture) {
          futureAllocation += a.allocationPercentage;
        }
      }

      const availableCapacityPercentage = Math.max(0, 100 - currentAllocation);

      let status: CapacityStatus;
      if (currentAllocation <= 50) {
        status = 'AVAILABLE';
      } else if (currentAllocation < 100) {
        status = 'PARTIALLY_AVAILABLE';
      } else {
        status = 'UNAVAILABLE';
      }

      if (!statusFilter || status === statusFilter) {
        result.push({
          employeeId: emp.id,
          employeeCode: emp.employeeCode,
          employeeName: `${emp.user.firstName} ${emp.user.lastName}`,
          email: emp.user.email,
          departmentName: emp.department?.name ?? null,
          designationTitle: emp.designation?.title ?? null,
          currentAllocationPercentage: currentAllocation,
          futureAllocationPercentage: futureAllocation,
          availableCapacityPercentage,
          status,
          activeProjects,
        });
      }
    }

    return result;
  }

  /**
   * BENCH MANAGEMENT ENGINE
   * Identifies employees without active project allocations or explicit BENCH allocations.
   * Tracks Bench Days, Bench Cost (Daily salary * bench days), and Availability.
   */
  public async getBenchDashboard(organizationId: string): Promise<BenchDashboardDto> {
    const employees = await this.repository.getEmployeesCapacityData(organizationId);
    const now = new Date();

    const benchEmployees: BenchResourceDto[] = [];
    let totalBenchDays = 0;
    let totalMonthlyCost = 0;

    for (const emp of employees) {
      let activeAllocation = 0;
      let lastAllocationEndDate: Date | null = null;

      for (const a of emp.resourceAllocations) {
        const start = new Date(a.startDate);
        const end = a.endDate ? new Date(a.endDate) : null;
        if (start <= now && (!end || end >= now)) {
          if (a.allocationType !== 'BENCH') {
            activeAllocation += a.allocationPercentage;
          }
        }
        if (end && (!lastAllocationEndDate || end > lastAllocationEndDate)) {
          lastAllocationEndDate = end;
        }
      }

      // Considered on bench if active billable/non-billable allocation is 0
      if (activeAllocation === 0) {
        const referenceDate = lastAllocationEndDate && lastAllocationEndDate < now
          ? lastAllocationEndDate
          : new Date(emp.joiningDate);

        const benchDays = Math.max(
          0,
          Math.ceil((now.getTime() - referenceDate.getTime()) / (1000 * 3600 * 24))
        );

        const salaryRecord = emp.employeeSalaries[0];
        const annualCTC = salaryRecord?.annualCTC ?? 60000;
        // Standard 260 working days per year
        const dailySalaryCost = Math.round((annualCTC / 260) * 100) / 100;
        const benchCost = Math.round(dailySalaryCost * benchDays * 100) / 100;
        const monthlyCost = Math.round((annualCTC / 12) * 100) / 100;

        totalBenchDays += benchDays;
        totalMonthlyCost += monthlyCost;

        benchEmployees.push({
          employeeId: emp.id,
          employeeCode: emp.employeeCode,
          employeeName: `${emp.user.firstName} ${emp.user.lastName}`,
          email: emp.user.email,
          departmentName: emp.department?.name ?? null,
          designationTitle: emp.designation?.title ?? null,
          joiningDate: emp.joiningDate,
          benchDays,
          annualCTC,
          dailySalaryCost,
          benchCost,
          availableCapacityPercentage: 100,
          skills: emp.skills.map((s) => ({
            skillName: s.skillName,
            skillLevel: s.skillLevel,
            yearsOfExperience: s.yearsOfExperience,
          })),
        });
      }
    }

    const totalEmployees = employees.length;
    const totalBenchEmployees = benchEmployees.length;
    const averageBenchDays =
      totalBenchEmployees > 0 ? Math.round(totalBenchDays / totalBenchEmployees) : 0;
    const benchPercentage =
      totalEmployees > 0 ? Math.round((totalBenchEmployees / totalEmployees) * 100) : 0;

    return {
      totalBenchEmployees,
      averageBenchDays,
      totalMonthlyBenchCost: totalMonthlyCost,
      benchPercentage,
      benchEmployees,
    };
  }

  /**
   * SKILL MATCHING ENGINE
   * Matches candidate profiles by skill requirements, levels, experience, performance score,
   * and availability (capacity). Ranks candidates in descending order.
   */
  public async matchSkills(
    organizationId: string,
    input: SkillMatchRequestInput
  ): Promise<MatchedCandidateDto[]> {
    const employees = await this.repository.getEmployeesCapacityData(organizationId);
    const now = new Date();
    const limit = input.limit ?? 10;

    const matchedCandidates: MatchedCandidateDto[] = [];

    for (const emp of employees) {
      // Calculate current allocation & available capacity
      let currentAllocation = 0;
      for (const a of emp.resourceAllocations) {
        const start = new Date(a.startDate);
        const end = a.endDate ? new Date(a.endDate) : null;
        if (start <= now && (!end || end >= now)) {
          currentAllocation += a.allocationPercentage;
        }
      }
      const availableCapacity = Math.max(0, 100 - currentAllocation);

      let totalSkillScore = 0;
      let totalWeights = 0;
      let totalExperience = 0;
      let matchedSkillsCount = 0;

      const matchedSkillsList: MatchedCandidateDto['matchedSkills'] = [];

      for (const req of input.requiredSkills) {
        const weight = req.weight ?? 1;
        totalWeights += weight;

        const candidateSkill = emp.skills.find(
          (s) => s.skillName.toLowerCase() === req.skillName.toLowerCase()
        );

        if (candidateSkill) {
          const reqLevelWeight = SKILL_LEVEL_WEIGHT[req.minLevel ?? 'INTERMEDIATE'];
          const candLevelWeight = SKILL_LEVEL_WEIGHT[candidateSkill.skillLevel];
          const meetsLevel = candLevelWeight >= reqLevelWeight;
          const meetsExp = candidateSkill.yearsOfExperience >= (req.minYearsOfExperience ?? 0);

          const skillScore = meetsLevel && meetsExp
            ? 100
            : Math.round((candLevelWeight / reqLevelWeight) * 70);

          totalSkillScore += skillScore * weight;
          totalExperience += candidateSkill.yearsOfExperience;
          matchedSkillsCount++;

          matchedSkillsList.push({
            skillName: candidateSkill.skillName,
            skillLevel: candidateSkill.skillLevel,
            yearsOfExperience: candidateSkill.yearsOfExperience,
            meetsRequirement: meetsLevel && meetsExp,
          });
        }
      }

      const skillMatchPercentage =
        totalWeights > 0 ? Math.round(totalSkillScore / totalWeights) : 0;

      if (matchedSkillsCount > 0) {
        const performanceScore = emp.talentProfile?.performanceScore ?? 75;

        // Composite match score:
        // 50% Skill Match, 20% Performance Score, 15% Experience, 15% Available Capacity
        const expScore = Math.min(100, totalExperience * 15);
        const capacityScore = availableCapacity;

        const matchScore = Math.round(
          skillMatchPercentage * 0.5 +
            performanceScore * 0.2 +
            expScore * 0.15 +
            capacityScore * 0.15
        );

        matchedCandidates.push({
          employeeId: emp.id,
          employeeCode: emp.employeeCode,
          employeeName: `${emp.user.firstName} ${emp.user.lastName}`,
          designationTitle: emp.designation?.title ?? null,
          matchScore,
          skillMatchPercentage,
          yearsOfExperience: totalExperience,
          performanceScore,
          currentAllocationPercentage: currentAllocation,
          availableCapacityPercentage: availableCapacity,
          matchedSkills: matchedSkillsList,
        });
      }
    }

    matchedCandidates.sort((a, b) => b.matchScore - a.matchScore);
    return matchedCandidates.slice(0, limit);
  }
}

export const resourcesService = new ResourcesService();
