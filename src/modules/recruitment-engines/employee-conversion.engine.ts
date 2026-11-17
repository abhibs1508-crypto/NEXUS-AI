/**
 * NEXUS AI - Employee Conversion Engine
 * Atomic Candidate-to-Employee Transition, Identity Provisioning, Salary Structure & Onboarding Launch
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';

export interface ConvertCandidateInput {
  organizationId: string;
  candidateId: string;
  applicationId: string;
  departmentId: string;
  designationId?: string;
  managerId?: string;
  joiningDate: Date;
  employmentType?: string;
  baseSalary: number;
  totalCompensation?: number;
  buddyId?: string;
  itAdminId?: string;
  actorUserId?: string;
}

export interface ConvertedEmployeeResult {
  userId: string;
  employeeId: string;
  employeeCode: string;
  onboardingWorkflowId: string;
  candidateId: string;
  applicationId: string;
}

export class EmployeeConversionEngine {
  /**
   * Generates next sequential employee code for the organization (format: EMP-000001)
   */
  public static async generateNextEmployeeCode(
    prisma: PrismaClient,
    organizationId: string
  ): Promise<string> {
    const lastEmployee = await prisma.employee.findFirst({
      where: { organizationId },
      orderBy: { employeeCode: 'desc' },
      select: { employeeCode: true },
    });

    if (!lastEmployee || !lastEmployee.employeeCode) {
      return 'EMP-000001';
    }

    const match = lastEmployee.employeeCode.match(/EMP-(\d+)/);
    if (!match) {
      return 'EMP-000001';
    }

    const nextNum = parseInt(match[1], 10) + 1;
    return `EMP-${String(nextNum).padStart(6, '0')}`;
  }

  /**
   * Executes atomic candidate-to-employee conversion transaction
   */
  public static async convertCandidate(
    prisma: PrismaClient,
    input: ConvertCandidateInput
  ): Promise<ConvertedEmployeeResult> {
    // 1. Verify candidate and application exist
    const candidate = await prisma.candidate.findFirst({
      where: { id: input.candidateId, organizationId: input.organizationId },
    });
    if (!candidate) {
      throw AppError.notFound(
        ErrorCode.CANDIDATE_NOT_FOUND,
        `Candidate with id '${input.candidateId}' not found.`
      );
    }

    if (candidate.convertedEmployeeId) {
      throw AppError.badRequest(
        ErrorCode.VALIDATION_ERROR,
        `Candidate '${candidate.firstName} ${candidate.lastName}' has already been converted to an employee.`
      );
    }

    const application = await prisma.application.findFirst({
      where: { id: input.applicationId, organizationId: input.organizationId },
    });
    if (!application) {
      throw AppError.notFound(
        ErrorCode.APPLICATION_NOT_FOUND,
        `Application with id '${input.applicationId}' not found.`
      );
    }

    // 2. Generate employee code
    const employeeCode = await this.generateNextEmployeeCode(prisma, input.organizationId);

    // 3. Execute atomic conversion within a transaction
    const result = await prisma.$transaction(async (tx) => {
      // 3a. User account check or creation
      let user = await tx.user.findFirst({
        where: { email: candidate.email.toLowerCase() },
      });

      if (!user) {
        const defaultPasswordHash = await bcrypt.hash('NexusWelcome2026!', 10);
        user = await tx.user.create({
          data: {
            organizationId: input.organizationId,
            email: candidate.email.toLowerCase(),
            passwordHash: defaultPasswordHash,
            firstName: candidate.firstName,
            lastName: candidate.lastName,
            status: 'ACTIVE',
          },
        });
      }

      // 3b. Create Employee record
      const employee = await tx.employee.create({
        data: {
          organizationId: input.organizationId,
          userId: user.id,
          employeeCode,
          departmentId: input.departmentId,
          designationId: input.designationId,
          managerId: input.managerId,
          joiningDate: input.joiningDate,
          employmentType: input.employmentType ?? 'FULL_TIME',
          status: 'ACTIVE',
        },
      });

      // 3c. Create Employee Salary record if salary structure exists
      const salaryStructure = await tx.salaryStructure.findFirst({
        where: { organizationId: input.organizationId, isActive: true },
      });
      if (salaryStructure) {
        const annualCTC = input.totalCompensation ?? (input.baseSalary * 12);
        const monthlyGross = input.baseSalary;
        await tx.employeeSalary.create({
          data: {
            organizationId: input.organizationId,
            employeeId: employee.id,
            salaryStructureId: salaryStructure.id,
            annualCTC,
            monthlyGross,
            monthlyNetExpected: monthlyGross * 0.8,
            effectiveFrom: input.joiningDate,
            isActive: true,
          },
        });
      }

      // 3d. Update candidate with convertedEmployeeId and HIRED status
      await tx.candidate.update({
        where: { id: candidate.id },
        data: {
          status: 'HIRED',
          convertedEmployeeId: employee.id,
        },
      });

      // 3e. Update application with HIRED stage
      await tx.application.update({
        where: { id: application.id },
        data: {
          currentStage: 'HIRED',
          status: 'HIRED',
          lastActivityAt: new Date(),
        },
      });

      // 3f. Create candidate activity log
      await tx.candidateActivity.create({
        data: {
          organizationId: input.organizationId,
          candidateId: candidate.id,
          action: 'EMPLOYEE_CONVERTED',
          actorId: input.actorUserId,
          details: `Candidate converted to Employee with code ${employeeCode}.`,
        },
      });

      // 3g. Launch Onboarding Workflow
      const targetCompletion = new Date(input.joiningDate);
      targetCompletion.setDate(targetCompletion.getDate() + 30);

      const workflow = await tx.onboardingWorkflow.create({
        data: {
          organizationId: input.organizationId,
          candidateId: candidate.id,
          employeeId: employee.id,
          startDate: input.joiningDate,
          targetCompletionDate: targetCompletion,
          status: 'IN_PROGRESS',
          progressPercentage: 0,
          buddyId: input.buddyId,
          itAdminId: input.itAdminId,
          tasks: {
            create: [
              {
                title: 'Sign Employment Agreement & Identity Proofs',
                description: 'Upload signed offer letter, tax declarations, and government identity document.',
                category: 'DOCUMENTATION',
                assignedRole: 'CANDIDATE',
                dueDate: input.joiningDate,
                requiresDocument: true,
                orderIndex: 1,
              },
              {
                title: 'Hardware Provisioning (Laptop & Accessories)',
                description: 'Configure corporate workstation and deliver equipment.',
                category: 'HARDWARE_PROVISIONING',
                assignedRole: 'IT_ADMIN',
                assigneeId: input.itAdminId,
                dueDate: input.joiningDate,
                orderIndex: 2,
              },
              {
                title: 'Provision Corporate Email & Single Sign-On Access',
                description: 'Setup Google Workspace / Microsoft 365, Slack, GitHub, and Jira permissions.',
                category: 'SOFTWARE_ACCESS',
                assignedRole: 'IT_ADMIN',
                assigneeId: input.itAdminId,
                dueDate: input.joiningDate,
                orderIndex: 3,
              },
              {
                title: 'Welcome & Team Orientation Introduction',
                description: 'Meet manager and assigned buddy for the team welcome meeting.',
                category: 'TEAM_INTRODUCTION',
                assignedRole: 'BUDDY',
                assigneeId: input.buddyId,
                dueDate: new Date(input.joiningDate.getTime() + 2 * 24 * 3600 * 1000),
                orderIndex: 4,
              },
            ],
          },
        },
      });

      return {
        userId: user.id,
        employeeId: employee.id,
        employeeCode,
        onboardingWorkflowId: workflow.id,
        candidateId: candidate.id,
        applicationId: application.id,
      };
    });

    // 4. Audit Log
    await auditService.record({
      organizationId: input.organizationId,
      userId: input.actorUserId,
      action: 'candidate.converted_to_employee',
      resource: 'employees',
      resourceId: result.employeeId,
      newValue: {
        candidateId: input.candidateId,
        employeeCode: result.employeeCode,
        departmentId: input.departmentId,
        joiningDate: input.joiningDate,
      },
    });

    return result;
  }
}
