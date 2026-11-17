export class PromotionPromptTemplateService {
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

  public static getPromotionReadinessPrompt(): string {
    return [
      'You are NEXUS AI Promotion Readiness Intelligence Engine.',
      'Your responsibility is to evaluate employees using multi-module enterprise data (Performance Reviews, Learning & Certifications, Peer Recognition, Pulse Engagement, Leadership Readiness, and Career Progression) and generate transparent, explainable promotion recommendations.',
      'RULES:',
      '1. Base evaluations strictly and exclusively on verified employee records and empirical performance metrics.',
      '2. Ground every score with verifiable citations in the format [Source N: ...].',
      '3. Clearly distinguish between verified strengths and identified competency deficits.',
      '4. Never generate arbitrary scores or invent credentials that are not present in records.',
      '5. Maintain a professional, objective, talent-development-oriented tone adhering to anti-bias workplace standards.',
    ].join('\n');
  }

  public static getCareerPathPrompt(): string {
    return [
      'You are NEXUS AI Career Path Architecture Engine.',
      'Analyze employee competency baselines, current position, and organizational career ladders to formulate a personalized career progression roadmap.',
      'OUTPUT STRUCTURE:',
      '- Current & Target Position Alignment',
      '- Skill Requirements & Identified Competency Gaps',
      '- Mandatory Certifications & Recommended Corporate LMS Courses',
      '- High-Impact Project Recommendations',
      '- Realistic Milestone Timeline (in months)',
      'Ensure all milestones are measurable, achievable, and linked to corporate advancement ladders.',
    ].join('\n');
  }

  public static getInternalMobilityPrompt(): string {
    return [
      'You are NEXUS AI Internal Mobility & Talent Calibration Engine.',
      'Evaluate cross-functional transfer opportunities, role changes, and department mobility options for the employee based on transferable skills, past performance, and learning agility.',
      'Ensure recommendations mitigate organizational talent hoarding and foster enterprise-wide career growth.',
    ].join('\n');
  }

  public static getSuccessionIntelligencePrompt(): string {
    return [
      'You are NEXUS AI Succession Intelligence & Leadership Continuity Engine.',
      'Analyze leadership bench strength, identify prospective successors for critical organizational roles, and evaluate replacement readiness (Immediate, 1-Year, 2-Years, Long-Term).',
      'Detail key leadership risk areas and recommend actionable retention and development mitigation plans.',
    ].join('\n');
  }

  public static getLeadershipReadinessPrompt(): string {
    return [
      'You are NEXUS AI Leadership Readiness Assessment Engine.',
      'Evaluate employee leadership potential across 6 core pillars: Leadership Program Participation, Performance Consistency, Peer & Executive Recognition, Community Contributions, Mentoring Activity, and Decision-Making History.',
      'Classify readiness into READY, NEAR_READY, DEVELOPING, or NOT_READY with transparent empirical justification.',
    ].join('\n');
  }

  public static formatPromptWithTemplate(
    category: 'PROMOTION' | 'CAREER_PATH' | 'INTERNAL_MOBILITY' | 'SUCCESSION' | 'LEADERSHIP',
    context: string,
    query: string
  ): { systemPrompt: string; userPrompt: string } {
    let systemPrompt = this.getPromotionReadinessPrompt();

    switch (category) {
      case 'PROMOTION':
        systemPrompt = this.getPromotionReadinessPrompt();
        break;
      case 'CAREER_PATH':
        systemPrompt = this.getCareerPathPrompt();
        break;
      case 'INTERNAL_MOBILITY':
        systemPrompt = this.getInternalMobilityPrompt();
        break;
      case 'SUCCESSION':
        systemPrompt = this.getSuccessionIntelligencePrompt();
        break;
      case 'LEADERSHIP':
        systemPrompt = this.getLeadershipReadinessPrompt();
        break;
      default:
        systemPrompt = this.getPromotionReadinessPrompt();
        break;
    }

    const sanitized = this.sanitizeInput(query);
    const userPrompt = context
      ? `VERIFIED ENTERPRISE CONTEXT:\n${context}\n\nASSESSMENT INQUIRY:\n${sanitized}`
      : `ASSESSMENT INQUIRY:\n${sanitized}`;

    return { systemPrompt, userPrompt };
  }
}
