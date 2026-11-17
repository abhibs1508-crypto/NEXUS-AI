const SENSITIVE_FIELD_PATTERNS = [
  /password/i,
  /passphrase/i,
  /secret/i,
  /accesstoken/i,
  /access_token/i,
  /refreshtoken/i,
  /refresh_token/i,
  /resettoken/i,
  /reset_token/i,
  /invitetoken/i,
  /invite_token/i,
  /authorization/i,
  /^token$/i,
  /^tokens$/i,
  /jwt/i,
];

const JWT_REGEX = /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g;

export const isSensitiveKey = (key: string): boolean => {
  return SENSITIVE_FIELD_PATTERNS.some((pattern) => pattern.test(key));
};

export const sanitizeLogData = (input: unknown, depth = 0): unknown => {
  if (depth > 8) {
    return '[MAX_DEPTH]';
  }

  if (input === null || input === undefined) {
    return input;
  }

  if (typeof input === 'string') {
    return input.replace(JWT_REGEX, '[REDACTED_JWT]');
  }

  if (typeof input !== 'object') {
    return input;
  }

  if (input instanceof Date) {
    return input.toISOString();
  }

  if (Array.isArray(input)) {
    return input.map((item) => sanitizeLogData(item, depth + 1));
  }

  const record = input as Record<string, unknown>;
  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(record)) {
    if (isSensitiveKey(key)) {
      sanitized[key] = '[REDACTED]';
    } else {
      sanitized[key] = sanitizeLogData(value, depth + 1);
    }
  }

  return sanitized;
};
