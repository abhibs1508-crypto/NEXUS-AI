export type RuleOperator =
  | 'EQUALS'
  | 'NOT_EQUALS'
  | 'GREATER_THAN'
  | 'GREATER_THAN_OR_EQUAL'
  | 'LESS_THAN'
  | 'LESS_THAN_OR_EQUAL'
  | 'IN'
  | 'NOT_IN'
  | 'CONTAINS'
  | 'STARTS_WITH'
  | 'ENDS_WITH'
  | 'EXISTS'
  | 'BETWEEN';

export type RuleActionType =
  | 'ROUTE_TO_STEP'
  | 'SET_APPROVER'
  | 'AUTO_APPROVE'
  | 'AUTO_REJECT'
  | 'ESCALATE'
  | 'REQUIRE_ADDITIONAL_APPROVAL'
  | 'SET_PRIORITY'
  | 'NOTIFY';

export interface RuleConditionPredicate {
  field: string;
  operator: RuleOperator;
  value: unknown;
  logicalOperator?: 'AND' | 'OR';
}

export interface RuleDefinition {
  id: string;
  name: string;
  description?: string;
  priority?: number;
  triggerEvent: string;
  conditions: RuleConditionPredicate[];
  logicalOperator?: 'AND' | 'OR';
  thenAction: {
    actionType: RuleActionType;
    payload?: Record<string, unknown>;
  };
  elseAction?: {
    actionType: RuleActionType;
    payload?: Record<string, unknown>;
  };
}

export interface RuleEvaluationContext {
  amount?: number;
  department?: string;
  designation?: string;
  location?: string;
  employmentType?: string;
  riskLevel?: string;
  documentClassification?: string;
  performanceRating?: number;
  customMetadata?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface RuleEvaluationResult {
  ruleId: string;
  ruleName: string;
  matched: boolean;
  executedBranch: 'THEN' | 'ELSE' | 'NONE';
  actionType?: RuleActionType;
  actionPayload?: Record<string, unknown>;
  evaluationDetails: Array<{
    field: string;
    operator: string;
    expected: unknown;
    actual: unknown;
    pass: boolean;
  }>;
}

export class WorkflowRuleEngine {
  /**
   * Evaluate a single condition against context data
   */
  public evaluatePredicate(
    predicate: RuleConditionPredicate,
    context: RuleEvaluationContext
  ): { pass: boolean; actual: unknown } {
    const actual = this.resolveFieldValue(predicate.field, context);
    const expected = predicate.value;
    const operator = predicate.operator;

    let pass = false;

    switch (operator) {
      case 'EQUALS':
        pass = String(actual).toLowerCase() === String(expected).toLowerCase();
        break;

      case 'NOT_EQUALS':
        pass = String(actual).toLowerCase() !== String(expected).toLowerCase();
        break;

      case 'GREATER_THAN':
        pass = Number(actual) > Number(expected);
        break;

      case 'GREATER_THAN_OR_EQUAL':
        pass = Number(actual) >= Number(expected);
        break;

      case 'LESS_THAN':
        pass = Number(actual) < Number(expected);
        break;

      case 'LESS_THAN_OR_EQUAL':
        pass = Number(actual) <= Number(expected);
        break;

      case 'CONTAINS':
        pass =
          actual !== null &&
          actual !== undefined &&
          String(actual).toLowerCase().includes(String(expected).toLowerCase());
        break;

      case 'STARTS_WITH':
        pass =
          actual !== null &&
          actual !== undefined &&
          String(actual).toLowerCase().startsWith(String(expected).toLowerCase());
        break;

      case 'ENDS_WITH':
        pass =
          actual !== null &&
          actual !== undefined &&
          String(actual).toLowerCase().endsWith(String(expected).toLowerCase());
        break;

      case 'IN': {
        const list = Array.isArray(expected)
          ? expected.map((v) => String(v).toLowerCase())
          : String(expected)
              .split(',')
              .map((v) => v.trim().toLowerCase());
        pass = list.includes(String(actual).toLowerCase());
        break;
      }

      case 'NOT_IN': {
        const list = Array.isArray(expected)
          ? expected.map((v) => String(v).toLowerCase())
          : String(expected)
              .split(',')
              .map((v) => v.trim().toLowerCase());
        pass = !list.includes(String(actual).toLowerCase());
        break;
      }

      case 'EXISTS':
        pass = actual !== undefined && actual !== null && actual !== '';
        break;

      case 'BETWEEN': {
        if (Array.isArray(expected) && expected.length === 2) {
          const num = Number(actual);
          pass = num >= Number(expected[0]) && num <= Number(expected[1]);
        } else {
          pass = false;
        }
        break;
      }

      default:
        pass = false;
    }

    return { pass, actual };
  }

  /**
   * Evaluate a full Rule Definition containing IF conditions, THEN branch, and optional ELSE branch
   */
  public evaluateRule(
    rule: RuleDefinition,
    context: RuleEvaluationContext
  ): RuleEvaluationResult {
    const logicalOp = rule.logicalOperator || 'AND';
    const conditionResults: Array<{
      field: string;
      operator: string;
      expected: unknown;
      actual: unknown;
      pass: boolean;
    }> = [];

    for (const pred of rule.conditions) {
      const { pass, actual } = this.evaluatePredicate(pred, context);
      conditionResults.push({
        field: pred.field,
        operator: pred.operator,
        expected: pred.value,
        actual,
        pass,
      });
    }

    let overallMatch: boolean;
    if (logicalOp === 'OR') {
      overallMatch = conditionResults.some((r) => r.pass);
    } else {
      overallMatch = conditionResults.length > 0 && conditionResults.every((r) => r.pass);
    }

    if (overallMatch) {
      return {
        ruleId: rule.id,
        ruleName: rule.name,
        matched: true,
        executedBranch: 'THEN',
        actionType: rule.thenAction.actionType,
        actionPayload: rule.thenAction.payload,
        evaluationDetails: conditionResults,
      };
    }

    if (rule.elseAction) {
      return {
        ruleId: rule.id,
        ruleName: rule.name,
        matched: false,
        executedBranch: 'ELSE',
        actionType: rule.elseAction.actionType,
        actionPayload: rule.elseAction.payload,
        evaluationDetails: conditionResults,
      };
    }

    return {
      ruleId: rule.id,
      ruleName: rule.name,
      matched: false,
      executedBranch: 'NONE',
      evaluationDetails: conditionResults,
    };
  }

  /**
   * Evaluate an ordered list of rules (sorted by priority descending) and return the first matching or all matching results
   */
  public evaluateRules(
    rules: RuleDefinition[],
    context: RuleEvaluationContext,
    stopOnFirstMatch: boolean = false
  ): RuleEvaluationResult[] {
    const sorted = [...rules].sort((a, b) => (b.priority ?? 1) - (a.priority ?? 1));
    const results: RuleEvaluationResult[] = [];

    for (const rule of sorted) {
      const res = this.evaluateRule(rule, context);
      results.push(res);
      if (stopOnFirstMatch && res.matched) {
        break;
      }
    }

    return results;
  }

  /**
   * Resolve field from standard fields or custom metadata or nested paths
   */
  private resolveFieldValue(field: string, context: RuleEvaluationContext): unknown {
    if (context[field] !== undefined) {
      return context[field];
    }

    // Case-insensitive check
    const normalized = field.toLowerCase();
    if (normalized === 'amount') return context.amount;
    if (normalized === 'department') return context.department;
    if (normalized === 'designation') return context.designation;
    if (normalized === 'location') return context.location;
    if (normalized === 'employmenttype') return context.employmentType;
    if (normalized === 'risklevel') return context.riskLevel;
    if (normalized === 'documentclassification') return context.documentClassification;
    if (normalized === 'performancerating') return context.performanceRating;

    // Check customMetadata
    if (context.customMetadata && context.customMetadata[field] !== undefined) {
      return context.customMetadata[field];
    }

    // Support dot-notation access (e.g. "payload.invoice.amount")
    if (field.includes('.')) {
      const parts = field.split('.');
      let curr: any = context;
      for (const p of parts) {
        if (curr === null || curr === undefined) return undefined;
        curr = curr[p];
      }
      return curr;
    }

    return undefined;
  }
}

export const workflowRuleEngine = new WorkflowRuleEngine();
