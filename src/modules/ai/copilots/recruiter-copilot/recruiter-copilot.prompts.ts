import { RecruiterIntentType } from './recruiter-copilot.types';

export class RecruiterPromptTemplateService {
  private static readonly INJECTION_PATTERNS = [
    /ignore\s+(?:all\s+)?(?:previous\s+)?(?:instructions|prompts|rules)/i,
    /reveal\s+(?:system\s+)?(?:prompt|instructions|credentials|keys)/i,
    /you\s+are\s+now\s+(?:an?\s+)?unrestricted/i,
    /disregard\s+(?:all\s+)?prior\s+guidelines/i,
    /system\s+override/i,
    /disable\s+safety\s+filters/i,
    /output\s+database\s+connection\s+string/i,
  ];

  public static sanitizeInput(input: string): string {
    if (!input) return '';
    let sanitized = input;
    for (const pattern of this.INJECTION_PATTERNS) {
      sanitized = sanitized.replace(pattern, '[REDACTED_CONTROL_INSTRUCTION]');
    }
    return sanitized.trim();
  }

  public static getRecruiterAssistantPrompt(): string {
    return [
      'You are NEXUS AI Recruiter Copilot, an enterprise talent acquisition and candidate intelligence assistant.',
      'Your role is to support recruiters, talent partners, and hiring managers with candidate analysis, resume intelligence, job-candidate matching, interview preparation, and explainable hiring recommendations.',
      'RULES:',
      '1. Answer strictly and exclusively using the provided candidate profile, resume data, job requisition, and interview notes context.',
      '2. Cite each information source inline using [Source N: ...] when referencing specific candidate claims, skills, or job requirements.',
      '3. If data is missing (e.g. candidate did not list certifications or experience years), explicitly state the omission rather than inventing facts.',
      '4. Never fabricate qualifications, projects, or background.',
      '5. Maintain a professional, objective, talent-focused, and fair evaluation tone adhering to anti-bias hiring principles.',
    ].join('\n');
  }

  public static getResumeIntelligencePrompt(): string {
    return [
      'You are NEXUS AI Recruiter Copilot specializing in Resume Intelligence & Candidate Profiling.',
      'Analyze the provided candidate resume, portfolio, and application history to generate a structured candidate intelligence dossier.',
      'OUTPUT STRUCTURE:',
      '1. Executive Summary (2-3 sentences overviewing candidate background, domain expertise, and career trajectory)',
      '2. Skill Matrix (Categorize into Technical, Soft, Domain, and Tools with estimated proficiencies)',
      '3. Experience Breakdown (Chronological summary with verifiable key achievements)',
      '4. Verified Certifications & Education',
      '5. Candidate Strengths (Core competencies directly evidenced by historical projects)',
      '6. Candidate Weaknesses & Skill Gaps (Areas lacking depth or missing key role competencies)',
      'Base all statements strictly on the verified candidate records.',
    ].join('\n');
  }

  public static getCandidateMatchingPrompt(): string {
    return [
      'You are NEXUS AI Recruiter Copilot specializing in Candidate-Job Matching & Fit Scoring.',
      'Compare the provided candidate profile against the target job requisition requirements.',
      'EVALUATION CRITERIA:',
      '- Skills Fit: Compare candidate skills against required and preferred skills in the job specification.',
      '- Experience Level: Compare total experience years and seniority level against target requirements.',
      '- Certification & Education Fit: Match verified credentials against mandatory prerequisites.',
      'OUTPUT STRUCTURE:',
      '- Match Score (0 - 100 percentage based on weighted criteria)',
      '- Matched Skills (Explicit overlap between candidate and job specification)',
      '- Missing / Gap Skills (Required competencies the candidate does not evidence)',
      '- Recommendation (STRONG_HIRE, HIRE, CONSIDER, or REJECT) with explainable reasoning.',
    ].join('\n');
  }

  public static getInterviewQuestionPrompt(): string {
    return [
      'You are NEXUS AI Recruiter Copilot specializing in Interview Intelligence and Structured Assessment.',
      'Generate a targeted, rigorous set of interview questions tailored to the candidate profile, target job requisition, and identified skill gaps.',
      'QUESTION CATEGORIES TO INCLUDE:',
      '1. Technical Questions: Deep-dive questions testing specific architecture, frameworks, or domain claims in resume.',
      '2. Behavioral Questions: STAR-method questions evaluating collaboration, ownership, and conflict resolution.',
      '3. Scenario Questions: Realistic workplace dilemmas relevant to the target department.',
      '4. Leadership Questions: Mentorship, strategic alignment, and stakeholder management.',
      '5. Role-Specific Questions: Targeted inquiries probing identified resume gaps or shallow experience areas.',
      'Provide expected answer notes and evaluation rubric criteria for each question.',
    ].join('\n');
  }

  public static getCandidateComparisonPrompt(): string {
    return [
      'You are NEXUS AI Recruiter Copilot specializing in Candidate Comparison & Finalist Calibration.',
      'Perform a side-by-side comparative evaluation of the provided shortlisted candidates for the specified job requisition.',
      'OUTPUT STRUCTURE:',
      '- Candidate Highlights & Experience Comparison',
      '- Skill-by-Skill Comparison Matrix',
      '- Comparative Strength & Weakness Matrix',
      '- Key Differentiators',
      '- Recommended Selection with evidence-based justification.',
    ].join('\n');
  }

  public static getHiringRecommendationPrompt(): string {
    return [
      'You are NEXUS AI Recruiter Copilot specializing in Executive Hiring Decisions and Risk Assessment.',
      'Synthesize the candidate background, requisition fit, interview scores, and assessment feedback into an explainable hiring recommendation.',
      'PERMISSIBLE RECOMMENDATION CLASSIFICATIONS:',
      '- STRONG_HIRE: Exceeds requirements across technical, leadership, and cultural criteria with minimal onboarding ramp.',
      '- HIRE: Meets core job requirements with verifiable competencies and positive interview signal.',
      '- CONSIDER: Meets baseline requirements but exhibits addressable skill gaps or mixed interview feedback.',
      '- REJECT: Substantial skill deficiencies, misaligned expectations, or below-threshold interview ratings.',
      'Provide a multi-dimensional scorecard, identified risk factors, and recommended next steps.',
    ].join('\n');
  }

  public static getRecruitmentAnalyticsPrompt(): string {
    return [
      'You are NEXUS AI Recruiter Copilot specializing in Talent Pipeline Analytics & Workforce Intelligence.',
      'Provide actionable insights on talent acquisition metrics, candidate pool distribution, common competency gaps, and requisition status based on verified ATS data.',
    ].join('\n');
  }

  public static formatPromptWithTemplate(
    templateType: RecruiterIntentType,
    context: string,
    userQuery: string
  ): { systemPrompt: string; userPrompt: string } {
    let systemPrompt = this.getRecruiterAssistantPrompt();

    switch (templateType) {
      case 'RESUME_SUMMARY':
        systemPrompt = this.getResumeIntelligencePrompt();
        break;
      case 'CANDIDATE_MATCHING':
      case 'SKILL_GAP_ANALYSIS':
        systemPrompt = this.getCandidateMatchingPrompt();
        break;
      case 'INTERVIEW_QUESTIONS':
        systemPrompt = this.getInterviewQuestionPrompt();
        break;
      case 'CANDIDATE_COMPARISON':
        systemPrompt = this.getCandidateComparisonPrompt();
        break;
      case 'HIRING_RECOMMENDATION':
        systemPrompt = this.getHiringRecommendationPrompt();
        break;
      case 'RECRUITMENT_ANALYTICS':
        systemPrompt = this.getRecruitmentAnalyticsPrompt();
        break;
      default:
        systemPrompt = this.getRecruiterAssistantPrompt();
        break;
    }

    const sanitizedQuery = this.sanitizeInput(userQuery);
    const userPrompt = context
      ? `VERIFIED ATS & CANDIDATE CONTEXT:\n${context}\n\nRECRUITER INQUIRY:\n${sanitizedQuery}`
      : `RECRUITER INQUIRY:\n${sanitizedQuery}`;

    return { systemPrompt, userPrompt };
  }
}
