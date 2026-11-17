import { z } from 'zod';
import { CandidateSource, CandidateStatus, CommunicationChannel, CommunicationType } from '@prisma/client';

export const createCandidateSchema = z.object({
  body: z.object({
    firstName: z.string().min(1).max(100),
    lastName: z.string().min(1).max(100),
    email: z.string().email().max(255),
    phone: z.string().max(50).optional(),
    headline: z.string().max(255).optional(),
    summary: z.string().optional(),
    resumeUrl: z.string().url().or(z.string().min(5)).optional(),
    portfolioUrl: z.string().url().optional(),
    linkedInUrl: z.string().url().optional(),
    githubUrl: z.string().url().optional(),
    currentCompany: z.string().max(150).optional(),
    currentTitle: z.string().max(150).optional(),
    experienceYears: z.number().nonnegative().optional(),
    skills: z.array(z.string()).optional(),
    source: z.nativeEnum(CandidateSource).default(CandidateSource.CAREER_PORTAL),
    referredById: z.string().uuid().optional(),
    tags: z.array(z.string()).optional(),
  }),
});

export const updateCandidateSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    firstName: z.string().min(1).max(100).optional(),
    lastName: z.string().min(1).max(100).optional(),
    phone: z.string().max(50).optional(),
    headline: z.string().max(255).optional(),
    summary: z.string().optional(),
    resumeUrl: z.string().url().or(z.string().min(5)).optional(),
    portfolioUrl: z.string().url().optional(),
    linkedInUrl: z.string().url().optional(),
    githubUrl: z.string().url().optional(),
    currentCompany: z.string().max(150).optional(),
    currentTitle: z.string().max(150).optional(),
    experienceYears: z.number().nonnegative().optional(),
    skills: z.array(z.string()).optional(),
    status: z.nativeEnum(CandidateStatus).optional(),
    tags: z.array(z.string()).optional(),
    matchScore: z.number().min(0).max(100).optional(),
    isBlacklisted: z.boolean().optional(),
  }),
});

export const getCandidateByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listCandidatesSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    status: z.nativeEnum(CandidateStatus).optional(),
    source: z.nativeEnum(CandidateSource).optional(),
    isBlacklisted: z.coerce.boolean().optional(),
    search: z.string().optional(),
  }),
});

export const sendCandidateMessageSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    channel: z.nativeEnum(CommunicationChannel),
    type: z.nativeEnum(CommunicationType).default(CommunicationType.GENERAL),
    subject: z.string().max(255).optional(),
    body: z.string().min(1),
    templateId: z.string().uuid().optional(),
  }),
});

export const createCommunicationTemplateSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(150),
    code: z.string().min(2).max(50),
    channel: z.nativeEnum(CommunicationChannel),
    type: z.nativeEnum(CommunicationType),
    subject: z.string().max(255).optional(),
    bodyTemplate: z.string().min(5),
    variables: z.array(z.string()).optional(),
  }),
});
