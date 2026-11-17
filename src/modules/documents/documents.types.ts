import {
  Document,
  DocumentAccessLevel,
  DocumentApproval,
  DocumentApprovalStatus,
  DocumentCategory,
  DocumentClassification,
  DocumentComment,
  DocumentFileType,
  DocumentFolder,
  DocumentMetadata,
  DocumentPermission,
  DocumentShare,
  DocumentSignature,
  DocumentTag,
  DocumentType,
  DocumentVersion,
  RetentionAction,
} from '@prisma/client';

export interface CreateDocumentDto {
  title: string;
  documentType: DocumentType;
  classification?: DocumentClassification;
  categoryId?: string;
  folderId?: string;
  fileType: DocumentFileType;
  fileUrl: string;
  fileSize: number;
  checksumSha256?: string;
  mimeType?: string;
  employeeId?: string;
  candidateId?: string;
  expiryDate?: string | Date;
  retentionYears?: number;
  description?: string;
  tags?: string[];
  metadata?: Record<string, string>;
}

export interface UpdateDocumentDto {
  title?: string;
  classification?: DocumentClassification;
  categoryId?: string;
  folderId?: string;
  description?: string;
  expiryDate?: string | Date;
  tags?: string[];
  metadata?: Record<string, string>;
}

export interface CreateDocumentVersionDto {
  isMajor?: boolean;
  fileUrl: string;
  fileSize: number;
  checksumSha256?: string;
  changeSummary?: string;
}

export interface RollbackDocumentVersionDto {
  targetVersion: string;
  reason?: string;
}

export interface CreateDocumentCategoryDto {
  name: string;
  code: string;
  description?: string;
  icon?: string;
}

export interface CreateDocumentFolderDto {
  name: string;
  parentFolderId?: string;
  color?: string;
}

export interface CreateDocumentTagDto {
  name: string;
  color?: string;
}

export interface SubmitDocumentApprovalDto {
  approverId: string;
  approverRole?: string;
  comments?: string;
  dueDate?: string | Date;
}

export interface ReviewDocumentDto {
  action: 'APPROVED' | 'REJECTED';
  comments?: string;
}

export interface SignDocumentDto {
  signatureHash?: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface CreateRetentionPolicyDto {
  name: string;
  documentType: DocumentType;
  retentionYears: number;
  actionOnExpiry?: RetentionAction;
  legalHoldNotice?: string;
}

export interface ApplyLegalHoldDto {
  isLegalHold: boolean;
  reason: string;
}

export interface CreateExpiryRuleDto {
  documentType: DocumentType;
  ruleName: string;
  alertDays: number[];
  escalationEmail?: string;
}

export interface ShareDocumentDto {
  sharedWithEmail: string;
  accessLevel?: DocumentAccessLevel;
  expiresInDays?: number;
  password?: string;
}

export interface AddDocumentCommentDto {
  commentText: string;
}

export interface DocumentFilterQuery {
  page?: number;
  limit?: number;
  query?: string;
  documentType?: DocumentType;
  classification?: DocumentClassification;
  status?: DocumentApprovalStatus;
  categoryId?: string;
  folderId?: string;
  employeeId?: string;
  candidateId?: string;
  ownerId?: string;
  tags?: string[];
  isLegalHold?: boolean;
  isArchived?: boolean;
  startDate?: string;
  endDate?: string;
}

export interface DocumentWithDetails extends Document {
  category?: DocumentCategory | null;
  folder?: DocumentFolder | null;
  versions?: DocumentVersion[];
  tagMappings?: Array<{ tag: DocumentTag }>;
  metadataItems?: DocumentMetadata[];
  approvals?: DocumentApproval[];
  signatures?: DocumentSignature[];
  comments?: DocumentComment[];
  shares?: DocumentShare[];
  permissions?: DocumentPermission[];
}

export interface DocumentAnalyticsSummary {
  totalDocuments: number;
  totalStorageBytes: number;
  totalStorageMB: number;
  documentsUploadedToday: number;
  activeApprovalsCount: number;
  avgApprovalTimeHours: number;
  expiredDocumentsCount: number;
  retentionComplianceRate: number;
  totalSearchesCount: number;
  classificationBreakdown: Record<string, number>;
  documentTypeBreakdown: Record<string, number>;
}
