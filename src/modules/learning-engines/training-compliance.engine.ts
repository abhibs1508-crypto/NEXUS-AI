export interface EmployeeComplianceRecord {
  employeeId: string;
  employeeName: string;
  departmentId: string;
  courseId: string;
  courseTitle: string;
  complianceType: string;
  status: 'ENROLLED' | 'IN_PROGRESS' | 'COMPLETED' | 'DROPPED' | 'EXPIRED';
  dueDate?: Date;
  completedAt?: Date;
}

export interface DepartmentComplianceSummary {
  departmentId: string;
  totalAssigned: number;
  completed: number;
  overdue: number;
  expiringSoon: number;
  complianceRate: number; // 0 - 100%
  riskLevel: 'LOW_RISK' | 'MODERATE_RISK' | 'CRITICAL_AUDIT_RISK';
}

export interface OrganizationComplianceAuditReport {
  totalMandatoryAssigned: number;
  totalCompleted: number;
  totalOverdue: number;
  totalExpiringSoon: number;
  overallComplianceRate: number; // 0 - 100%
  auditRiskLevel: 'LOW_RISK' | 'MODERATE_RISK' | 'CRITICAL_AUDIT_RISK';
  departmentSummaries: DepartmentComplianceSummary[];
  overdueEmployees: {
    employeeId: string;
    employeeName: string;
    courseTitle: string;
    dueDate?: string;
    daysOverdue: number;
  }[];
}

export class TrainingComplianceEngine {
  /**
   * Audits organizational, departmental, and employee compliance status for mandatory trainings.
   */
  public auditCompliance(
    records: EmployeeComplianceRecord[],
    currentDate = new Date()
  ): OrganizationComplianceAuditReport {
    if (records.length === 0) {
      return {
        totalMandatoryAssigned: 0,
        totalCompleted: 0,
        totalOverdue: 0,
        totalExpiringSoon: 0,
        overallComplianceRate: 100.0,
        auditRiskLevel: 'LOW_RISK',
        departmentSummaries: [],
        overdueEmployees: [],
      };
    }

    const deptMap = new Map<
      string,
      { total: number; completed: number; overdue: number; expiring: number }
    >();
    const overdueEmployees: OrganizationComplianceAuditReport['overdueEmployees'] = [];

    let totalCompleted = 0;
    let totalOverdue = 0;
    let totalExpiringSoon = 0;

    for (const rec of records) {
      if (!deptMap.has(rec.departmentId)) {
        deptMap.set(rec.departmentId, { total: 0, completed: 0, overdue: 0, expiring: 0 });
      }
      const deptStats = deptMap.get(rec.departmentId)!;
      deptStats.total++;

      const isCompleted = rec.status === 'COMPLETED';
      let daysOverdue = 0;

      if (isCompleted) {
        totalCompleted++;
        deptStats.completed++;
      } else if (rec.dueDate && rec.dueDate.getTime() < currentDate.getTime()) {
        totalOverdue++;
        deptStats.overdue++;
        daysOverdue = Math.ceil(
          (currentDate.getTime() - rec.dueDate.getTime()) / (1000 * 60 * 60 * 24)
        );

        overdueEmployees.push({
          employeeId: rec.employeeId,
          employeeName: rec.employeeName,
          courseTitle: rec.courseTitle,
          dueDate: rec.dueDate.toISOString().split('T')[0],
          daysOverdue,
        });
      } else if (
        rec.dueDate &&
        rec.dueDate.getTime() - currentDate.getTime() <= 14 * 86400000
      ) {
        totalExpiringSoon++;
        deptStats.expiring++;
      }
    }

    const overallComplianceRate = Number(
      ((totalCompleted / records.length) * 100).toFixed(1)
    );

    let auditRiskLevel: 'LOW_RISK' | 'MODERATE_RISK' | 'CRITICAL_AUDIT_RISK' = 'LOW_RISK';
    if (overallComplianceRate < 80.0 || totalOverdue > 10) {
      auditRiskLevel = 'CRITICAL_AUDIT_RISK';
    } else if (overallComplianceRate < 95.0 || totalOverdue > 0) {
      auditRiskLevel = 'MODERATE_RISK';
    }

    const departmentSummaries: DepartmentComplianceSummary[] = Array.from(
      deptMap.entries()
    ).map(([deptId, stats]) => {
      const rate = Number(((stats.completed / stats.total) * 100).toFixed(1));
      let risk: 'LOW_RISK' | 'MODERATE_RISK' | 'CRITICAL_AUDIT_RISK' = 'LOW_RISK';
      if (rate < 80.0 || stats.overdue > 3) {
        risk = 'CRITICAL_AUDIT_RISK';
      } else if (rate < 95.0 || stats.overdue > 0) {
        risk = 'MODERATE_RISK';
      }

      return {
        departmentId: deptId,
        totalAssigned: stats.total,
        completed: stats.completed,
        overdue: stats.overdue,
        expiringSoon: stats.expiring,
        complianceRate: rate,
        riskLevel: risk,
      };
    });

    return {
      totalMandatoryAssigned: records.length,
      totalCompleted,
      totalOverdue,
      totalExpiringSoon,
      overallComplianceRate,
      auditRiskLevel,
      departmentSummaries,
      overdueEmployees,
    };
  }
}

export const trainingComplianceEngine = new TrainingComplianceEngine();
