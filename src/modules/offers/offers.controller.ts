import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { offersService } from './offers.service';
import { OfferFilterQuery } from './offers.types';

export class OffersController {
  public async create(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const result = await offersService.createOffer(orgId, req.body, actorUserId);
    sendSuccess(res, 'Job offer drafted and submitted for multi-tier approval', result, 201);
  }

  public async getById(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const offer = await offersService.getOfferById(orgId, req.params.id);
    sendSuccess(res, 'Offer retrieved successfully', offer);
  }

  public async approve(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const approverEmployeeId = req.body.approverEmployeeId || req.user!.userId;
    const result = await offersService.approveOffer(
      orgId,
      req.params.id,
      approverEmployeeId,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Offer approval status recorded', result);
  }

  public async extend(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const updated = await offersService.extendOffer(orgId, req.params.id, actorUserId);
    sendSuccess(res, 'Offer extended to candidate successfully', updated);
  }

  public async respond(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const updated = await offersService.respondToOffer(
      orgId,
      req.params.id,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Candidate offer response recorded', updated);
  }

  public async list(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const result = await offersService.listOffers(orgId, req.query as unknown as OfferFilterQuery);
    sendSuccess(res, 'Offers retrieved successfully', result);
  }
}

export const offersController = new OffersController();
