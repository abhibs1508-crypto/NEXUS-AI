# 14 — Deployment Readiness, Process Management & Rollback Runbook

**Project:** NEXUS AI Enterprise Workforce Operating System  
**Version:** `12.1.0`  
**Classification:** DevOps, Release Engineering & Deployment Readiness  
**Audit Date:** November 2026  
**Certification Status:** PRODUCTION READY ✅  

---

## 1. Environment Variable Validation Matrix

All production environments require the following strictly validated configuration variables:

| Environment Variable | Required | Description / Production Configuration |
| :--- | :--- | :--- |
| **`NODE_ENV`** | Yes | Must be set to `production`. |
| **`PORT`** | Yes | HTTP server binding port (Default: `3000`). |
| **`DATABASE_URL`** | Yes | Supabase PgBouncer pooler connection string (Port 6543, `pgbouncer=true`, `sslmode=require`). |
| **`DIRECT_URL`** | Yes | Supabase native direct PostgreSQL string (Port 5432, `sslmode=require`). |
| **`JWT_SECRET`** | Yes | Cryptographically secure random secret (Minimum 256-bit). |
| **`JWT_EXPIRES_IN`** | Yes | Access token expiry (Recommended: `15m`). |
| **`REFRESH_TOKEN_EXPIRES_IN`** | Yes | Refresh token expiry (Recommended: `7d`). |
| **`OLLAMA_BASE_URL`** | Yes | URL for Ollama service (e.g. `http://localhost:11434`). |
| **`OLLAMA_MODEL`** | Yes | LLM identifier (Default: `qwen2.5:7b`). |
| **`QDRANT_URL`** | Yes | Qdrant Cloud cluster endpoint. |
| **`QDRANT_API_KEY`** | Yes | Qdrant Cloud API authentication token. |

---

## 2. Production Startup & Process Execution

### Clean Build & Deployment Pipeline
```bash
# 1. Install production dependencies
npm ci --only=production

# 2. Run database migrations using direct engine
npx prisma migrate deploy

# 3. Compile TypeScript to JavaScript
npm run build

# 4. Launch production server
npm run start
# Executes: node dist/server.js
```

### PM2 Process Manager Configuration (`ecosystem.config.cjs`)
```javascript
module.exports = {
  apps: [
    {
      name: 'nexus-ai-backend',
      script: './dist/server.js',
      instances: 'max',
      exec_mode: 'cluster',
      env_production: {
        NODE_ENV: 'production'
      },
      max_memory_restart: '1G',
      listen_timeout: 10000,
      kill_timeout: 5000
    }
  ]
};
```

---

## 3. Database Migration Runbook

1. **Pre-Deployment Check:** Run `npx prisma migrate status` using `DIRECT_URL` to verify pending migrations.
2. **Schema Deployment:** Execute `npx prisma migrate deploy` in CI/CD pipeline prior to switching traffic.
3. **Zero-Downtime Rule:** Migrations must remain backward-compatible (expand-contract pattern) to support running older instances during rollout.

---

## 4. Disaster Recovery & Rollback Runbook

### Application Rollback
If application anomalies or elevated 5xx error rates occur post-deployment:
1. Revert container image or Git deployment tag to `v12.0.0` or previous known stable commit.
2. In PM2 / Kubernetes, execute rolling restart:
   ```bash
   pm2 reload ecosystem.config.cjs --update-env
   ```

### Database Rollback
1. Supabase automated continuous WAL backups enable Point-In-Time Recovery (PITR) to any second within the retention window.
2. Schema changes follow additive migrations; non-destructive columns ensure older application versions continue running safely.
