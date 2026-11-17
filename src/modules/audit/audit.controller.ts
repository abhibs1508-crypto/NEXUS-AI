import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { sendSuccess } from '../../core/utils/response.util';
import { auditService, AuditService } from './audit.service';
import { ListAuditLogsQueryDto } from './audit.types';

export class AuditController {
  constructor(private readonly service: AuditService = auditService) {}

  public listAuditLogs = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required', ErrorCode.UNAUTHORIZED);
    }

    const query = req.query as unknown as ListAuditLogsQueryDto;
    const result = await this.service.listAuditLogs(req.user.organizationId, query);
    sendSuccess(res, 'Audit logs retrieved successfully', result, 200);
  };
}

export const auditController = new AuditController();
