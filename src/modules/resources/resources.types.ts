import { AllocationType, SkillLevel } from '@prisma/client';

export interface ResourceAllocationDto {
  id: string;
  employeeId: string;
  projectId: string;
  allocationPercentage: number;
  allocationType: AllocationType;
  startDate: Date;
  endDate: Date | null;
  createdAt: Date;
  employee?: {
    id: string;
    employeeCode: string;
    user: { firstName: string; lastName: string; email: string };
    department?: { id: string; name: string } | null;
    designation?: { id: string; title: string } | null;
  };
  project?: {
    id: string;
    name: string;
    code: string;
    status: string;
  };
}

export interface CreateResourceAllocationInput {
  employeeId: string;
  projectId: string;
  allocationPercentage: number;
  allocationType?: AllocationType;
  startDate: string | Date;
  endDate?: string | Date;
}

export interface ListAllocationsQuery {
  page?: number;
  limit?: number;
  employeeId?: string;
  projectId?: string;
  allocationType?: AllocationType;
  activeOnly?: boolean;
}

export type CapacityStatus = 'AVAILABLE' | 'PARTIALLY_AVAILABLE' | 'UNAVAILABLE';

export interface EmployeeCapacityDto {
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  email: string;
  departmentName: string | null;
  designationTitle: string | null;
  currentAllocationPercentage: number;
  futureAllocationPercentage: number;
  availableCapacityPercentage: number;
  status: CapacityStatus;
  activeProjects: Array<{
    projectId: string;
    projectName: string;
    projectCode: string;
    allocationPercentage: number;
    allocationType: AllocationType;
    startDate: Date;
    endDate: Date | null;
  }>;
}

export interface BenchResourceDto {
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  email: string;
  departmentName: string | null;
  designationTitle: string | null;
  joiningDate: Date;
  benchDays: number;
  annualCTC: number;
  dailySalaryCost: number;
  benchCost: number;
  availableCapacityPercentage: number;
  skills: Array<{
    skillName: string;
    skillLevel: SkillLevel;
    yearsOfExperience: number;
  }>;
}

export interface BenchDashboardDto {
  totalBenchEmployees: number;
  averageBenchDays: number;
  totalMonthlyBenchCost: number;
  benchPercentage: number;
  benchEmployees: BenchResourceDto[];
}

export interface SkillRequirementInput {
  skillName: string;
  minLevel?: SkillLevel;
  minYearsOfExperience?: number;
  weight?: number;
}

export interface SkillMatchRequestInput {
  requiredSkills: SkillRequirementInput[];
  projectId?: string;
  limit?: number;
}

export interface MatchedCandidateDto {
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  designationTitle: string | null;
  matchScore: number; // 0 to 100
  skillMatchPercentage: number;
  yearsOfExperience: number;
  performanceScore: number;
  currentAllocationPercentage: number;
  availableCapacityPercentage: number;
  matchedSkills: Array<{
    skillName: string;
    skillLevel: SkillLevel;
    yearsOfExperience: number;
    meetsRequirement: boolean;
  }>;
}
