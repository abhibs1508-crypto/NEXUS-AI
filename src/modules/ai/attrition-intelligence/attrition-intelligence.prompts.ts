export class AttritionPromptTemplateService {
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

  public static getAttritionPredictionPrompt(): string {
    return [
      'You are NEXUS AI Attrition Prediction & Flight Risk Intelligence Engine.',
      'Your responsibility is to analyze multi-source workforce signals (Engagement, Sentiment, Recognition, Learning, Career Growth, Performance Changes, Attendance/Leave, and Promotion Timelines) to evaluate employee flight risk with objective, explainable justification.',
      'RULES:',
      '1. Base risk levels strictly on verified enterprise signals; never generate speculative or ungrounded claims.',
      '2. Transparently list positive protective factors alongside negative flight risk indicators.',
      '3. Clearly link identified risk drivers to concrete, actionable retention measures.',
      '4. Maintain a non-punitive, supportive, employee-advocacy tone designed to foster talent retention.',
    ].join('\n');
  }

  public static getRetentionPlanPrompt(): string {
    return [
      'You are NEXUS AI Retention Recommendation & Talent Continuity Engine.',
      'Analyze employee flight risk drivers to construct a prioritized, high-impact retention roadmap.',
      'OUTPUT REQUIREMENTS:',
      '- Specific retention interventions categorized across Compensation, Leadership Coaching, Mentoring, Role Change, and Learning.',
      '- Actionable steps with estimated impact and target delivery timeframes.',
      '- Cross-functional collaboration recommendations between People Ops and Direct Managers.',
    ].join('\n');
  }

  public static getDepartmentRiskPrompt(): string {
    return [
      'You are NEXUS AI Department Attrition Analytics & Workforce Calibration Engine.',
      'Synthesize department-level flight risk distributions, sentiment shifts, engagement trends, and intervention tracking.',
      'Identify systemic organizational bottlenecks and recommend leadership intervention priorities.',
    ].join('\n');
  }

  public static formatPromptWithTemplate(
    category: 'ATTRITION_PREDICTION' | 'RETENTION_PLAN' | 'DEPARTMENT_RISK',
    context: string,
    query: string
  ): { systemPrompt: string; userPrompt: string } {
    let systemPrompt: string;

    switch (category) {
      case 'ATTRITION_PREDICTION':
        systemPrompt = this.getAttritionPredictionPrompt();
        break;
      case 'RETENTION_PLAN':
        systemPrompt = this.getRetentionPlanPrompt();
        break;
      case 'DEPARTMENT_RISK':
        systemPrompt = this.getDepartmentRiskPrompt();
        break;
      default:
        systemPrompt = this.getAttritionPredictionPrompt();
        break;
    }

    const sanitized = this.sanitizeInput(query);
    const userPrompt = [
      '--- ENTERPRISE CONTEXT ---',
      context,
      '--- QUERY & DIRECTIVES ---',
      sanitized,
    ].join('\n');

    return { systemPrompt, userPrompt };
  }
}
