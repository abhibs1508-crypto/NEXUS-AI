# NEXUS AI — Enterprise Notification Center Specification

**Document Version:** `1.0.0`  
**Classification:** Real-Time Actionable Notifications & System Alerts  
**Drawer Width:** `420px` (Desktop / Tablet) / `100vw` (Mobile Sheet)  
**Status:** Certified Architecture Specification  

---

## 1. Architectural Philosophy

The Notification Center is not merely an activity log; it is an **actionable executive inbox** designed to eliminate context-switching. Managers, executives, and employees can review, approve, reject, or delegate requests directly from within the notification card without leaving their current page.

```
+---------------------------------------------------------------------------------------------------+
| NOTIFICATIONS                                                      [Mark all as read]   [X Close] |
+---------------------------------------------------------------------------------------------------+
| Tabs: [All (5)]   [Approvals (3)]   [Mentions (1)]   [System (1)]   [Security (0)]                |
+---------------------------------------------------------------------------------------------------+
| TODAY                                                                                             |
| [Leave Request]  Sarah Jenkins requested 3 days Casual Leave                      12m ago • Unread|
|                  Period: Nov 12 - Nov 14 (Balance remaining: 11 days)                             |
|                  [Approve (Quick)]     [Reject]     [View Details]                                |
|---------------------------------------------------------------------------------------------------|
| [Timesheet]      Alex Wong submitted Week 44 Timesheet                            1h ago  • Unread|
|                  40.0 Billable Hours (Client: Acme Cloud Corp)                                    |
|                  [Approve (Quick)]     [View Timesheet]                                           |
|---------------------------------------------------------------------------------------------------|
| YESTERDAY                                                                                         |
| [Kudos]          Elena Rostova awarded you "Technical Excellence" (+50 pts)       1d ago          |
|                  "Outstanding architectural blueprint for the vector layer!"                     |
|---------------------------------------------------------------------------------------------------|
| [AI Insights]    Executive Copilot: 2 Flight Risk Signals Detected in DevOps      1d ago          |
|                  [Review AI Recommendations]                                                      |
+---------------------------------------------------------------------------------------------------+
```

---

## 2. Notification Categorization & Types

Every notification record adheres to an enterprise discriminator:

1. **`approvals`:** Action-required items (Leave requests, Timesheets, Expense claims, Job offers, Document sign-offs).
2. **`system`:** Organization-wide announcements, scheduled maintenance, policy compliance updates.
3. **`recognition`:** Peer kudos awards, reward point redemptions, company milestones.
4. **`recruitment`:** Candidate interview scheduled, new applicant in ATS pipeline, offer signed.
5. **`workflow`:** Step assignments in multi-stage business processes, escalation alerts.
6. **`performance`:** Appraisal cycle opened, 360 feedback request received, goal milestone achieved.
7. **`ai_insights`:** Anomaly detections (overtime spike, sudden sentiment drop, attrition risk).
8. **`security`:** New device login, password rotated, session revoked.

---

## 3. Component Architecture (`src/components/shell/notifications/`)

- **`NotificationDrawer`:** Framer Motion animated slide-over panel anchored to the right viewport.
- **`NotificationList`:** Virtualized list rendering notifications grouped by date (`Today`, `Yesterday`, `Older`).
- **`NotificationGroup`:** Section container with date header and batch action controls.
- **`NotificationItem`:** Interactive notification card displaying severity accent, category icon, title, description, timestamp, and quick-action buttons.
- **`UnreadBadge`:** High-contrast orange badge indicator (`#FF6B00`) rendered on the Header bell button with live count.

---

## 4. Multi-Tenant Safety & Data Purging

Notifications are strictly isolated by `organizationId`:
- Upon tenant switching (`useTenantStore.switchTenant`), `useNotificationStore` wipes all loaded notification items and initiates a tenant-scoped refetch.
- Cross-tenant notification leaking is mathematically prevented by asserting `item.organizationId === activeTenant.id`.
