# 13 — Observability, Structured Logging & Health Probes Audit

**Project:** NEXUS AI Enterprise Workforce Operating System  
**Version:** `12.1.0`  
**Classification:** Enterprise Observability & Site Reliability Engineering  
**Audit Date:** November 2026  
**Certification Status:** PRODUCTION READY ✅  

---

## 1. Centralized Error Handling & Exception Flow

NEXUS AI intercepts all unhandled rejections and operational exceptions using a centralized middleware architecture:

```
+---------------------------------------------------------------------------------------+
|                                Exception Handling Architecture                        |
+---------------------------------------------------------------------------------------+
  Route Controller (Throws AppError or DomainException)
         │
         ▼
  +--------------------------------+
  | Centralized Error Middleware   |
  +--------------------------------+
         │
         ├── Operational Exception (Known Status Code & Error Code)
         │       │
         │       ├── Logs at WARN / INFO with Request Context
         │       └── Emits Uniform Error Envelope (4xx)
         │
         └── Non-Operational / System Exception (5xx)
                 │
                 ├── Logs Full Stack Trace at ERROR with Request ID
                 ├── Masks internal error message from client to prevent info leakage
                 └── Emits Generic 500 Envelope: { "error": { "code": "INTERNAL_SERVER_ERROR" } }
```

---

## 2. Request Correlation & Tracing (`X-Request-Id`)

Every HTTP transaction receives an immutable correlation identifier:

1. **Header Inspection:** If client passes `X-Request-Id`, it is validated and propagated. Otherwise, a UUIDv4 identifier is generated.
2. **Context Binding:** Attached to Express `req.id` and added to the outgoing response headers.
3. **Log Injection:** Included in every Winston structured log statement for seamless log aggregation (Datadog / CloudWatch / Grafana Loki).
4. **Envelope Attachment:** Included in the `meta.requestId` or `error.requestId` payload for end-to-end user troubleshooting.

---

## 3. Structured Logging Specification (Winston)

Logs are emitted in standard newline-delimited JSON (`ndjson`) format:

```json
{
  "level": "info",
  "message": "User session created successfully",
  "timestamp": "2026-11-04T18:32:10.123Z",
  "requestId": "req-98f23a1-77b0",
  "organizationId": "org-alpha-100",
  "userId": "usr-88912",
  "module": "AUTH",
  "ip": "127.0.0.1",
  "durationMs": 410
}
```

- **Production Log Filtering:** Sanitizer strips sensitive fields (`password`, `token`, `authorization`, `creditCard`) before emission.
- **Log Levels:** `error` for system faults, `warn` for rate limit/auth rejections, `info` for state changes, `debug` for query traces (development only).

---

## 4. Health & Readiness Probes

NEXUS AI exposes production-ready Kubernetes / Container orchestration endpoints:

- **Liveness Probe (`/api/v1/health/liveness`):**
  - Validates process responsiveness and memory headroom.
  - Returns HTTP 200 within 15ms.
- **Readiness Probe (`/api/v1/health/readiness`):**
  - Executes live connectivity check to:
    - PostgreSQL Storage Engine (`prisma.$queryRaw('SELECT 1')`)
    - Qdrant Cloud Vector Cluster (`qdrantClient.getCollections()`)
    - Local Ollama Inference Engine (`GET /api/tags`)
  - Returns HTTP 200 if critical dependencies are online; returns 503 if primary storage is unreachable.
