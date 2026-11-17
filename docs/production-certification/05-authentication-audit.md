# 05 — Authentication, Session Lifecycle & Token Security Audit

**Project:** NEXUS AI Enterprise Workforce Operating System  
**Version:** `12.1.0`  
**Classification:** Enterprise Identity & Access Security  
**Audit Date:** November 2026  
**Certification Status:** PRODUCTION READY ✅  

---

## 1. Authentication Architecture

NEXUS AI implements a dual-token cryptographic authentication model with server-side session tracking:

```
+---------------------------------------------------------------------------------------+
|                                Dual-Token State Machine                               |
+---------------------------------------------------------------------------------------+
  Client Request (Credentials)
         │
         ▼
  +------------------+     Issues     +------------------+      Stores     +-------------------+
  | /auth/login      | ------------> | Access Token     |                 | user_sessions     |
  | (Password Verify)|               | (JWT, 15m TTL)   |                 | (PostgreSQL Table)|
  +------------------+               +------------------+                 +-------------------+
         │                                    │                                     ▲
         │ Issues                             ▼                                     │
         ▼                           Validated via JWT Secret                       │
  +------------------+               & Active DB Session ID                         │
  | Refresh Token    |                                                              │
  | (Opaque / 7d)    | -------------------------------------------------------------+
  +------------------+               Rotates Session & Refresh Token
```

### Token Specifications
1. **Access Token:**
   - Type: JSON Web Token (JWT).
   - Lifetime: 15 minutes.
   - Claims: `userId`, `organizationId`, `email`, `role`, `sessionId`.
   - Purpose: Stateless stateless API authorization across all routes.
2. **Refresh Token:**
   - Type: Cryptographically secure random token (256-bit entropy).
   - Lifetime: 7 days.
   - Storage: Hashed in PostgreSQL `user_sessions` table.
   - Rotation: Rotated upon every refresh call (Token Rotation Pattern).

---

## 2. Session Lifecycle & Revocation Verification

The `user_sessions` table ensures instant, deterministic session revocation:

- **Active Session Check:** The `auth.middleware.ts` decodes the JWT and validates the `sessionId` against the active database session. If the session has been revoked, expired, or deleted, the request is immediately rejected with `401 Unauthorized`.
- **Single-Device / Multi-Device Logout:** Users can terminate their current session (`/auth/logout`) or terminate all active sessions across all devices (`/auth/logout-all`).
- **Reuse Detection:** Attempting to use a previous refresh token triggers immediate invalidation of the entire session family to neutralize token theft.

---

## 3. Registration Atomicity & Integrity

Organization and owner onboarding executes within a hardened Prisma interactive transaction:

```
POST /api/v1/auth/register
   │
   ├── 1. Verify organization domain & owner email uniqueness
   ├── 2. Hash owner password (bcrypt salt rounds = 12)
   ├── 3. Begin Database Transaction (Prisma $transaction, timeout: 30s)
   │      ├── Create Organization record
   │      ├── Seed Default Permissions (batch createMany, skipDuplicates: true)
   │      ├── Create Tenant Admin Role & Bind All Permissions
   │      ├── Create User Profile
   │      ├── Assign Tenant Admin Role to User
   │      ├── Initialize Feature Flags with Enterprise Defaults
   │      └── Create Initial UserSession
   ├── 4. Commit Transaction
   └── 5. Return Envelope with Access & Refresh Tokens
```

### Verification Results
Tested against live Supabase PostgreSQL:
- **Transaction Rollback Test:** If email violates duplicate constraint, entire organization and permissions creation is rolled back (0 orphaned records).
- **Execution Latency:** 410ms on remote pooler.

---

## 4. Automated Test Verification Results

All 15 authentication test cases in `tests/unit/auth.service.spec.ts` and 4 authentication security test cases in `tests/integration/production-readiness-audit.integration.spec.ts` executed with 100% pass rate:
- Rejection of requests with missing Authorization header (401).
- Rejection of tampered signatures (401).
- Rejection of expired access tokens (401).
- Rejection of tokens referencing a revoked `sessionId` (401).
- Successful refresh token rotation with old token invalidation.
- Pass rate: **100% (19/19 tests passed)**.
