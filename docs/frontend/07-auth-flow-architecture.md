# NEXUS AI — Authentication & Identity Experience Architecture
**Document Reference:** `docs/frontend/07-auth-flow-architecture.md`  
**Version:** 12.1.0  
**Status:** Approved & Implemented  
**Classification:** Enterprise Security Architecture  

---

## 1. Executive Summary

The NEXUS AI Authentication and Identity Experience Platform delivers zero-trust identity assurance, multi-tenant credential isolation, seamless session recovery, and role-based access control (RBAC) UX. 

The architecture strictly interfaces with the production-ready NEXUS AI backend REST gateway (`/api/v1/auth/*`), executing standard JSON Web Token (JWT) verification, dual-token rotation with refresh mutexing, and cryptographic tenant context provisioning.

```
       +-------------------------------------------------------------+
       |               NEXUS AI Enterprise Client UX                 |
       +-------------------------------------------------------------+
                                      |
                 [POST /api/v1/auth/login or /register]
                                      v
       +-------------------------------------------------------------+
       |                  Backend Auth Gateway                       |
       |  - Bcrypt / Argon2 Password Hash Validation                 |
       |  - Multi-Tenant Organization Resolver                       |
       |  - JWT Signer (Short-lived Access + Long-lived Refresh)     |
       +-------------------------------------------------------------+
                                      |
         Returns: { user: AuthenticatedUserSummary, tokens: TokenPair }
                                      v
       +-------------------------------------------------------------+
       |                     useAuthStore                            |
       |  - Access Token (in-memory + Axios Interceptor)             |
       |  - Refresh Token (secure storage + rotation mutex)          |
       |  - Authenticated User Profile & RBAC Permissions            |
       |  - Organization Context Synced to useTenantStore            |
       +-------------------------------------------------------------+
```

---

## 2. Authentication API Endpoints & Contract Specifications

All requests route through `/api/v1/auth` and use the standardized envelope format:

| Method | Endpoint | Description | Payload | Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Authenticate user credentials & issue token pair | `{ email, password }` | `{ user, tokens }` |
| `POST` | `/auth/register` | Multi-step organization bootstrap & root admin setup | `{ organizationName, organizationSlug, industry, size, firstName, lastName, email, password }` | `{ user, tokens }` |
| `POST` | `/auth/refresh-token` | Exchange valid refresh token for rotated token pair | `{ refreshToken }` | `{ tokens: TokenPair }` |
| `POST` | `/auth/logout` | Revoke current refresh token family or all active sessions | `{ refreshToken?, revokeAll? }` | `{ message: string }` |
| `POST` | `/auth/forgot-password` | Trigger secure email reset workflow & verification token | `{ email }` | `{ resetTokenGenerated: boolean, expiresInMinutes: number }` |
| `POST` | `/auth/reset-password` | Set new password with verified reset token | `{ token, newPassword }` | `{ success: boolean }` |
| `POST` | `/auth/accept-invite` | Activate invited teammate credentials | `{ inviteToken, firstName?, lastName?, password }` | `{ user, tokens }` |
| `GET` | `/auth/me` | Fetch live user profile and RBAC permissions | *None (Bearer Token)* | `{ user: AuthenticatedUserSummary }` |

---

## 3. JWT Lifecycle & Mutex Refresh Token Queue

### 3.1 Token Specifications
1. **Access Token:**
   - Lifespan: 15 minutes.
   - Purpose: Authorize stateless API calls. Contains user `sub`, `orgId`, `roles`, and `permissions`.
   - Transmission: Injected via `Authorization: Bearer <accessToken>` header on every request.
2. **Refresh Token:**
   - Lifespan: 7 days.
   - Purpose: Token rotation with single-use family tracking (`tokenFamily`, `jti`).
   - Transmission: Exchanged via `POST /api/v1/auth/refresh-token`.

### 3.2 Mutex Refresh Queue in Client Interceptors
When an API request returns `401 Unauthorized`, the client intercepts the failure:
1. If a refresh is already in-flight (`isRefreshing === true`), subsequent requests append their promise resolver to `failedQueue`.
2. The primary request calls `POST /api/v1/auth/refresh-token`.
3. Upon success, both tokens are updated in `useAuthStore`, and all queued requests are replayed with the new access token.
4. If the refresh request itself fails (e.g. token expired, reused, or revoked), the queue is rejected, all sessions are purged, and the user is redirected to `/session-expired`.

---

## 4. Multi-Tenant Identity Isolation

During login or registration:
1. The backend resolves the user's primary organization (`organization: { id, name, slug }`).
2. The client updates `useTenantStore.setActiveTenant({ id, name, slug, tier: 'Enterprise' })`.
3. The Axios interceptor automatically injects `X-Organization-Id: <tenant.id>` into all future requests.
4. When switching organizations, all cached queries in `queryClient` and active notifications in `useNotificationStore` are wiped to prevent tenant data contamination.

---

## 5. Security Posture & Enterprise Compliance

1. **Password Policy (Enforced in Zod & UI):**
   - Minimum 8 characters, maximum 128 characters.
   - At least 1 uppercase letter (`[A-Z]`).
   - At least 1 lowercase letter (`[a-z]`).
   - At least 1 numeric digit (`[0-9]`).
   - At least 1 special character (`[^A-Za-z0-9]`).
2. **Brute Force Defense & Rate Limiting:**
   - Handled gracefully via HTTP `429 Too Many Requests` mapping to user-friendly countdown warnings.
3. **Audit Trail:**
   - Client records last login timestamps, session IDs, and user-agent metadata.
