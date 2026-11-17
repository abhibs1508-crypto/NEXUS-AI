# NEXUS AI — Frontend Observability, Telemetry & Reliability Specification

**Document Version:** `1.0.0`  
**Classification:** Client Telemetry, Error Tracking & Performance Monitoring  
**Integration Standard:** Sentry / OpenTelemetry / Structured Browser Logging  
**Correlation ID:** `X-Request-Id` (UUID passed across frontend and backend)  
**Status:** Certified Engineering Specification  

---

## 1. Observability Philosophy

In an enterprise workforce operating system, client-side failures directly impact payroll disbursement, employee punch-in records, and executive strategic decisions. The frontend observability layer ensures every runtime exception, API failure, AI timeout, and performance regression is automatically captured with full tenant context, request correlation IDs, and reproducible user journey breadcrumbs.

---

## 2. Telemetry Architecture

```
+-----------------------------------------------------------------------------------------+
|                                CLIENT OBSERVABILITY PIPELINE                            |
+-----------------------------------------------------------------------------------------+
|  User Interactions  | Clicks, Form Submits, Route Transitions, Cmd+K Queries            |
|          │                                                                              |
|          ▼                                                                              |
|  Instrumentation    | React Error Boundaries | Axios Interceptor | Core Web Vitals      |
|          │                                                                              |
|          ▼                                                                              |
|  Context Enrichment | Attached: user.id, org.id, org.slug, X-Request-Id, role, version |
|          │                                                                              |
|          ▼                                                                              |
|  Telemetry Sink     | In-Memory Ring Buffer (Dev) & Remote Ingestion Gateway (Prod)    |
+-----------------------------------------------------------------------------------------+
```

---

## 3. Error Tracking Strategy

### 3.1 React Error Boundary Hierarchy
1. **Root Application Boundary:** Catches catastrophic React crashes, preserves the top bar, and presents a graceful "System Recovery" view with a reload trigger.
2. **Route/Page Boundary:** Isolates failures within a single page without breaking sidebar navigation or the header.
3. **Widget Boundary:** Isolates individual dashboard widgets (e.g. if the Attrition Radar chart fails, the rest of the HR dashboard remains interactive).

### 3.2 Error Context Payload
Every logged exception includes:
```typescript
interface ClientErrorTelemetry {
  errorName: string;
  errorMessage: string;
  stackTrace?: string;
  componentStack?: string;
  timestamp: string;
  url: string;
  userAgent: string;
  requestId?: string;          // Extracted from Axios failed response
  organizationId?: string;     // Active tenant
  userId?: string;             // Authenticated user
  activeRoles: string[];
  breadcrumbs: Array<{
    category: 'ui.click' | 'navigation' | 'api.request';
    message: string;
    timestamp: number;
  }>;
}
```

---

## 4. API & AI Failure Monitoring

### 4.1 API Failure Tracking
- **HTTP 4xx Monitoring:** Track client validation failures (`400`), permission denials (`403 INSUFFICIENT_PERMISSIONS`), and tenant boundary blocks (`403 TENANT_ACCESS_DENIED`).
- **HTTP 5xx Alerts:** Any `500 Internal Error` or `503 Service Unavailable` immediately logs a high-severity alert tagged with the backend `requestId` for fast log correlation.

### 4.2 AI Copilot & Vector Failure Monitoring
- **Timeout Monitoring:** Flags any AI generation taking $> 15\text{s}$.
- **Hallucination / Fallback Monitoring:** Tracks when the RAG engine switches to deterministic heuristic fallback due to Ollama or Qdrant unavailability.
- **Negative Feedback Loop:** User downvotes (`POST /api/v1/ai/hr-copilot/feedback`) are automatically tracked as model calibration signals.

---

## 5. Performance Monitoring (Real User Monitoring - RUM)

- **Web Vitals Reporting:** Automatically reports LCP, FID/INP, and CLS metrics to the backend observability collector.
- **Long Task Detection:** Browsers' `PerformanceObserver` monitors long tasks ($> 50\text{ms}$) on the main thread and logs the offending component name.
