# NEXUS AI — Enterprise Session Management Platform
**Document Reference:** `docs/frontend/08-session-management.md`  
**Version:** 12.1.0  
**Status:** Approved & Implemented  
**Classification:** Enterprise Security Architecture  

---

## 1. Session Lifecycle Architecture

NEXUS AI enforces proactive, user-friendly session lifecycle management designed to prevent sudden data loss while maintaining enterprise-level compliance (SOC 2 Type II, ISO 27001).

```
[ Active Session ] ──(Inactivity or Access Token < 2 min expiry)──> [ Session Timeout Warning ]
       │                                                                      │
       │                                                      ┌───────────────┴───────────────┐
       │                                                      │                               │
       │                                              [ Extend Session ]               [ Logout ]
       │                                                      │                               │
       │                                                      v                               v
       │                                            Calls /refresh-token            Calls /logout
       │                                            Resets timer to 15m             Redirects to /login
       │                                                      │
       └──(No user action within 60s countdown)───────────────┴───────────────────────────────> [ /session-expired ]
```

---

## 2. Inactivity Detection & Warning Modal

### 2.1 Warning Trigger
- Access tokens expire in 15 minutes.
- When an active session reaches 13 minutes (or 2 minutes before access token expiry / detected inactivity), the application surfaces the accessible [`SessionTimeoutModal`](file:///c:/Users/abhib/OneDrive/Desktop/NEXUS-AI/src/components/auth/SessionTimeoutModal.tsx).
- The modal features:
  - Live 60-second countdown timer.
  - "Extend Session" button: Triggers background refresh rotation via `authService.refreshToken()`.
  - "Log Out" button: Performs controlled credential clearance via `authService.logout()`.

### 2.2 Forced Expiration
- If the countdown reaches zero without interaction, `useAuthStore.logout()` executes immediately, clearing cached credentials, and redirects the browser to `/session-expired`.

---

## 3. Cross-Tab Session Synchronization

To ensure consistent security posture across multi-tab enterprise workflows:
- A `storage` event listener listens to changes on `nexus_refresh_token` and `nexus_user_cache`.
- If an administrator logs out in Tab 1, all other tabs detect the revocation and redirect to `/login`.
- If a token refresh succeeds in Tab 2, all other tabs update their in-memory token references without requiring page reloads.

---

## 4. Multi-Tenant Session Recovery

When resuming an expired or interrupted session:
- The last selected organization ID is restored from `nexus_active_tenant`.
- If the user's role in that organization was revoked or altered during inactivity, the backend returns `403 Forbidden`, and the client navigates to the dedicated [`ForbiddenPage`](file:///c:/Users/abhib/OneDrive/Desktop/NEXUS-AI/src/components/auth/ForbiddenPage.tsx).
