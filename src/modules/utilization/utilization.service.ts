import { prisma } from '../../config/database';
import {
  EmployeeUtilizationDto,
  ListUtilizationQuery,
  ResourceHeatmapDto,
  UtilizationClassification,
} from './utilization.types';

export class UtilizationService {
  /**
   * UTILIZATION ENGINE
   * Formula: Utilization % = (Billable Hours / Capacity Hours) * 100
   * Classification:
   *   0-40%:   UNDERUTILIZED
   *   40-80%:  OPTIMAL
   *   80-100%: FULLY_UTILIZED
   *   >100%:   OVERLOADED
   */
  public classifyUtilization(percentage: number): UtilizationClassification {
    if (percentage <= 40) {
      return 'UNDERUTILIZED';
    }
    if (percentage <= 80) {
      return 'OPTIMAL';
    }
    if (percentage <= 100) {
      return 'FULLY_UTILIZED';
    }
    return 'OVERLOADED';
  }

  public async getUtilizationOverview(
    organizationId: string,
    query: ListUtilizationQuery
  ): Promise<ResourceHeatmapDto> {
    const now = new Date();
    // Default to last 30 days if dates not provided
    const startDate = query.startDate
      ? new Date(query.startDate)
      : new Date(now.getFullYear(), now.getMonth(), 1);
    const endDate = query.endDate ? new Date(query.endDate) : now;

    // Standard 8 hours per working day (assuming 20 working days in a standard month = 160h)
    const dayDiff = Math.max(1, Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24)));
    const workingDays = Math.max(1, Math.round((dayDiff * 5) / 7));
    const capacityHours = workingDays * 8;

    const employees = await prisma.employee.findMany({
      where: {
        organizationId,
        status: 'ACTIVE',
        ...(query.departmentId ? { departmentId: query.departmentId } : {}),
      },
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
        department: { select: { id: true, name: true } },
        designation: { select: { id: true, title: true } },
        timesheets: {
          where: {
            weekStartDate: { lte: endDate },
            weekEndDate: { gte: startDate },
          },
          include: {
            entries: {
              where: {
                workDate: { gte: startDate, lte: endDate },
              },
            },
          },
        },
      },
    });

    const staffList: EmployeeUtilizationDto[] = [];
    let totalOrgBillableHours = 0;
    let totalOrgCapacityHours = 0;

    let underutilizedCount = 0;
    let optimalCount = 0;
    let fullyUtilizedCount = 0;
    let overloadedCount = 0;

    const deptMap = new Map<
      string,
      { id: string; name: string; billable: number; capacity: number; count: number }
    >();

    for (const emp of employees) {
      let billableHours = 0;
      let totalLoggedHours = 0;

      for (const ts of emp.timesheets) {
        for (const entry of ts.entries) {
          billableHours += entry.billableHours;
          totalLoggedHours += entry.hoursWorked;
        }
      }

      const nonBillableHours = Math.max(0, totalLoggedHours - billableHours);
      const utilizationPercentage = Math.round((billableHours / capacityHours) * 100);
      const classification = this.classifyUtilization(utilizationPercentage);

      if (classification === 'UNDERUTILIZED') underutilizedCount++;
      else if (classification === 'OPTIMAL') optimalCount++;
      else if (classification === 'FULLY_UTILIZED') fullyUtilizedCount++;
      else if (classification === 'OVERLOADED') overloadedCount++;

      totalOrgBillableHours += billableHours;
      totalOrgCapacityHours += capacityHours;

      // Department aggregation
      const deptId = emp.department?.id ?? 'unassigned';
      const deptName = emp.department?.name ?? 'General / Unassigned';
      const existingDept = deptMap.get(deptId) ?? {
        id: deptId,
        name: deptName,
        billable: 0,
        capacity: 0,
        count: 0,
      };
      existingDept.billable += billableHours;
      existingDept.capacity += capacityHours;
      existingDept.count += 1;
      deptMap.set(deptId, existingDept);

      const item: EmployeeUtilizationDto = {
        employeeId: emp.id,
        employeeCode: emp.employeeCode,
        employeeName: `${emp.user.firstName} ${emp.user.lastName}`,
        departmentName: emp.department?.name ?? null,
        designationTitle: emp.designation?.title ?? null,
        billableHours,
        nonBillableHours,
        totalLoggedHours,
        capacityHours,
        utilizationPercentage,
        classification,
      };

      if (!query.classification || item.classification === query.classification) {
        staffList.push(item);
      }
    }

    const overallUtilization =
      totalOrgCapacityHours > 0
        ? Math.round((totalOrgBillableHours / totalOrgCapacityHours) * 100)
        : 0;

    const departmentBreakdown = Array.from(deptMap.values()).map((d) => {
      const deptUtil = d.capacity > 0 ? Math.round((d.billable / d.capacity) * 100) : 0;
      return {
        departmentId: d.id,
        departmentName: d.name,
        utilizationPercentage: deptUtil,
        classification: this.classifyUtilization(deptUtil),
        staffCount: d.count,
      };
    });

    return {
      overallUtilizationPercentage: overallUtilization,
      totalBillableHours: totalOrgBillableHours,
      totalCapacityHours: totalOrgCapacityHours,
      summary: {
        underutilizedCount,
        optimalCount,
        fullyUtilizedCount,
        overloadedCount,
        totalStaff: employees.length,
      },
      departmentBreakdown,
      staff: staffList,
    };
  }
}

export const utilizationService = new UtilizationService();
