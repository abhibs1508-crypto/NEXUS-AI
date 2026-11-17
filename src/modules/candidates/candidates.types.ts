import { CandidateSource, CandidateStatus, CommunicationChannel, CommunicationType } from '@prisma/client';

export interface CreateCandidateInput {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  headline?: string;
  summary?: string;
  resumeUrl?: string;
  portfolioUrl?: string;
  linkedInUrl?: string;
  githubUrl?: string;
  currentCompany?: string;
  currentTitle?: string;
  experienceYears?: number;
  skills?: string[];
  source?: CandidateSource;
  referredById?: string;
  tags?: string[];
}

export interface UpdateCandidateInput {
  firstName?: string;
  lastName?: string;
  phone?: string;
  headline?: string;
  summary?: string;
  resumeUrl?: string;
  portfolioUrl?: string;
  linkedInUrl?: string;
  githubUrl?: string;
  currentCompany?: string;
  currentTitle?: string;
  experienceYears?: number;
  skills?: string[];
  status?: CandidateStatus;
  tags?: string[];
  matchScore?: number;
  isBlacklisted?: boolean;
}

export interface CandidateFilterQuery {
  page?: number;
  limit?: number;
  status?: CandidateStatus;
  source?: CandidateSource;
  isBlacklisted?: boolean;
  search?: string;
}

export interface SendCandidateMessageInput {
  channel: CommunicationChannel;
  type?: CommunicationType;
  subject?: string;
  body: string;
  templateId?: string;
}

export interface CreateCommunicationTemplateInput {
  name: string;
  code: string;
  channel: CommunicationChannel;
  type: CommunicationType;
  subject?: string;
  bodyTemplate: string;
  variables?: string[];
}
