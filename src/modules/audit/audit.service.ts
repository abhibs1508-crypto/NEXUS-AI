import { Prisma } from '@prisma/client';
import { getRequestContext } from '../../core/context/request-context';
import { sanitizeLogData } from '../../core/logger/log-sanitizer';
import { auditLogger, logger } from '../../core/logger/logger';
import { AuditRepository, auditRepository } from './audit.repository';
import {
  AuditLogResponseDto,
  CreateAuditLogInput,
  ListAuditLogsQueryDto,
  PaginatedAuditLogsResponseDto,
} from './audit.types';

export class AuditService {
  constructor(private readonly repository: AuditRepository = auditRepository) {}

  private toPrismaJson(
    value: unknown
  ): Prisma.InputJsonValue | Prisma.NullableJsonNullValueInput {
    if (value === undefined || value === null) {
      return Prisma.JsonNull;
    }
    const sanitized = sanitizeLogData(value);
    return sanitized as Prisma.InputJsonValue;
  }

  public async record(input: CreateAuditLogInput): Promise<AuditLogResponseDto | null> {
    const context = getRequestContext();

    const organizationId = input.organizationId ?? context?.organizationId ?? null;
    const userId = input.userId ?? context?.userId ?? null;
    const requestId = input.requestId ?? context?.requestId ?? null;
    const ipAddress = input.ipAddress ?? context?.ipAddress ?? null;

    const sanitizedOldValue =
      input.oldValue !== undefined ? sanitizeLogData(input.oldValue) : null;
    const sanitizedNewValue =
      input.newValue !== undefined ? sanitizeLogData(input.newValue) : null;

    auditLogger.info(`Audit Event: ${input.action}`, {
      request_id: requestId,
      organization_id: organizationId,
      user_id: userId,
      action: input.action,
      resource: input.resource,
      resource_id: input.resourceId ?? null,
      old_value: sanitizedOldValue,
      new_value: sanitizedNewValue,
      ip_address: ipAddress,
      timestamp: new Date().toISOString(),
    });

    try {
      const created = await this.repository.create({
        organizationId,
        userId,
        requestId,
        action: input.action,
        resource: input.resource,
        resourceId: input.resourceId ?? null,
        oldValueJson: this.toPrismaJson(sanitizedOldValue),
        newValueJson: this.toPrismaJson(sanitizedNewValue),
        ipAddress,
      });

      return {
        id: created.id,
        organizationId: created.organizationId,
        userId: created.userId,
        requestId: created.requestId,
        action: created.action,
        resource: created.resource,
        resourceId: created.resourceId,
        oldValueJson: created.oldValueJson,
        newValueJson: created.newValueJson,
        ipAddress: created.ipAddress,
        createdAt: created.createdAt,
      };
    } catch (error: unknown) {
      logger.error('Failed to persist audit log record to database', {
        action: input.action,
        resource: input.resource,
        error: error instanceof Error ? error.message : String(error),
      });
      return null;
    }
  }

  public async listAuditLogs(
    organizationId: string,
    query: ListAuditLogsQueryDto
  ): Promise<PaginatedAuditLogsResponseDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const { logs, total } = await this.repository.findAllByOrganization({
      organizationId,
      page,
      limit,
      action: query.action,
      resource: query.resource,
      userId: query.userId,
    });

    return {
      items: logs.map((item) => ({
        id: item.id,
        organizationId: item.organizationId,
        userId: item.userId,
        requestId: item.requestId,
        action: item.action,
        resource: item.resource,
        resourceId: item.resourceId,
        oldValueJson: item.oldValueJson,
        newValueJson: item.newValueJson,
        ipAddress: item.ipAddress,
        createdAt: item.createdAt,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }
}

export const auditService = new AuditService();
