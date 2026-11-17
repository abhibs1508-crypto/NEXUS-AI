import { WorkflowTemplate, WorkflowTemplateVersion, WorkflowType } from '@prisma/client';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { FeatureFlagKey } from '../features/features.constants';
import { featuresService } from '../features/features.service';
import {
  workflowTemplatesRepository,
  WorkflowTemplatesRepository,
} from './workflow-templates.repository';
import {
  CreateTemplateVersionDto,
  CreateWorkflowStepInput,
  CreateWorkflowTemplateDto,
  UpdateWorkflowTemplateDto,
  WorkflowTemplateFilterQuery,
} from './workflow-templates.types';

export class WorkflowTemplatesService {
  constructor(
    private readonly repository: WorkflowTemplatesRepository = workflowTemplatesRepository
  ) {}

  private async assertFeatures(organizationId: string): Promise<void> {
    const isHrms = await featuresService.isFeatureEnabled(organizationId, FeatureFlagKey.HRMS);
    if (!isHrms) {
      throw AppError.forbidden(
        ErrorCode.FEATURE_DISABLED,
        'HRMS module is required for workflow features'
      );
    }
    const isWorkflow = await featuresService.isFeatureEnabled(
      organizationId,
      FeatureFlagKey.WORKFLOW_ENGINE
    );
    if (!isWorkflow) {
      throw AppError.forbidden(
        ErrorCode.FEATURE_DISABLED,
        'WORKFLOW_ENGINE module is not enabled'
      );
    }
  }

  public async getTemplates(
    organizationId: string,
    query: WorkflowTemplateFilterQuery
  ): Promise<{ data: WorkflowTemplate[]; total: number }> {
    await this.assertFeatures(organizationId);
    return this.repository.findMany(organizationId, query);
  }

  public async getTemplateById(
    organizationId: string,
    id: string
  ): Promise<WorkflowTemplate> {
    await this.assertFeatures(organizationId);
    const template = await this.repository.findById(organizationId, id);
    if (!template) {
      throw AppError.notFound(
        ErrorCode.RESOURCE_NOT_FOUND,
        `Workflow template with id ${id} not found`
      );
    }
    return template;
  }

  public async getTemplateByCode(
    organizationId: string,
    code: string
  ): Promise<WorkflowTemplate> {
    await this.assertFeatures(organizationId);
    const template = await this.repository.findByCode(organizationId, code);
    if (!template) {
      throw AppError.notFound(
        ErrorCode.RESOURCE_NOT_FOUND,
        `Workflow template with code ${code} not found`
      );
    }
    return template;
  }

  public async createTemplate(
    organizationId: string,
    dto: CreateWorkflowTemplateDto,
    creatorUserId?: string
  ): Promise<WorkflowTemplate> {
    await this.assertFeatures(organizationId);

    const existing = await this.repository.findByCode(organizationId, dto.code);
    if (existing) {
      throw AppError.conflict(
        ErrorCode.CONFLICT,
        `Workflow template with code '${dto.code}' already exists in this organization`
      );
    }

    // Default step if none provided
    const steps: CreateWorkflowStepInput[] =
      dto.steps && dto.steps.length > 0
        ? dto.steps
        : [
            {
              stepOrder: 1,
              name: `${dto.name} Primary Review`,
              description: 'Initial mandatory approval step',
              stepType: 'APPROVAL',
              approvalMode: 'SINGLE',
              approverRole: 'MANAGER',
              requiredApprovals: 1,
              weight: 1.0,
              timeoutHours: 48,
            },
          ];

    const template = await this.repository.createTemplateWithInitialVersion(
      organizationId,
      { ...dto, steps },
      creatorUserId
    );

    await auditService.record({
      organizationId,
      userId: creatorUserId,
      action: 'workflow_template.created',
      resource: 'workflow_templates',
      resourceId: template.id,
      newValue: { code: template.code, name: template.name, type: template.workflowType },
    });

    return template;
  }

  public async updateTemplate(
    organizationId: string,
    id: string,
    dto: UpdateWorkflowTemplateDto,
    actorUserId?: string
  ): Promise<WorkflowTemplate> {
    await this.assertFeatures(organizationId);
    await this.getTemplateById(organizationId, id);

    const updated = await this.repository.updateTemplate(organizationId, id, dto);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'workflow_template.updated',
      resource: 'workflow_templates',
      resourceId: id,
      newValue: dto,
    });

    return updated;
  }

  public async createNewVersion(
    organizationId: string,
    templateId: string,
    dto: CreateTemplateVersionDto,
    creatorUserId?: string
  ): Promise<WorkflowTemplateVersion> {
    await this.assertFeatures(organizationId);
    const template = await this.getTemplateById(organizationId, templateId);

    const nextVersionNumber = template.currentVersion + 1;
    const version = await this.repository.createNewVersion(
      templateId,
      nextVersionNumber,
      dto.steps || [],
      dto.changeNotes || `Published version v${nextVersionNumber}`,
      creatorUserId,
      dto.schemaDefinition
    );

    await auditService.record({
      organizationId,
      userId: creatorUserId,
      action: 'workflow_template_version.created',
      resource: 'workflow_template_versions',
      resourceId: version.id,
      newValue: { templateId, versionNumber: nextVersionNumber, changeNotes: dto.changeNotes },
    });

    return version;
  }

  public async seedDefaultTemplates(
    organizationId: string,
    creatorUserId?: string
  ): Promise<WorkflowTemplate[]> {
    await this.assertFeatures(organizationId);

    const defaults: CreateWorkflowTemplateDto[] = [
      {
        code: 'LEAVE_APPROVAL_STANDARD',
        name: 'Leave Approval Workflow',
        description: 'Standard multi-tier employee leave request authorization chain',
        workflowType: WorkflowType.LEAVE_REQUEST,
        category: 'HRMS',
        isDefault: true,
        steps: [
          {
            stepOrder: 1,
            name: 'Direct Manager Approval',
            description: 'Reporting manager schedule and capacity assessment',
            stepType: 'APPROVAL',
            approvalMode: 'SINGLE',
            approverRole: 'REPORTING_MANAGER',
            requiredApprovals: 1,
            weight: 1.0,
            timeoutHours: 24,
          },
          {
            stepOrder: 2,
            name: 'HR Operations Sign-off',
            description: 'HR policy compliance and balance deduction validation',
            stepType: 'APPROVAL',
            approvalMode: 'SINGLE',
            approverRole: 'HR_MANAGER',
            requiredApprovals: 1,
            weight: 1.0,
            timeoutHours: 48,
          },
        ],
      },
      {
        code: 'EXPENSE_REIMBURSEMENT_STANDARD',
        name: 'Expense Approval Workflow',
        description: 'Employee expense claims, travel reimbursement, and finance approval process',
        workflowType: WorkflowType.REIMBURSEMENT_APPROVAL,
        category: 'PAYROLL',
        isDefault: true,
        steps: [
          {
            stepOrder: 1,
            name: 'Line Manager Verification',
            description: 'Review expense receipts and project billability',
            stepType: 'APPROVAL',
            approvalMode: 'SINGLE',
            approverRole: 'MANAGER',
            requiredApprovals: 1,
            weight: 1.0,
            timeoutHours: 48,
          },
          {
            stepOrder: 2,
            name: 'Finance Disbursal Audit',
            description: 'Accounting ledger verification and reimbursement release',
            stepType: 'APPROVAL',
            approvalMode: 'SINGLE',
            approverRole: 'FINANCE_MANAGER',
            requiredApprovals: 1,
            weight: 1.5,
            timeoutHours: 48,
          },
        ],
      },
      {
        code: 'OFFER_APPROVAL_STANDARD',
        name: 'Offer Approval Workflow',
        description: 'Recruitment candidate offer letters, compensation governance, and executive sign-off',
        workflowType: WorkflowType.JOB_OFFER,
        category: 'RECRUITMENT',
        isDefault: true,
        steps: [
          {
            stepOrder: 1,
            name: 'Hiring Manager Sign-off',
            description: 'Role requirement and candidate capability fit confirmation',
            stepType: 'APPROVAL',
            approvalMode: 'SINGLE',
            approverRole: 'HIRING_MANAGER',
            requiredApprovals: 1,
            weight: 1.0,
            timeoutHours: 24,
          },
          {
            stepOrder: 2,
            name: 'Finance & Compensation Director',
            description: 'Pay scale and department budget authorization',
            stepType: 'APPROVAL',
            approvalMode: 'SINGLE',
            approverRole: 'FINANCE_DIRECTOR',
            requiredApprovals: 1,
            weight: 1.5,
            timeoutHours: 48,
          },
          {
            stepOrder: 3,
            name: 'VP Talent Sign-off',
            description: 'Executive hiring approval',
            stepType: 'APPROVAL',
            approvalMode: 'SINGLE',
            approverRole: 'VP_TALENT',
            requiredApprovals: 1,
            weight: 2.0,
            timeoutHours: 72,
          },
        ],
      },
      {
        code: 'TRAINING_APPROVAL_STANDARD',
        name: 'Training Approval Workflow',
        description: 'Corporate training, external courses, and learning budget approval',
        workflowType: WorkflowType.TRAINING_REQUEST,
        category: 'LEARNING',
        isDefault: true,
        steps: [
          {
            stepOrder: 1,
            name: 'Manager Skill Assessment',
            description: 'Verify training relevance to career roadmap and current role',
            stepType: 'APPROVAL',
            approvalMode: 'SINGLE',
            approverRole: 'MANAGER',
            requiredApprovals: 1,
            weight: 1.0,
            timeoutHours: 48,
          },
          {
            stepOrder: 2,
            name: 'LMS Academy Admin',
            description: 'Verify corporate seat licenses and budget allocation',
            stepType: 'APPROVAL',
            approvalMode: 'SINGLE',
            approverRole: 'HR_MANAGER',
            requiredApprovals: 1,
            weight: 1.0,
            timeoutHours: 48,
          },
        ],
      },
      {
        code: 'PROMOTION_APPROVAL_STANDARD',
        name: 'Promotion Approval Workflow',
        description: 'Employee promotion recommendation and designation upgrade workflow',
        workflowType: WorkflowType.PROMOTION_REQUEST,
        category: 'PERFORMANCE',
        isDefault: true,
        steps: [
          {
            stepOrder: 1,
            name: 'Department Head Review',
            description: 'Review performance appraisals, OKR achievements, and peer ratings',
            stepType: 'APPROVAL',
            approvalMode: 'SINGLE',
            approverRole: 'DEPARTMENT_HEAD',
            requiredApprovals: 1,
            weight: 1.0,
            timeoutHours: 72,
          },
          {
            stepOrder: 2,
            name: 'HR & People Operations Committee',
            description: 'Band calibration and equity review',
            stepType: 'APPROVAL',
            approvalMode: 'SINGLE',
            approverRole: 'HR_MANAGER',
            requiredApprovals: 1,
            weight: 1.5,
            timeoutHours: 72,
          },
        ],
      },
      {
        code: 'TRANSFER_APPROVAL_STANDARD',
        name: 'Transfer Approval Workflow',
        description: 'Internal mobility, team transfers, and department reassignment',
        workflowType: WorkflowType.TRANSFER_REQUEST,
        category: 'WORKFORCE',
        isDefault: true,
        steps: [
          {
            stepOrder: 1,
            name: 'Current Manager Release',
            description: 'Handover schedule and release date agreement',
            stepType: 'APPROVAL',
            approvalMode: 'SINGLE',
            approverRole: 'REPORTING_MANAGER',
            requiredApprovals: 1,
            weight: 1.0,
            timeoutHours: 48,
          },
          {
            stepOrder: 2,
            name: 'Receiving Manager Acceptance',
            description: 'New team role setup and resource onboarding confirmation',
            stepType: 'APPROVAL',
            approvalMode: 'SINGLE',
            approverRole: 'DEPARTMENT_HEAD',
            requiredApprovals: 1,
            weight: 1.0,
            timeoutHours: 48,
          },
        ],
      },
      {
        code: 'DOCUMENT_APPROVAL_STANDARD',
        name: 'Document Approval Workflow',
        description: 'Enterprise policies, compliance governance, contracts, and digital signing',
        workflowType: WorkflowType.DOCUMENT_APPROVAL,
        category: 'DOCUMENT_MANAGEMENT',
        isDefault: true,
        steps: [
          {
            stepOrder: 1,
            name: 'Category Owner Review',
            description: 'Verify accuracy and document classification',
            stepType: 'APPROVAL',
            approvalMode: 'SINGLE',
            approverRole: 'DEPARTMENT_HEAD',
            requiredApprovals: 1,
            weight: 1.0,
            timeoutHours: 48,
          },
          {
            stepOrder: 2,
            name: 'Compliance & Legal Verification',
            description: 'Regulatory compliance, confidentiality hold, and digital signature authorization',
            stepType: 'APPROVAL',
            approvalMode: 'SINGLE',
            approverRole: 'LEGAL_COUNSEL',
            requiredApprovals: 1,
            weight: 1.5,
            timeoutHours: 72,
          },
        ],
      },
    ];

    const results: WorkflowTemplate[] = [];
    for (const def of defaults) {
      const existing = await this.repository.findByCode(organizationId, def.code);
      if (!existing) {
        const created = await this.repository.createTemplateWithInitialVersion(
          organizationId,
          def,
          creatorUserId
        );
        results.push(created);
      } else {
        results.push(existing);
      }
    }

    return results;
  }
}

export const workflowTemplatesService = new WorkflowTemplatesService();
