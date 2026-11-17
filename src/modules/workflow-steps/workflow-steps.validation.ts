import { z } from 'zod';
import { WorkflowApprovalMode, WorkflowStepType } from '@prisma/client';

export const createStepSchema = z.object({
  versionId: z.string().uuid(),
  stepOrder: z.number().int().positive(),
  name: z.string().min(1).max(200),
  description: z.string().max(500).optional(),
  stepType: z.nativeEnum(WorkflowStepType).optional().default(WorkflowStepType.APPROVAL),
  approvalMode: z.nativeEnum(WorkflowApprovalMode).optional().default(WorkflowApprovalMode.SINGLE),
  approverRole: z.string().max(100).optional(),
  approverUserId: z.string().uuid().optional(),
  requiredApprovals: z.number().int().positive().optional().default(1),
  weight: z.number().positive().optional().default(1.0),
  timeoutHours: z.number().int().positive().optional(),
  autoApproveTimeout: z.boolean().optional().default(false),
  allowDelegation: z.boolean().optional().default(true),
  metadataJson: z.record(z.any()).optional(),
});

export const updateStepSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(500).optional(),
  stepType: z.nativeEnum(WorkflowStepType).optional(),
  approvalMode: z.nativeEnum(WorkflowApprovalMode).optional(),
  approverRole: z.string().max(100).optional(),
  approverUserId: z.string().uuid().optional(),
  requiredApprovals: z.number().int().positive().optional(),
  weight: z.number().positive().optional(),
  timeoutHours: z.number().int().positive().optional(),
  autoApproveTimeout: z.boolean().optional(),
  allowDelegation: z.boolean().optional(),
  metadataJson: z.record(z.any()).optional(),
});
