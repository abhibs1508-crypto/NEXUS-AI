import { NotFoundError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditLogger } from '../../core/logger/logger';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService, FeaturesService } from '../features/features.service';
import {
  talentRepository,
  TalentRepository,
  TalentProfileWithEmployee,
} from './talent.repository';
import {
  AttritionRisk,
  AttritionRiskEmployeeDto,
  NineBoxGridResponseDto,
  PromotionReadiness,
  TalentCategory,
  TalentProfileResponseDto,
} from './talent.types';

export class TalentService {
  constructor(
    private readonly repository: TalentRepository = talentRepository,
    private readonly features: FeaturesService = featuresService
  ) {}

  private async assertPerformanceFeaturesEnabled(organizationId: string): Promise<void> {
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.HRMS);
    await this.features.assertFeatureEnabled(organizationId, FeatureFlagKey.PERFORMANCE);
  }

  private mapProfile(p: TalentProfileWithEmployee): TalentProfileResponseDto {
    return {
      id: p.id,
      organizationId: p.organizationId,
      employeeId: p.employeeId,
      employeeCode: p.employee?.employeeCode,
      employeeName: p.employee?.user
        ? `${p.employee.user.firstName} ${p.employee.user.lastName}`
        : undefined,
      departmentName: p.employee?.department?.name,
      designationTitle: p.employee?.designation?.title,
      performanceScore: p.performanceScore,
      potentialScore: p.potentialScore,
      talentCategory: p.talentCategory as TalentCategory,
      attritionRisk: p.attritionRisk as AttritionRisk,
      promotionReadiness: p.promotionReadiness as PromotionReadiness,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    };
  }

  public calculateTalentCategory(
    performanceScore: number,
    potentialScore: number
  ): TalentCategory {
    const isPerfHigh = performanceScore > 80;
    const isPerfMed = performanceScore >= 65 && performanceScore <= 80;

    const isPotHigh = potentialScore > 80;
    const isPotMed = potentialScore >= 65 && potentialScore <= 80;

    if (isPerfHigh && isPotHigh) return 'FUTURE_LEADER';
    if (isPerfHigh && isPotMed) return 'CORE_PERFORMER';
    if (isPerfHigh && !isPotMed && !isPotHigh) return 'TRUSTED_EXPERT';

    if (isPerfMed && isPotHigh) return 'HIGH_POTENTIAL';
    if (isPerfMed && isPotMed) return 'EMERGING_TALENT';
    if (isPerfMed && !isPotMed && !isPotHigh) return 'INCONSISTENT_PERFORMER';

    if (!isPerfMed && !isPerfHigh && isPotHigh) return 'AT_RISK_TALENT';
    if (!isPerfMed && !isPerfHigh && isPotMed) return 'LOW_POTENTIAL';
    return 'LOW_PERFORMER';
  }

  public calculatePromotionReadiness(
    performanceScore: number,
    goalScore: number,
    managerRatingScaled: number,
    attendanceScore: number,
    tenureScore: number
  ): { readiness: PromotionReadiness; score: number } {
    const score =
      Math.round(
        (0.40 * performanceScore +
          0.25 * goalScore +
          0.15 * managerRatingScaled +
          0.10 * attendanceScore +
          0.10 * tenureScore) *
          100
      ) / 100;

    let readiness: PromotionReadiness = 'NOT_READY';
    if (score >= 85) {
      readiness = 'READY_NOW';
    } else if (score >= 75) {
      readiness = 'READY_IN_6_MONTHS';
    } else if (score >= 65) {
      readiness = 'READY_IN_12_MONTHS';
    }

    return { readiness, score };
  }

  public async calculateEmployeeProfile(
    organizationId: string,
    employeeId: string
  ): Promise<TalentProfileResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const emp = await this.repository.getEmployeeIntelligenceData(organizationId, employeeId);
    if (!emp) {
      throw new NotFoundError('Employee not found', ErrorCode.EMPLOYEE_NOT_FOUND);
    }

    // 1. Goal Score (0 - 100)
    let goalScore = 75;
    if (emp.goals && emp.goals.length > 0) {
      goalScore =
        Math.round(
          (emp.goals.reduce((sum: number, g: { progressPercentage: number }) => sum + g.progressPercentage, 0) / emp.goals.length) * 100
        ) / 100;
    }

    // 2. KPI Score (0 - 100)
    let kpiScore = 75;
    if (emp.employeeKpis && emp.employeeKpis.length > 0) {
      const totalWeighted = emp.employeeKpis.reduce(
        (sum: number, k: { achievementPercentage: number; weight: number }) => sum + k.achievementPercentage * k.weight,
        0
      );
      const totalWeight = emp.employeeKpis.reduce((sum: number, k: { weight: number }) => sum + k.weight, 0);
      kpiScore = totalWeight > 0 ? Math.round((totalWeighted / totalWeight) * 100) / 100 : 75;
    }

    // 3. Manager Rating (1 - 5 scaled to 0 - 100)
    let managerRating = 3.5;
    const managerReviews = emp.reviewsReceived
      .map((r) => r.managerReview?.rating)
      .filter((r): r is number => typeof r === 'number');
    if (managerReviews.length > 0) {
      managerRating = managerReviews.reduce((sum: number, r: number) => sum + r, 0) / managerReviews.length;
    }
    const managerRatingScaled = Math.min(100, Math.round(managerRating * 20 * 100) / 100);

    // 4. Attendance Score (0 - 100)
    let attendanceScore = 90;
    if (emp.attendanceLogs && emp.attendanceLogs.length > 0) {
      const presentCount = emp.attendanceLogs.filter(
        (l: { status: string }) => l.status === 'PRESENT' || l.status === 'HALF_DAY'
      ).length;
      attendanceScore =
        Math.round((presentCount / emp.attendanceLogs.length) * 100 * 100) / 100;
    }

    // 5. Peer Rating (1 - 5 scaled to 0 - 100)
    let peerRating = 4.0;
    const feedbacks = emp.feedbackRequestsTarget
      .map((f) => f.response?.rating)
      .filter((r): r is number => typeof r === 'number');
    if (feedbacks.length > 0) {
      peerRating = feedbacks.reduce((sum: number, r: number) => sum + r, 0) / feedbacks.length;
    }
    const peerRatingScaled = Math.min(100, Math.round(peerRating * 20 * 100) / 100);

    // 6. Self Assessment Score (0 - 100)
    const hasSelfAssessment = emp.reviewsReceived.some((r) => !!r.selfAssessment);
    const selfAssessmentScore = hasSelfAssessment ? 80 : 50;

    // Performance Score Formula:
    const performanceScore = Math.min(
      100,
      Math.max(
        0,
        Math.round(
          (0.25 * goalScore +
            0.25 * kpiScore +
            0.25 * managerRatingScaled +
            0.10 * attendanceScore +
            0.10 * peerRatingScaled +
            0.05 * selfAssessmentScore) *
            100
        ) / 100
      )
    );

    // Potential Score Formula:
    const skillFactor = emp.skills && emp.skills.length > 0 ? 85 : 70;
    const potentialScore = Math.min(
      100,
      Math.max(
        0,
        Math.round((0.40 * peerRatingScaled + 0.30 * goalScore + 0.30 * skillFactor) * 100) / 100
      )
    );

    // 9-Box Category
    const talentCategory = this.calculateTalentCategory(performanceScore, potentialScore);

    // Promotion Readiness
    const msSinceJoining = Date.now() - new Date(emp.joiningDate).getTime();
    const daysSinceJoining = Math.max(0, msSinceJoining / (1000 * 60 * 60 * 24));
    const tenureScore = Math.min(100, Math.round((daysSinceJoining / 365) * 50));
    const { readiness } = this.calculatePromotionReadiness(
      performanceScore,
      goalScore,
      managerRatingScaled,
      attendanceScore,
      tenureScore
    );

    // Attrition Risk
    let riskPoints = 0;
    if (emp.leaveBalances && emp.leaveBalances.length > 0) {
      const totalUsed = emp.leaveBalances.reduce((sum: number, b: { usedDays: number }) => sum + b.usedDays, 0);
      const totalAllocated = emp.leaveBalances.reduce((sum: number, b: { allocatedDays: number }) => sum + b.allocatedDays, 0);
      if (totalAllocated > 0 && totalUsed / totalAllocated > 0.8) {
        riskPoints += 1;
      }
    }
    if (managerRating <= 2.0 || performanceScore < 60) {
      riskPoints += 2;
    }
    if (daysSinceJoining > 730) {
      riskPoints += 1;
    }

    const attritionRisk: AttritionRisk =
      riskPoints >= 3 ? 'HIGH' : riskPoints >= 1 ? 'MEDIUM' : 'LOW';

    const profile = await this.repository.upsertProfile(organizationId, employeeId, {
      performanceScore,
      potentialScore,
      talentCategory,
      attritionRisk,
      promotionReadiness: readiness,
    });

    auditLogger.info('Talent profile calculated and updated successfully', {
      organizationId,
      employeeId,
      performanceScore,
      potentialScore,
      talentCategory,
      attritionRisk,
    });

    return this.mapProfile(profile);
  }

  public async getProfile(
    organizationId: string,
    employeeId: string
  ): Promise<TalentProfileResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const profile = await this.repository.findProfileByEmployeeId(organizationId, employeeId);
    if (!profile) {
      return this.calculateEmployeeProfile(organizationId, employeeId);
    }

    return this.mapProfile(profile);
  }

  public async getNineBoxGrid(organizationId: string): Promise<NineBoxGridResponseDto> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    let profiles = await this.repository.findAllProfiles(organizationId);
    if (profiles.length === 0) {
      // Calculate profiles for all active employees if not yet calculated
      const activeEmps = await this.repository.getAllActiveEmployees(organizationId);
      for (const emp of activeEmps) {
        await this.calculateEmployeeProfile(organizationId, emp.id);
      }
      profiles = await this.repository.findAllProfiles(organizationId);
    }

    const summary: Record<TalentCategory, number> = {
      FUTURE_LEADER: 0,
      HIGH_POTENTIAL: 0,
      CORE_PERFORMER: 0,
      TRUSTED_EXPERT: 0,
      EMERGING_TALENT: 0,
      INCONSISTENT_PERFORMER: 0,
      LOW_POTENTIAL: 0,
      LOW_PERFORMER: 0,
      AT_RISK_TALENT: 0,
    };

    for (const p of profiles) {
      const cat = p.talentCategory as TalentCategory;
      if (summary[cat] !== undefined) {
        summary[cat] += 1;
      }
    }

    const categoryDefinitions: Array<{
      category: TalentCategory;
      performanceLevel: 'HIGH' | 'MEDIUM' | 'LOW';
      potentialLevel: 'HIGH' | 'MEDIUM' | 'LOW';
    }> = [
      { category: 'FUTURE_LEADER', performanceLevel: 'HIGH', potentialLevel: 'HIGH' },
      { category: 'CORE_PERFORMER', performanceLevel: 'HIGH', potentialLevel: 'MEDIUM' },
      { category: 'TRUSTED_EXPERT', performanceLevel: 'HIGH', potentialLevel: 'LOW' },
      { category: 'HIGH_POTENTIAL', performanceLevel: 'MEDIUM', potentialLevel: 'HIGH' },
      { category: 'EMERGING_TALENT', performanceLevel: 'MEDIUM', potentialLevel: 'MEDIUM' },
      { category: 'INCONSISTENT_PERFORMER', performanceLevel: 'MEDIUM', potentialLevel: 'LOW' },
      { category: 'AT_RISK_TALENT', performanceLevel: 'LOW', potentialLevel: 'HIGH' },
      { category: 'LOW_POTENTIAL', performanceLevel: 'LOW', potentialLevel: 'MEDIUM' },
      { category: 'LOW_PERFORMER', performanceLevel: 'LOW', potentialLevel: 'LOW' },
    ];

    const grid = categoryDefinitions.map((def) => {
      const matched = profiles.filter((p) => p.talentCategory === def.category);
      return {
        category: def.category,
        performanceLevel: def.performanceLevel,
        potentialLevel: def.potentialLevel,
        count: matched.length,
        employees: matched.map((p) => ({
          employeeId: p.employeeId,
          employeeCode: p.employee.employeeCode,
          employeeName: `${p.employee.user.firstName} ${p.employee.user.lastName}`,
          performanceScore: p.performanceScore,
          potentialScore: p.potentialScore,
        })),
      };
    });

    return { summary, grid };
  }

  public async getAttritionRiskList(
    organizationId: string
  ): Promise<AttritionRiskEmployeeDto[]> {
    await this.assertPerformanceFeaturesEnabled(organizationId);

    const profiles = await this.repository.findAllProfiles(organizationId);
    return profiles.map((p) => {
      const factors: string[] = [];
      if (p.performanceScore < 60) factors.push('Low performance score (<60)');
      if (p.attritionRisk === 'HIGH') factors.push('High leave usage and stagnation factor');
      if (p.promotionReadiness === 'NOT_READY') factors.push('Promotion readiness low');

      return {
        employeeId: p.employeeId,
        employeeCode: p.employee.employeeCode,
        employeeName: `${p.employee.user.firstName} ${p.employee.user.lastName}`,
        departmentName: p.employee.department?.name,
        attritionRisk: p.attritionRisk as AttritionRisk,
        performanceScore: p.performanceScore,
        riskFactors: factors.length > 0 ? factors : ['Normal baseline monitoring'],
      };
    });
  }
}

export const talentService = new TalentService();
