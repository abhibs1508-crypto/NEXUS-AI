import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { documentsService } from './documents.service';
import { DocumentFilterQuery } from './documents.types';

export class DocumentsController {
  // 1. Documents CRUD
  public async createDocument(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const document = await documentsService.createDocument(orgId, req.body, actorUserId);
    sendSuccess(res, 'Document created successfully', document, 201);
  }

  public async getDocumentById(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const document = await documentsService.getDocumentById(
      orgId,
      req.params.id,
      actorUserId,
      req.ip,
      req.headers['user-agent']
    );
    sendSuccess(res, 'Document retrieved successfully', document);
  }

  public async updateDocument(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const document = await documentsService.updateDocument(
      orgId,
      req.params.id,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Document updated successfully', document);
  }

  public async deleteDocument(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const result = await documentsService.deleteDocument(orgId, req.params.id, actorUserId);
    sendSuccess(res, 'Document deleted successfully', result);
  }

  public async listDocuments(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const filters = req.query as unknown as DocumentFilterQuery;
    const result = await documentsService.listDocuments(orgId, filters);
    sendSuccess(res, 'Documents listed successfully', result);
  }

  // 2. Version Control
  public async createVersion(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const version = await documentsService.createVersion(
      orgId,
      req.params.id,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Document version created successfully', version, 201);
  }

  public async getVersions(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const versions = await documentsService.getVersions(orgId, req.params.id);
    sendSuccess(res, 'Document versions retrieved successfully', versions);
  }

  public async rollbackVersion(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const version = await documentsService.rollbackVersion(
      orgId,
      req.params.id,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Document rolled back successfully', version);
  }

  // 3. Digital Signatures
  public async signDocument(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const email = req.user!.email;
    const signature = await documentsService.signDocument(
      orgId,
      req.params.id,
      {
        ...req.body,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      },
      actorUserId,
      email,
      email.split('@')[0]
    );
    sendSuccess(res, 'Document signed successfully', signature, 201);
  }

  public async verifySignature(req: Request, res: Response): Promise<void> {
    const result = await documentsService.verifySignature(req.params.hash);
    sendSuccess(res, 'Signature verified successfully', result);
  }

  // 4. Approvals
  public async submitForApproval(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const approval = await documentsService.submitForApproval(
      orgId,
      req.params.id,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Document submitted for approval', approval, 201);
  }

  public async reviewApproval(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const result = await documentsService.reviewApproval(
      orgId,
      req.params.id,
      req.params.approvalId,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Document review recorded successfully', result);
  }

  // 5. Retention & Expiry
  public async createRetentionPolicy(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const policy = await documentsService.createRetentionPolicy(orgId, req.body, actorUserId);
    sendSuccess(res, 'Retention policy created successfully', policy, 201);
  }

  public async getRetentionPolicies(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const policies = await documentsService.getRetentionPolicies(orgId);
    sendSuccess(res, 'Retention policies retrieved successfully', policies);
  }

  public async applyLegalHold(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const document = await documentsService.applyLegalHold(
      orgId,
      req.params.id,
      req.body,
      actorUserId
    );
    sendSuccess(res, 'Legal hold status updated successfully', document);
  }

  public async createExpiryRule(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const rule = await documentsService.createExpiryRule(orgId, req.body, actorUserId);
    sendSuccess(res, 'Document expiry rule created successfully', rule, 201);
  }

  public async getExpiringDocuments(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const expiring = await documentsService.getExpiringDocuments(orgId);
    sendSuccess(res, 'Expiring documents retrieved successfully', expiring);
  }

  // 6. Categories, Folders, Comments, Shares
  public async createCategory(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const category = await documentsService.createCategory(orgId, req.body, actorUserId);
    sendSuccess(res, 'Document category created successfully', category, 201);
  }

  public async getCategories(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const categories = await documentsService.getCategories(orgId);
    sendSuccess(res, 'Document categories retrieved successfully', categories);
  }

  public async createFolder(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const folder = await documentsService.createFolder(orgId, req.body, actorUserId);
    sendSuccess(res, 'Document folder created successfully', folder, 201);
  }

  public async getFolders(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const folders = await documentsService.getFolders(orgId);
    sendSuccess(res, 'Document folders retrieved successfully', folders);
  }

  public async addComment(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const comment = await documentsService.addComment(orgId, req.params.id, req.body, actorUserId);
    sendSuccess(res, 'Comment added successfully', comment, 201);
  }

  public async shareDocument(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const actorUserId = req.user!.userId;
    const share = await documentsService.shareDocument(orgId, req.params.id, req.body, actorUserId);
    sendSuccess(res, 'Document shared successfully', share, 201);
  }

  // 7. Search & Analytics
  public async searchDocuments(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const filters = req.query as unknown as DocumentFilterQuery;
    const results = await documentsService.searchDocuments(orgId, filters);
    sendSuccess(res, 'Enterprise document search executed successfully', results);
  }

  public async getAnalyticsSummary(req: Request, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;
    const summary = await documentsService.getAnalyticsSummary(orgId);
    sendSuccess(res, 'Document analytics summary retrieved successfully', summary);
  }
}

export const documentsController = new DocumentsController();
