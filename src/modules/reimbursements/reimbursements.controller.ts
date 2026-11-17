import { Request, Response } from 'express';
import { UnauthorizedError } from '../../core/exceptions/app-error';
import { sendSuccess } from '../../core/utils/response.util';
import {
  reimbursementsService,
  ReimbursementsService,
} from './reimbursements.service';
import {
  CreateReimbursementDto,
  ListReimbursementsQueryDto,
  ReviewReimbursementDto,
} from './reimbursements.types';

export class ReimbursementsController {
  constructor(
    private readonly service: ReimbursementsService = reimbursementsService
  ) {}

  private getAuthContext(req: Request): {
    organizationId: string;
    userId: string;
    permissions: string[];
  } {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }
    return {
      organizationId: req.user.organizationId,
      userId: req.user.userId,
      permissions: req.user.permissions || [],
    };
  }

  public requestReimbursement = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as CreateReimbursementDto;
    const created = await this.service.requestReimbursement(
      organizationId,
      userId,
      dto
    );
    sendSuccess(res, 'Reimbursement request submitted successfully', created, 201);
  };

  public listReimbursements = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId, userId, permissions } = this.getAuthContext(req);
    const query = req.query as unknown as ListReimbursementsQueryDto;
    const result = await this.service.listReimbursements(
      organizationId,
      userId,
      permissions,
      query
    );
    sendSuccess(res, 'Reimbursements retrieved successfully', result);
  };

  public approveReimbursement = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as ReviewReimbursementDto;
    const approved = await this.service.approveReimbursement(
      organizationId,
      req.params.id,
      userId,
      dto
    );
    sendSuccess(res, 'Reimbursement approved successfully', approved);
  };

  public rejectReimbursement = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { organizationId, userId } = this.getAuthContext(req);
    const dto = req.body as ReviewReimbursementDto;
    const rejected = await this.service.rejectReimbursement(
      organizationId,
      req.params.id,
      userId,
      dto
    );
    sendSuccess(res, 'Reimbursement rejected successfully', rejected);
  };
}

export const reimbursementsController = new ReimbursementsController();
