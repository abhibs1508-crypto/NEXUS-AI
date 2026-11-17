export type TalentCategory =
  | 'FUTURE_LEADER'
  | 'HIGH_POTENTIAL'
  | 'CORE_PERFORMER'
  | 'TRUSTED_EXPERT'
  | 'EMERGING_TALENT'
  | 'INCONSISTENT_PERFORMER'
  | 'LOW_POTENTIAL'
  | 'LOW_PERFORMER'
  | 'AT_RISK_TALENT';

export type AttritionRisk = 'LOW' | 'MEDIUM' | 'HIGH';
export type PromotionReadiness =
  | 'READY_NOW'
  | 'READY_IN_6_MONTHS'
  | 'READY_IN_12_MONTHS'
  | 'NOT_READY';

export interface TalentProfileResponseDto {
  id: string;
  organizationId: string;
  employeeId: string;
  employeeCode?: string;
  employeeName?: string;
  departmentName?: string;
  designationTitle?: string;
  performanceScore: number;
  potentialScore: number;
  talentCategory: TalentCategory;
  attritionRisk: AttritionRisk;
  promotionReadiness: PromotionReadiness;
  createdAt: Date;
  updatedAt: Date;
}

export interface NineBoxGridResponseDto {
  summary: Record<TalentCategory, number>;
  grid: {
    category: TalentCategory;
    performanceLevel: 'HIGH' | 'MEDIUM' | 'LOW';
    potentialLevel: 'HIGH' | 'MEDIUM' | 'LOW';
    count: number;
    employees: Array<{
      employeeId: string;
      employeeCode: string;
      employeeName: string;
      performanceScore: number;
      potentialScore: number;
    }>;
  }[];
}

export interface AttritionRiskEmployeeDto {
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  departmentName?: string;
  attritionRisk: AttritionRisk;
  performanceScore: number;
  riskFactors: string[];
}
