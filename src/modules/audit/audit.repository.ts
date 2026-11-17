import { AuditLog, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';

export class AuditRepository {
  public async create(data: {
    organizationId?: string | null;
    userId?: string | null;
    requestId?: string | null;
    action: string;
    resource: string;
    resourceId?: string | null;
    oldValueJson?: Prisma.InputJsonValue | Prisma.NullableJsonNullValueInput;
    newValueJson?: Prisma.InputJsonValue | Prisma.NullableJsonNullValueInput;
    ipAddress?: string | null;
  }): Promise<AuditLog> {
    return prisma.auditLog.create({
      data: {
        organizationId: data.organizationId ?? null,
        userId: data.userId ?? null,
        requestId: data.requestId ?? null,
        action: data.action,
        resource: data.resource,
        resourceId: data.resourceId ?? null,
        oldValueJson: data.oldValueJson ?? Prisma.JsonNull,
        newValueJson: data.newValueJson ?? Prisma.JsonNull,
        ipAddress: data.ipAddress ?? null,
      },
    });
  }

  public async findAllByOrganization(params: {
    organizationId: string;
    page: number;
    limit: number;
    action?: string;
    resource?: string;
    userId?: string;
  }): Promise<{ logs: AuditLog[]; total: number }> {
    const where: Prisma.AuditLogWhereInput = {
      organizationId: params.organizationId,
      ...(params.action ? { action: params.action } : {}),
      ...(params.resource ? { resource: params.resource } : {}),
      ...(params.userId ? { userId: params.userId } : {}),
    };

    const skip = (params.page - 1) * params.limit;

    const [logs, total] = await prisma.$transaction([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: params.limit,
      }),
      prisma.auditLog.count({ where }),
    ]);

    return { logs, total };
  }
}

export const auditRepository = new AuditRepository();
