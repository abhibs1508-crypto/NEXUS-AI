import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { requisitionsService } from './requisitions.service';
import { RequisitionFilterQuery } from './requisitions.types';

export class RequisitionsController {
  public async create(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const requisition = await requisitionsService.createRequisition(orgId, req.body, actorUserId);
    sendSuccess(res, 'Job requisition created successfully', requisition, 201);
  }

  public async getById(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const requisition = await requisitionsService.getRequisitionById(orgId, req.params.id);
    sendSuccess(res, 'Job requisition retrieved successfully', requisition);
  }

  public async update(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const updated = await requisitionsService.updateRequisition(
      orgId,
      req.params.id,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Job requisition updated successfully', updated);
  }

  public async approve(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const approverEmployeeId = req.body.approverEmployeeId || req.user!.userId;
    const { approved, rejectionReason } = req.body;
    const result = await requisitionsService.approveRequisition(
      orgId,
      req.params.id,
      approved,
      approverEmployeeId,
      rejectionReason,
      actorUserId
    );
    sendSuccess(
      res,
      approved ? 'Job requisition approved successfully' : 'Job requisition rejected',
      result
    );
  }

  public async list(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const result = await requisitionsService.listRequisitions(orgId, req.query as unknown as RequisitionFilterQuery);
    sendSuccess(res, 'Job requisitions retrieved successfully', result);
  }
}

export const requisitionsController = new RequisitionsController();
