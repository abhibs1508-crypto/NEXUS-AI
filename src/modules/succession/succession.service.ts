import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { employeesRepository } from '../employees/employees.repository';
import { SuccessionReadinessEngine } from '../recruitment-engines/succession-readiness.engine';
import { SuccessionRepository, successionRepository } from './succession.repository';
import {
  CreateSuccessionPlanInput,
  NominateSuccessorCandidateInput,
  SuccessionFilterQuery,
} from './succession.types';

export class SuccessionService {
  constructor(private readonly repository: SuccessionRepository = successionRepository) {}

  public async createPlan(
    organizationId: string,
    input: CreateSuccessionPlanInput,
    actorUserId?: string
  ) {
    const existing = await this.repository.findByDesignation(organizationId, input.designationId);
    if (existing) {
      throw AppError.conflict(
        ErrorCode.VALIDATION_ERROR,
        'A succession plan already exists for this designation.'
      );
    }

    const plan = await this.repository.create(organizationId, input);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'succession_plan.created',
      resource: 'succession_plans',
      resourceId: plan.id,
      newValue: { designationId: input.designationId, criticality: input.criticality },
    });

    return plan;
  }

  public async getPlanById(organizationId: string, id: string) {
    const plan = await this.repository.findById(organizationId, id);
    if (!plan) {
      throw AppError.notFound(
        ErrorCode.SUCCESSION_PLAN_NOT_FOUND,
        `Succession plan with id '${id}' not found.`
      );
    }
    return plan;
  }

  public async nominateSuccessor(
    organizationId: string,
    planId: string,
    input: NominateSuccessorCandidateInput,
    actorUserId?: string
  ) {
    await this.getPlanById(organizationId, planId);
    const employee = await employeesRepository.findByIdAndOrganization(input.employeeId, organizationId);
    if (!employee) {
      throw AppError.notFound(
        ErrorCode.EMPLOYEE_NOT_FOUND,
        `Employee with id '${input.employeeId}' not found.`
      );
    }

    // Evaluate readiness using SuccessionReadinessEngine
    const tenureMonths =
      input.tenureMonths ??
      Math.floor(
        (Date.now() - new Date(employee.joiningDate).getTime()) / (1000 * 3600 * 24 * 30.4375)
      );

    const evaluation = SuccessionReadinessEngine.evaluateCandidate({
      employeeId: input.employeeId,
      performanceRating: input.performanceRating ?? 4.0,
      potentialRating: input.potentialRating ?? 4.0,
      tenureMonths,
      skillMatchPercentage: input.skillMatchPercentage ?? 75,
      leadershipScore: input.leadershipScore,
    });

    const candidate = await this.repository.addSuccessorCandidate(
      planId,
      input.employeeId,
      input.readiness ?? evaluation.readinessTier,
      evaluation.readinessScore,
      input.developmentPlan,
      input.nominationNotes
    );

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'succession_candidate.nominated',
      resource: 'succession_candidates',
      resourceId: candidate.id,
      newValue: { planId, employeeId: input.employeeId, readinessTier: evaluation.readinessTier },
    });

    return {
      candidate,
      evaluation,
    };
  }

  public async getVacancyRisk(organizationId: string, planId: string) {
    const plan = await this.getPlanById(organizationId, planId);

    const evaluatedSuccessors = plan.candidates.map((c) => {
      const tenure = Math.floor(
        (Date.now() - new Date(c.employee.joiningDate).getTime()) / (1000 * 3600 * 24 * 30.4375)
      );
      return SuccessionReadinessEngine.evaluateCandidate({
        employeeId: c.employeeId,
        performanceRating: 4.0,
        potentialRating: 4.0,
        tenureMonths: tenure,
        skillMatchPercentage: 80,
      });
    });

    const vacancyRisk = SuccessionReadinessEngine.calculateVacancyRisk({
      roleCriticality: (plan.criticality as 'CRITICAL' | 'HIGH' | 'MEDIUM') || 'HIGH',
      incumbentAttritionRisk: (plan.riskOfVacancy as 'HIGH' | 'MEDIUM' | 'LOW') || 'MEDIUM',
      successors: evaluatedSuccessors,
    });

    return {
      planId,
      designation: plan.designation.title,
      currentIncumbent: plan.currentIncumbent
        ? `${plan.currentIncumbent.user.firstName} ${plan.currentIncumbent.user.lastName}`
        : 'Vacant',
      criticality: plan.criticality,
      vacancyRisk,
      successorsCount: plan.candidates.length,
    };
  }

  public async listPlans(organizationId: string, query: SuccessionFilterQuery) {
    return this.repository.findMany(organizationId, query);
  }
}

export const successionService = new SuccessionService();
