import { prisma } from '../../config/database';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { EmployeeConversionEngine } from '../recruitment-engines/employee-conversion.engine';
import { OnboardingRepository, onboardingRepository } from './onboarding.repository';
import {
  AddOnboardingTaskInput,
  ConvertCandidateRequestInput,
  OnboardingFilterQuery,
  UpdateOnboardingTaskInput,
  VerifyOnboardingTaskInput,
} from './onboarding.types';

export class OnboardingService {
  constructor(private readonly repository: OnboardingRepository = onboardingRepository) {}

  /**
   * Executes atomic Candidate-to-Employee conversion using EmployeeConversionEngine
   */
  public async convertCandidateToEmployee(
    organizationId: string,
    input: ConvertCandidateRequestInput,
    actorUserId?: string
  ) {
    return EmployeeConversionEngine.convertCandidate(prisma, {
      organizationId,
      candidateId: input.candidateId,
      applicationId: input.applicationId,
      departmentId: input.departmentId,
      designationId: input.designationId,
      managerId: input.managerId,
      joiningDate: new Date(input.joiningDate),
      employmentType: input.employmentType,
      baseSalary: input.baseSalary,
      totalCompensation: input.totalCompensation,
      buddyId: input.buddyId,
      itAdminId: input.itAdminId,
      actorUserId,
    });
  }

  public async getWorkflowById(organizationId: string, id: string) {
    const workflow = await this.repository.findById(organizationId, id);
    if (!workflow) {
      throw AppError.notFound(ErrorCode.ONBOARDING_NOT_FOUND, `Onboarding workflow with id '${id}' not found.`);
    }
    return workflow;
  }

  public async addTask(
    organizationId: string,
    workflowId: string,
    input: AddOnboardingTaskInput,
    actorUserId?: string
  ) {
    await this.getWorkflowById(organizationId, workflowId);
    const task = await this.repository.addTask(workflowId, input);
    await this.repository.recalculateWorkflowProgress(workflowId);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'onboarding_task.added',
      resource: 'onboarding_tasks',
      resourceId: task.id,
      newValue: { workflowId, title: task.title },
    });

    return task;
  }

  public async updateTask(
    organizationId: string,
    workflowId: string,
    taskId: string,
    input: UpdateOnboardingTaskInput,
    actorUserId?: string
  ) {
    await this.getWorkflowById(organizationId, workflowId);
    const updated = await this.repository.updateTask(taskId, input);
    await this.repository.recalculateWorkflowProgress(workflowId);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'onboarding_task.updated',
      resource: 'onboarding_tasks',
      resourceId: taskId,
      newValue: input,
    });

    return updated;
  }

  public async verifyTask(
    organizationId: string,
    workflowId: string,
    taskId: string,
    input: VerifyOnboardingTaskInput,
    verifierEmployeeId: string,
    actorUserId?: string
  ) {
    await this.getWorkflowById(organizationId, workflowId);
    const verified = await this.repository.verifyTask(taskId, input.verified, verifierEmployeeId);
    const progress = await this.repository.recalculateWorkflowProgress(workflowId);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: input.verified ? 'onboarding_task.verified' : 'onboarding_task.verification_failed',
      resource: 'onboarding_tasks',
      resourceId: taskId,
      newValue: { verified: input.verified, newWorkflowProgress: progress },
    });

    return {
      task: verified,
      workflowProgress: progress,
    };
  }

  public async listWorkflows(organizationId: string, query: OnboardingFilterQuery) {
    return this.repository.findMany(organizationId, query);
  }
}

export const onboardingService = new OnboardingService();
