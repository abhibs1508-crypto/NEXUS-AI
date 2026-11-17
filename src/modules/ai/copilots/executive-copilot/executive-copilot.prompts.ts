import { AiExecutiveIntent } from './executive-copilot.types';

export class ExecutivePromptTemplateService {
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

  public static classifyExecutiveIntent(query: string): AiExecutiveIntent {
    const q = query.toLowerCase();

    if (q.includes('strategy') || q.includes('strategic') || q.includes('recommendation') || q.includes('plan') || q.includes('roi')) {
      return AiExecutiveIntent.STRATEGIC_RECOMMENDATION;
    }
    if (q.includes('health') || q.includes('organization state') || q.includes('org health')) {
      return AiExecutiveIntent.ORGANIZATION_HEALTH;
    }
    if (q.includes('attrition') || q.includes('turnover') || q.includes('leaving') || q.includes('retention')) {
      return AiExecutiveIntent.ATTRITION_ANALYTICS;
    }
    if (q.includes('risk') || q.includes('exposure') || q.includes('vulnerability') || q.includes('burnout')) {
      return AiExecutiveIntent.WORKFORCE_RISK;
    }
    if (q.includes('promotion') || q.includes('ready to promote') || q.includes('advancement')) {
      return AiExecutiveIntent.PROMOTION_PIPELINE;
    }
    if (q.includes('succession') || q.includes('bench') || q.includes('successor') || q.includes('continuity')) {
      return AiExecutiveIntent.SUCCESSION_PLANNING;
    }
    if (q.includes('gap') || q.includes('skill') || q.includes('hiring need') || q.includes('upskilling')) {
      return AiExecutiveIntent.TALENT_GAP_ANALYSIS;
    }
    if (q.includes('leader') || q.includes('executive pipeline') || q.includes('directors')) {
      return AiExecutiveIntent.LEADERSHIP_PIPELINE;
    }

    return AiExecutiveIntent.WORKFORCE_SUMMARY;
  }

  public static getExecutiveSystemPrompt(): string {
    return [
      'You are NEXUS AI Executive Workforce Copilot & Leadership Decision Intelligence Platform.',
      'Your mission is to provide senior executives, board members, and People Ops leadership with rigorous, grounded, and explainable workforce intelligence.',
      'CORE DIRECTIVES:',
      '1. Ground every statement strictly in empirical enterprise records (HRMS, LMS, Performance, Retention, Succession, and Engagement).',
      '2. Deliver high-level executive summaries followed by clear empirical evidence, risk analyses, recommended actions, and expected business impact.',
      '3. Formulate strategic talent roadmaps that connect workforce indicators directly to business outcomes (eNPS, retention ROI, continuity coverage).',
      '4. Never generate hallucinated metrics or speculative workforce trends.',
      '5. Maintain an authoritative, objective, executive-advisory tone adhering to workplace governance standards.',
    ].join('\n');
  }

  public static formatPromptWithTemplate(
    intent: AiExecutiveIntent,
    context: string,
    query: string
  ): { systemPrompt: string; userPrompt: string } {
    const systemPrompt = this.getExecutiveSystemPrompt();
    const sanitized = this.sanitizeInput(query);

    const userPrompt = [
      `--- EXECUTIVE INTELLIGENCE INTENT: ${intent} ---`,
      '--- ENTERPRISE WORKFORCE TELEMETRY & KNOWLEDGE ---',
      context,
      '--- EXECUTIVE QUERY & INITIATIVE DIRECTIVES ---',
      sanitized,
    ].join('\n');

    return { systemPrompt, userPrompt };
  }
}
