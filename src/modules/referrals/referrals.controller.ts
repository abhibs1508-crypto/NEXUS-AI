import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { referralsService } from './referrals.service';
import { ReferralFilterQuery } from './referrals.types';

export class ReferralsController {
  public async create(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const referrerEmployeeId = req.body.referrerEmployeeId || req.user!.userId;
    const referral = await referralsService.submitReferral(
      orgId,
      referrerEmployeeId,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Employee referral submitted successfully', referral, 201);
  }

  public async getById(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const referral = await referralsService.getReferralById(orgId, req.params.id);
    sendSuccess(res, 'Referral retrieved successfully', referral);
  }

  public async updateBonus(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const updated = await referralsService.updateReferralBonus(
      orgId,
      req.params.id,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Referral bonus status updated successfully', updated);
  }

  public async list(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const result = await referralsService.listReferrals(orgId, req.query as unknown as ReferralFilterQuery);
    sendSuccess(res, 'Referrals retrieved successfully', result);
  }
}

export const referralsController = new ReferralsController();
