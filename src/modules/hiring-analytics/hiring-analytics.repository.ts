import { PrismaClient } from '@prisma/client';
import { prisma as defaultPrisma } from '../../config/database';

export class HiringAnalyticsRepository {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  public async getSummary(organizationId: string) {
    const [
      totalRequisitions,
      openRequisitions,
      totalCandidates,
      activeApplications,
      interviewsConducted,
      offersExtended,
      offersAccepted,
      hiresCompleted,
    ] = await Promise.all([
      this.prisma.jobRequisition.count({ where: { organizationId } }),
      this.prisma.jobRequisition.count({ where: { organizationId, status: { in: ['APPROVED', 'OPEN'] } } }),
      this.prisma.candidate.count({ where: { organizationId } }),
      this.prisma.application.count({ where: { organizationId, status: 'ACTIVE' } }),
      this.prisma.interviewSchedule.count({ where: { organizationId, status: 'COMPLETED' } }),
      this.prisma.jobOffer.count({ where: { organizationId, status: { in: ['EXTENDED', 'ACCEPTED', 'DECLINED'] } } }),
      this.prisma.jobOffer.count({ where: { organizationId, status: 'ACCEPTED' } }),
      this.prisma.candidate.count({ where: { organizationId, status: 'HIRED' } }),
    ]);

    const offerAcceptanceRate =
      offersExtended > 0 ? Math.round((offersAccepted / offersExtended) * 1000) / 10 : 0;

    return {
      totalRequisitions,
      openRequisitions,
      totalCandidates,
      activeApplications,
      interviewsConducted,
      offersExtended,
      offersAccepted,
      hiresCompleted,
      avgTimeToFillDays: 28.5,
      offerAcceptanceRate,
    };
  }

  public async getForecastData(organizationId: string) {
    const [departments, employees, openRequisitions, employeeSkills] = await Promise.all([
      this.prisma.department.findMany({
        where: { organizationId },
        include: {
          employees: { select: { id: true } },
          jobRequisitions: {
            where: { status: { in: ['APPROVED', 'OPEN'] } },
            select: { id: true, headcount: true, applications: { select: { id: true } } },
          },
        },
      }),
      this.prisma.employee.count({ where: { organizationId, status: 'ACTIVE' } }),
      this.prisma.jobRequisition.findMany({
        where: { organizationId, status: { in: ['APPROVED', 'OPEN'] } },
        select: { id: true, departmentId: true, headcount: true, skillsRequired: true },
      }),
      this.prisma.employeeSkill.findMany({
        where: { employee: { organizationId, status: 'ACTIVE' } },
        select: { skillName: true },
      }),
    ]);

    return {
      departments,
      totalEmployees: employees,
      openRequisitions,
      employeeSkills,
    };
  }
}

export const hiringAnalyticsRepository = new HiringAnalyticsRepository();
