import { prisma } from '../../config/database';
import {
  OrganizationComplianceAuditReport,
  trainingComplianceEngine,
} from '../learning-engines/training-compliance.engine';
import { DepartmentLearningMetric, LearningAnalyticsSummary } from './learning-analytics.types';

export class LearningAnalyticsService {
  public async getSummary(organizationId: string): Promise<LearningAnalyticsSummary> {
    const [
      totalCourses,
      publishedCourses,
      totalEnrollments,
      completedEnrollments,
      totalEmployees,
      activeCertifications,
      totalCertifications,
      skillGapProfiles,
      leadershipProfiles,
      trainingAttendances,
      mandatoryEnrollments,
    ] = await Promise.all([
      prisma.course.count({ where: { organizationId } }),
      prisma.course.count({ where: { organizationId, status: 'PUBLISHED' } }),
      prisma.courseEnrollment.count({ where: { organizationId } }),
      prisma.courseEnrollment.count({ where: { organizationId, status: 'COMPLETED' } }),
      prisma.employee.count({ where: { organizationId, status: 'ACTIVE' } }),
      prisma.employeeCertification.count({
        where: { organizationId, status: 'ACTIVE', verificationStatus: 'VERIFIED' },
      }),
      prisma.employeeCertification.count({ where: { organizationId } }),
      prisma.skillGapProfile.findMany({
        where: { organizationId },
        select: { overallGapScore: true },
      }),
      prisma.leadershipProfile.findMany({
        where: { organizationId },
        select: { readinessScore: true },
      }),
      prisma.trainingAttendance.findMany({
        where: { event: { organizationId } },
        select: { attendedMinutes: true },
      }),
      prisma.courseEnrollment.findMany({
        where: {
          organizationId,
          course: { isMandatory: true },
        },
        include: {
          employee: {
            select: {
              id: true,
              departmentId: true,
              user: { select: { firstName: true, lastName: true } },
            },
          },
          course: { select: { id: true, title: true, complianceType: true } },
        },
      }),
    ]);

    const courseCompletionRate =
      totalEnrollments > 0 ? Number(((completedEnrollments / totalEnrollments) * 100).toFixed(1)) : 0;

    const activeCertificationsRate =
      totalCertifications > 0
        ? Number(((activeCertifications / totalCertifications) * 100).toFixed(1))
        : 100.0;

    // Training hours calculation
    const totalMinutesAttended = trainingAttendances.reduce((acc, a) => acc + (a.attendedMinutes || 0), 0);
    const totalTrainingHours = Number((totalMinutesAttended / 60.0).toFixed(1));
    const avgTrainingHoursPerEmployee =
      totalEmployees > 0 ? Number((totalTrainingHours / totalEmployees).toFixed(1)) : 0;

    // Learning adoption: % of active employees with >= 1 enrollment
    const activeEnrolledEmployees = await prisma.courseEnrollment.groupBy({
      by: ['employeeId'],
      where: { organizationId },
    });
    const learningAdoptionRate =
      totalEmployees > 0
        ? Number(((activeEnrolledEmployees.length / totalEmployees) * 100).toFixed(1))
        : 0;

    // Skill Growth Index = avg(100 - overallGapScore)
    let skillGrowthIndex = 82.5; // default fallback
    if (skillGapProfiles.length > 0) {
      const sumProficiency = skillGapProfiles.reduce((acc, p) => acc + Math.max(0, 100 - p.overallGapScore), 0);
      skillGrowthIndex = Number((sumProficiency / skillGapProfiles.length).toFixed(1));
    }

    // Leadership Readiness Index = avg(readinessScore)
    let leadershipReadinessIndex = 75.0; // default fallback
    if (leadershipProfiles.length > 0) {
      const sumReadiness = leadershipProfiles.reduce((acc, p) => acc + p.readinessScore, 0);
      leadershipReadinessIndex = Number((sumReadiness / leadershipProfiles.length).toFixed(1));
    }

    // Compliance audit report
    const complianceRecords = mandatoryEnrollments.map((e) => ({
      employeeId: e.employee.id,
      employeeName: `${e.employee.user.firstName} ${e.employee.user.lastName}`,
      departmentId: e.employee.departmentId || 'unassigned',
      courseId: e.course.id,
      courseTitle: e.course.title,
      complianceType: e.course.complianceType,
      status: e.status,
      dueDate: e.dueDate ?? undefined,
      completedAt: e.completedAt ?? undefined,
    }));

    const auditReport = trainingComplianceEngine.auditCompliance(complianceRecords);

    return {
      totalCourses,
      publishedCourses,
      totalEnrollments,
      completedEnrollments,
      courseCompletionRate,
      totalCertificationsIssued: totalCertifications,
      activeCertificationsRate,
      totalTrainingHours,
      avgTrainingHoursPerEmployee,
      learningAdoptionRate,
      skillGrowthIndex,
      leadershipReadinessIndex,
      complianceRate: auditReport.overallComplianceRate,
      auditRiskLevel: auditReport.auditRiskLevel,
    };
  }

  public async getComplianceAudit(organizationId: string): Promise<OrganizationComplianceAuditReport> {
    const mandatoryEnrollments = await prisma.courseEnrollment.findMany({
      where: {
        organizationId,
        course: { isMandatory: true },
      },
      include: {
        employee: {
          select: {
            id: true,
            departmentId: true,
            user: { select: { firstName: true, lastName: true } },
          },
        },
        course: { select: { id: true, title: true, complianceType: true } },
      },
    });

    const complianceRecords = mandatoryEnrollments.map((e) => ({
      employeeId: e.employee.id,
      employeeName: `${e.employee.user.firstName} ${e.employee.user.lastName}`,
      departmentId: e.employee.departmentId || 'unassigned',
      courseId: e.course.id,
      courseTitle: e.course.title,
      complianceType: e.course.complianceType,
      status: e.status,
      dueDate: e.dueDate ?? undefined,
      completedAt: e.completedAt ?? undefined,
    }));

    return trainingComplianceEngine.auditCompliance(complianceRecords);
  }

  public async getDepartmentBreakdown(organizationId: string): Promise<DepartmentLearningMetric[]> {
    const departments = await prisma.department.findMany({
      where: { organizationId },
      include: {
        employees: {
          include: {
            courseEnrollments: {
              include: { course: true },
            },
            trainingAttendances: true,
          },
        },
      },
    });

    return departments.map((dept) => {
      let enrolledCount = 0;
      let completedCount = 0;
      let totalMinutes = 0;
      let mandatoryTotal = 0;
      let mandatoryCompleted = 0;

      for (const emp of dept.employees) {
        enrolledCount += emp.courseEnrollments.length;
        for (const enroll of emp.courseEnrollments) {
          if (enroll.status === 'COMPLETED') {
            completedCount++;
          }
          if (enroll.course.isMandatory) {
            mandatoryTotal++;
            if (enroll.status === 'COMPLETED') {
              mandatoryCompleted++;
            }
          }
        }
        for (const att of emp.trainingAttendances) {
          totalMinutes += att.attendedMinutes || 0;
        }
      }

      const completionRate =
        enrolledCount > 0 ? Number(((completedCount / enrolledCount) * 100).toFixed(1)) : 0;

      const complianceRate =
        mandatoryTotal > 0 ? Number(((mandatoryCompleted / mandatoryTotal) * 100).toFixed(1)) : 100.0;

      const totalTrainingHours = Number((totalMinutes / 60.0).toFixed(1));

      // Learning Index: 50% completion rate + 30% compliance rate + 20% activity factor
      const learningIndex = Number(
        (completionRate * 0.5 + complianceRate * 0.3 + Math.min(20, totalTrainingHours * 2)).toFixed(1)
      );

      return {
        departmentId: dept.id,
        departmentName: dept.name,
        enrolledCount,
        completedCount,
        completionRate,
        totalTrainingHours,
        complianceRate,
        learningIndex,
      };
    });
  }
}

export const learningAnalyticsService = new LearningAnalyticsService();
