import { LearningPath, LearningPathStep, LearningPathEnrollment } from '@prisma/client';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { learningPathsRepository } from './learning-paths.repository';
import {
  AddLearningPathStepDto,
  CreateLearningPathDto,
  LearningPathFilterQuery,
  UpdateLearningPathDto,
} from './learning-paths.types';

export class LearningPathsService {
  public async createPath(
    organizationId: string,
    data: CreateLearningPathDto,
    actorUserId: string
  ): Promise<LearningPath> {
    const path = await learningPathsRepository.createPath(organizationId, data);
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'LEARNING_PATH_CREATED',
      resource: 'LearningPath',
      resourceId: path.id,
      newValue: path,
    });
    return path;
  }

  public async getPathById(organizationId: string, id: string): Promise<Record<string, unknown>> {
    const path = await learningPathsRepository.findPathById(organizationId, id);
    if (!path) {
      throw AppError.notFound(ErrorCode.LEARNING_PATH_NOT_FOUND, 'Learning path not found');
    }
    return path;
  }

  public async updatePath(
    organizationId: string,
    id: string,
    data: UpdateLearningPathDto,
    actorUserId: string
  ): Promise<LearningPath> {
    const existing = await learningPathsRepository.findPathById(organizationId, id);
    if (!existing) {
      throw AppError.notFound(ErrorCode.LEARNING_PATH_NOT_FOUND, 'Learning path not found');
    }

    const updated = await learningPathsRepository.updatePath(organizationId, id, data);
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'LEARNING_PATH_UPDATED',
      resource: 'LearningPath',
      resourceId: id,
      oldValue: existing,
      newValue: updated,
    });
    return updated;
  }

  public async listPaths(
    organizationId: string,
    filters: LearningPathFilterQuery
  ): Promise<{ paths: LearningPath[]; total: number }> {
    return learningPathsRepository.listPaths(organizationId, filters);
  }

  public async addStep(
    organizationId: string,
    id: string,
    data: AddLearningPathStepDto,
    actorUserId: string
  ): Promise<LearningPathStep> {
    const existing = await learningPathsRepository.findPathById(organizationId, id);
    if (!existing) {
      throw AppError.notFound(ErrorCode.LEARNING_PATH_NOT_FOUND, 'Learning path not found');
    }

    const step = await learningPathsRepository.addStep(id, data);
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'LEARNING_PATH_STEP_ADDED',
      resource: 'LearningPathStep',
      resourceId: step.id,
      newValue: step,
    });
    return step;
  }

  public async enroll(
    organizationId: string,
    id: string,
    employeeId: string,
    actorUserId: string
  ): Promise<LearningPathEnrollment> {
    const existingPath = await learningPathsRepository.findPathById(organizationId, id);
    if (!existingPath) {
      throw AppError.notFound(ErrorCode.LEARNING_PATH_NOT_FOUND, 'Learning path not found');
    }

    const existingEnrollment = await learningPathsRepository.findEnrollment(id, employeeId);
    if (existingEnrollment) {
      throw AppError.conflict(ErrorCode.ALREADY_ENROLLED, 'Employee already enrolled in this learning path');
    }

    const enrollment = await learningPathsRepository.enroll(organizationId, id, employeeId);
    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'LEARNING_PATH_ENROLLED',
      resource: 'LearningPathEnrollment',
      resourceId: enrollment.id,
      newValue: enrollment,
    });
    return enrollment;
  }
}

export const learningPathsService = new LearningPathsService();
