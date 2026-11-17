import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { certificationsService } from './certifications.service';
import { CertificationFilterQuery } from './certifications.types';

export class CertificationsController {
  public async create(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const certification = await certificationsService.createCertification(orgId, req.body, actorUserId);
    sendSuccess(res, 'Certification created successfully', certification, 201);
  }

  public async getById(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const certification = await certificationsService.getCertificationById(orgId, req.params.id);
    sendSuccess(res, 'Certification details retrieved successfully', certification);
  }

  public async list(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const filters = req.query as unknown as CertificationFilterQuery;
    const result = await certificationsService.listCertifications(orgId, filters);
    sendSuccess(res, 'Certifications retrieved successfully', result);
  }

  public async issue(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const issued = await certificationsService.issueCertification(orgId, req.body, actorUserId);
    sendSuccess(res, 'Employee certification issued successfully', issued, 201);
  }

  public async getMyCertifications(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const employeeId = (req.query.employeeId as string) || (req.user as unknown as { employeeId?: string }).employeeId || req.user!.userId;
    const certs = await certificationsService.getMyCertifications(orgId, employeeId);
    sendSuccess(res, 'My certifications retrieved successfully', certs);
  }

  public async verify(req: Request, res: Response): Promise<void> {
    const verification = await certificationsService.verifyCertificate(req.params.certificateNumber);
    sendSuccess(res, 'Certificate verification retrieved successfully', verification);
  }

  public async renew(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const renewed = await certificationsService.renewCertification(orgId, req.params.id, actorUserId);
    sendSuccess(res, 'Employee certification renewed successfully', renewed);
  }

  public async getExpiringSoon(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const expiring = await certificationsService.getExpiringSoon(orgId);
    sendSuccess(res, 'Expiring certifications retrieved successfully', expiring);
  }
}

export const certificationsController = new CertificationsController();
