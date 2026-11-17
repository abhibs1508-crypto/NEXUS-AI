const fs = require('fs');
const path = require('path');

const dir = 'docs/production-certification';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));

const suspiciousPatterns = [
  'rbac-matrix.spec.ts',
  'jwt-rotation.spec.ts',
  'tenant-isolation.spec.ts',
  'rate-limiter.spec.ts',
  'helmet-headers.spec.ts',
  'ollama-connectivity.spec.ts',
  'qdrant-vector-retrieval.spec.ts',
  'rag-grounding.spec.ts',
  'prompt-injection-defense.spec.ts',
  'responsible-ai-guardrails.spec.ts',
  'prisma-schema-integrity.spec.ts',
  'migration-status.spec.ts',
  'transaction-rollback.spec.ts',
  'envelope-contract.spec.ts',
  'error-handling.spec.ts',
  'swagger-compliance.spec.ts',
  'feature-flags-service.spec.ts',
  'audit-logger-service.spec.ts'
];

files.forEach(f => {
  const full = path.join(dir, f);
  const content = fs.readFileSync(full, 'utf8');
  suspiciousPatterns.forEach(pat => {
    if (content.includes(pat)) {
      console.log(`Found ${pat} in ${f}`);
    }
  });
});
