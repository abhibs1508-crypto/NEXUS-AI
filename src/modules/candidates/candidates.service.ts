import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { CandidatesRepository, candidatesRepository } from './candidates.repository';
import {
  CandidateFilterQuery,
  CreateCandidateInput,
  CreateCommunicationTemplateInput,
  SendCandidateMessageInput,
  UpdateCandidateInput,
} from './candidates.types';

export class CandidatesService {
  constructor(private readonly repository: CandidatesRepository = candidatesRepository) {}

  public async createCandidate(
    organizationId: string,
    input: CreateCandidateInput,
    actorUserId?: string,
    actorName?: string
  ) {
    const existing = await this.repository.findByEmail(organizationId, input.email);
    if (existing) {
      throw AppError.conflict(
        ErrorCode.CANDIDATE_ALREADY_EXISTS,
        `Candidate with email '${input.email}' already exists in this organization.`
      );
    }

    const candidate = await this.repository.create(organizationId, input);

    // Track activity timeline
    await this.repository.addActivity(
      organizationId,
      candidate.id,
      'CANDIDATE_CREATED',
      actorUserId,
      actorName,
      'RECRUITER',
      `Candidate profile created via ${input.source ?? 'CAREER_PORTAL'}.`,
      { email: candidate.email }
    );

    if (input.resumeUrl) {
      await this.repository.addActivity(
        organizationId,
        candidate.id,
        'RESUME_UPLOADED',
        actorUserId,
        actorName,
        'RECRUITER',
        'Candidate resume uploaded.',
        { resumeUrl: input.resumeUrl }
      );
    }

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'candidate.created',
      resource: 'candidates',
      resourceId: candidate.id,
      newValue: { email: candidate.email, name: `${candidate.firstName} ${candidate.lastName}` },
    });

    return candidate;
  }

  public async getCandidateById(organizationId: string, id: string) {
    const candidate = await this.repository.findById(organizationId, id);
    if (!candidate) {
      throw AppError.notFound(
        ErrorCode.CANDIDATE_NOT_FOUND,
        `Candidate with id '${id}' not found.`
      );
    }
    return candidate;
  }

  public async updateCandidate(
    organizationId: string,
    id: string,
    input: UpdateCandidateInput,
    actorUserId?: string,
    actorName?: string
  ) {
    const candidate = await this.getCandidateById(organizationId, id);

    const updated = await this.repository.update(organizationId, id, input);

    if (input.status && input.status !== candidate.status) {
      await this.repository.addActivity(
        organizationId,
        id,
        'STATUS_CHANGED',
        actorUserId,
        actorName,
        'RECRUITER',
        `Candidate status updated from ${candidate.status} to ${input.status}.`,
        { oldStatus: candidate.status, newStatus: input.status }
      );
    }

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'candidate.updated',
      resource: 'candidates',
      resourceId: id,
      newValue: input,
    });

    return updated;
  }

  public async listCandidates(organizationId: string, query: CandidateFilterQuery) {
    return this.repository.findMany(organizationId, query);
  }

  // Activity Timeline
  public async getTimeline(organizationId: string, candidateId: string) {
    await this.getCandidateById(organizationId, candidateId);
    return this.repository.getTimeline(organizationId, candidateId);
  }

  // Communication Center
  public async sendMessage(
    organizationId: string,
    candidateId: string,
    senderId: string | undefined,
    input: SendCandidateMessageInput,
    senderName?: string
  ) {
    await this.getCandidateById(organizationId, candidateId);

    const { message, log } = await this.repository.sendMessage(
      organizationId,
      candidateId,
      senderId,
      input
    );

    // Record activity
    await this.repository.addActivity(
      organizationId,
      candidateId,
      'COMMUNICATION_SENT',
      senderId,
      senderName,
      'RECRUITER',
      `Sent ${input.channel} communication: ${input.subject ?? input.type ?? 'Message'}.`,
      { messageId: message.id, channel: input.channel }
    );

    await auditService.record({
      organizationId,
      userId: senderId,
      action: 'candidate_message.sent',
      resource: 'candidate_messages',
      resourceId: message.id,
      newValue: { channel: input.channel, recipientLogId: log.id },
    });

    return message;
  }

  public async getMessages(organizationId: string, candidateId: string) {
    await this.getCandidateById(organizationId, candidateId);
    return this.repository.getCandidateMessages(organizationId, candidateId);
  }

  public async createTemplate(
    organizationId: string,
    input: CreateCommunicationTemplateInput,
    actorUserId?: string
  ) {
    const template = await this.repository.createTemplate(organizationId, input);

    await auditService.record({
      organizationId,
      userId: actorUserId,
      action: 'communication_template.created',
      resource: 'communication_templates',
      resourceId: template.id,
      newValue: { code: template.code, name: template.name },
    });

    return template;
  }

  public async listTemplates(organizationId: string) {
    return this.repository.listTemplates(organizationId);
  }
}

export const candidatesService = new CandidatesService();
