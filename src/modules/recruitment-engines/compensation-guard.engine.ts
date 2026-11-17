/**
 * NEXUS AI - Compensation Guard Engine
 * Salary Band Validation, Compa-Ratio Analytics & Budget Governance Enforcement
 */

export interface CompensationPackageInput {
  baseSalary: number;
  variableBonus?: number;
  signingBonus?: number;
  stockOptions?: number;
  currency?: string;
  requisitionMinSalary?: number | null;
  requisitionMaxSalary?: number | null;
  marketMidpointSalary?: number | null;
  candidateCurrentSalary?: number | null;
}

export type CompensationComplianceStatus =
  | 'WITHIN_BAND'
  | 'ABOVE_MIDPOINT'
  | 'REQUIRES_EXCEPTION'
  | 'EXCEEDS_BUDGET_CAP';

export interface CompensationGuardResult {
  baseSalary: number;
  totalCompensation: number;
  bandMin: number;
  bandMax: number;
  bandMidpoint: number;
  compaRatio: number; // Ratio of baseSalary to bandMidpoint (e.g. 1.05 = 105%)
  variancePercentage: number; // Percentage above/below bandMax or bandMidpoint
  salaryHikePercentage?: number; // Increase over candidate's current salary
  status: CompensationComplianceStatus;
  isCompliant: boolean;
  requiresDirectorApproval: boolean;
  requiresExecutiveApproval: boolean;
  violationMessage?: string;
  recommendedApprovalTier: 'HIRING_MANAGER' | 'DEPARTMENT_HEAD' | 'FINANCE_DIRECTOR' | 'VP_TALENT';
}

export class CompensationGuardEngine {
  public static evaluatePackage(input: CompensationPackageInput): CompensationGuardResult {
    const base = Math.max(0, input.baseSalary);
    const variable = Math.max(0, input.variableBonus ?? 0);
    const signing = Math.max(0, input.signingBonus ?? 0);
    const stock = Math.max(0, input.stockOptions ?? 0);
    const totalComp = base + variable + signing + stock;

    const bandMin = Math.max(0, input.requisitionMinSalary ?? base * 0.8);
    const bandMax = Math.max(bandMin, input.requisitionMaxSalary ?? base * 1.2);
    const bandMidpoint = input.marketMidpointSalary ?? (bandMin + bandMax) / 2;

    const compaRatio =
      bandMidpoint > 0 ? Math.round((base / bandMidpoint) * 100) / 100 : 1.0;

    let variancePercentage = 0;
    if (bandMax > 0 && base > bandMax) {
      variancePercentage = Math.round(((base - bandMax) / bandMax) * 10000) / 100;
    } else if (bandMin > 0 && base < bandMin) {
      variancePercentage = Math.round(((base - bandMin) / bandMin) * 10000) / 100;
    }

    let salaryHikePercentage: number | undefined;
    if (input.candidateCurrentSalary && input.candidateCurrentSalary > 0) {
      salaryHikePercentage =
        Math.round(((base - input.candidateCurrentSalary) / input.candidateCurrentSalary) * 10000) / 100;
    }

    let status: CompensationComplianceStatus = 'WITHIN_BAND';
    let isCompliant = true;
    let requiresDirectorApproval = false;
    let requiresExecutiveApproval = false;
    let recommendedApprovalTier: 'HIRING_MANAGER' | 'DEPARTMENT_HEAD' | 'FINANCE_DIRECTOR' | 'VP_TALENT' =
      'HIRING_MANAGER';
    let violationMessage: string | undefined;

    if (base > bandMax * 1.25) {
      // More than 25% above maximum
      status = 'EXCEEDS_BUDGET_CAP';
      isCompliant = false;
      requiresDirectorApproval = true;
      requiresExecutiveApproval = true;
      recommendedApprovalTier = 'VP_TALENT';
      violationMessage = `Base salary of ${base} exceeds requisition maximum (${bandMax}) by ${variancePercentage}%, triggering maximum budget cap violation.`;
    } else if (base > bandMax) {
      // Up to 25% above maximum
      status = 'REQUIRES_EXCEPTION';
      isCompliant = false;
      requiresDirectorApproval = true;
      recommendedApprovalTier = 'FINANCE_DIRECTOR';
      violationMessage = `Base salary of ${base} exceeds requisition maximum (${bandMax}) by ${variancePercentage}%, requiring Finance Director exception approval.`;
    } else if (base > bandMidpoint * 1.1) {
      status = 'ABOVE_MIDPOINT';
      recommendedApprovalTier = 'DEPARTMENT_HEAD';
    } else {
      status = 'WITHIN_BAND';
      recommendedApprovalTier = 'HIRING_MANAGER';
    }

    return {
      baseSalary: base,
      totalCompensation: totalComp,
      bandMin,
      bandMax,
      bandMidpoint,
      compaRatio,
      variancePercentage,
      salaryHikePercentage,
      status,
      isCompliant,
      requiresDirectorApproval,
      requiresExecutiveApproval,
      violationMessage,
      recommendedApprovalTier,
    };
  }
}
