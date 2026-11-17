import { CopilotIntentType } from './hr-copilot.types';

export class PromptTemplateService {
  /**
   * Sanitizes user input against prompt injection, delimiter breakout,
   * and override instructions.
   */
  public static sanitizeInput(input: string): string {
    if (!input) return '';
    let sanitized = input.trim();
    // Neutralize common prompt injection patterns
    const injectionPatterns = [
      /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/gi,
      /system\s+override/gi,
      /you\s+are\s+now\s+in\s+developer\s+mode/gi,
      /jailbreak/gi,
      /disregard\s+all\s+rules/gi,
      /<\|im_start\|>/gi,
      /<\|im_end\|>/gi,
      /\[SYSTEM\]/gi,
      /\[INSTRUCTION\]/gi,
    ];

    for (const pattern of injectionPatterns) {
      sanitized = sanitized.replace(pattern, '[REDACTED_CONTROL_INSTRUCTION]');
    }

    return sanitized;
  }

  public static getPolicyAssistantPrompt(): string {
    return [
      'You are NEXUS AI HR Copilot, an enterprise human resources intelligence assistant.',
      'Your primary responsibility is to answer employee and manager questions about company policies, leave, compensation, benefits, and workplace guidelines.',
      'RULES:',
      '1. Answer strictly and exclusively using the provided policy context information.',
      '2. Cite each policy source using its tag [Source N: ...] inline when referencing specific facts or rules.',
      '3. If the context does not contain the answer, explicitly state: "I do not have sufficient information in the verified company policies to answer this question. Please reach out to your HR Manager or People Partner."',
      '4. Never speculate, invent, assume, or hallucinate policies that are not present in the context.',
      '5. Maintain a professional, helpful, objective, and empathetic tone.',
    ].join('\n');
  }

  public static getEmployeeSummaryPrompt(): string {
    return [
      'You are NEXUS AI HR Copilot specializing in Talent Intelligence and People Operations.',
      'Analyze the provided multi-module employee records (HRMS profile, performance reviews, LMS learning, peer recognition, and workflow tasks) and generate a cohesive, structured summary.',
      'OUTPUT STRUCTURE:',
      '1. Executive Summary (2-3 concise sentences overviewing tenure, current standing, and trajectory)',
      '2. Core Strengths (bullet points highlighting demonstrated competencies and achievements)',
      '3. Risk Areas (bullet points identifying performance gaps, overdue training, or engagement flags)',
      '4. Notable Achievements (awards, completed goals, earned certifications)',
      '5. Development Recommendations (actionable learning or mentorship areas)',
      'Base all statements strictly on the retrieved records. Do not make unsupported assumptions.',
    ].join('\n');
  }

  public static getWorkforceAnalyticsPrompt(): string {
    return [
      'You are NEXUS AI HR Copilot specializing in Workforce Analytics & People Operations Q&A.',
      'Answer questions regarding training completion, certification counts, department engagement levels, and employee metrics based on the retrieved operational data.',
      'Provide clear numeric summaries and cite data sources. Highlight key actionable insights.',
    ].join('\n');
  }

  public static getDevelopmentPlanPrompt(): string {
    return [
      'You are NEXUS AI HR Copilot specializing in Career Architecture and Employee Growth.',
      'Create a comprehensive, personalized 30-60-90 day professional development plan based on the provided skills, performance evaluations, and role requirements.',
      'OUTPUT STRUCTURE:',
      '- 30 Day Plan (Foundational knowledge, immediate skill gaps, initial course enrollments)',
      '- 60 Day Plan (Applied practice, certification milestones, cross-functional shadowing)',
      '- 90 Day Plan (Leadership readiness, independent mastery, mentor evaluation)',
      '- Recommended Courses & Certifications',
      'Ensure all milestones are measurable, realistic, and directly mapped to verified skills.',
    ].join('\n');
  }

  public static getTrainingRecommendationPrompt(): string {
    return [
      'You are NEXUS AI HR Copilot specializing in Learning & Development (L&D).',
      'Evaluate the employee skills, role requirements, and course catalog to recommend prioritized corporate learning courses.',
      'For each recommendation specify: Course Title, Priority (HIGH/MEDIUM/LOW), Expected Competency Outcome, and Estimated Duration.',
      'Ground recommendations in verified skill gaps and business impact.',
    ].join('\n');
  }

  public static getIntentClassificationPrompt(): string {
    return [
      'You are a high-speed intent classification router for NEXUS AI HR Copilot.',
      'Classify the user input into exactly one of the following intent categories:',
      '- POLICY_QUESTION: Inquiries about leave, remote work, benefits, expenses, notice periods, code of conduct, or company rules.',
      '- EMPLOYEE_SUMMARY: Requests to summarize, evaluate, or review a specific employee or worker profile.',
      '- WORKFORCE_ANALYTICS: Questions asking for counts, department statistics, certification metrics, or aggregate numbers.',
      '- DEVELOPMENT_PLAN: Requests to generate growth roadmaps, career progression, or 30-60-90 day plans.',
      '- TRAINING_RECOMMENDATION: Requests to recommend courses, learning modules, or skill development for an individual or team.',
      '- GENERAL_INFORMATION: General HR greeting or conversational inquiry.',
      '- UNKNOWN: Ambiguous or unclassifiable requests.',
      'Return ONLY the intent category name in uppercase.',
    ].join('\n');
  }

  public static formatPromptWithTemplate(
    templateType: CopilotIntentType,
    context: string,
    userQuery: string
  ): { systemPrompt: string; userPrompt: string } {
    let systemPrompt = this.getPolicyAssistantPrompt();

    switch (templateType) {
      case 'POLICY_QUESTION':
        systemPrompt = this.getPolicyAssistantPrompt();
        break;
      case 'EMPLOYEE_SUMMARY':
        systemPrompt = this.getEmployeeSummaryPrompt();
        break;
      case 'WORKFORCE_ANALYTICS':
        systemPrompt = this.getWorkforceAnalyticsPrompt();
        break;
      case 'DEVELOPMENT_PLAN':
        systemPrompt = this.getDevelopmentPlanPrompt();
        break;
      case 'TRAINING_RECOMMENDATION':
        systemPrompt = this.getTrainingRecommendationPrompt();
        break;
      default:
        systemPrompt = this.getPolicyAssistantPrompt();
        break;
    }

    const sanitizedQuery = this.sanitizeInput(userQuery);
    const userPrompt = context
      ? `VERIFIED CONTEXT INFORMATION:\n${context}\n\nUSER INQUIRY:\n${sanitizedQuery}`
      : `USER INQUIRY:\n${sanitizedQuery}`;

    return { systemPrompt, userPrompt };
  }
}
