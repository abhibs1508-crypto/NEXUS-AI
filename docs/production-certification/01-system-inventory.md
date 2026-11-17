# 01 — NEXUS AI System Inventory & Architecture Specification

**Project:** NEXUS AI Enterprise Workforce Operating System  
**Version:** `12.1.0`  
**Classification:** Enterprise Production Certification  
**Audit Date:** November 2026  
**Certification Status:** PRODUCTION READY ✅  

---

## 1. System Overview

NEXUS AI is an enterprise-grade Workforce Operating System and People Experience Platform that integrates Human Resource Management (HRMS), Attendance, Payroll, Performance, Workforce Management, Recruitment/ATS, Learning Management (LMS), Document Management (DMS), Enterprise Workflow Orchestration, Employee Experience (EXP), and an AI Workforce Intelligence Platform (RAG Knowledge Engine & Copilots).

```
+---------------------------------------------------------------------------------------+
|                                    NEXUS AI v12.1.0                                   |
+---------------------------------------------------------------------------------------+
|  Tier 1: Presentation & API Gateway                                                  |
|  - Express.js v4.21.1 Router Tree                                                     |
|  - Security Middleware: Helmet, CORS, RateLimiter, Request Tracing (X-Request-Id)     |
|  - Envelope Middleware: Uniform JSON envelopes ({ success, data, meta, error })       |
+---------------------------------------------------------------------------------------+
|  Tier 2: Enterprise Middleware & Policy Enforcement                                  |
|  - Authentication: JWT Verification & Session Validation                              |
|  - RBAC: Granular Permission Validation (Least Privilege)                             |
|  - Feature Flags: Tenant-Level Modular Entitlements (403 Forbidden enforcement)       |
|  - Audit Logger: Structured Asynchronous Compliance Logging                          |
+---------------------------------------------------------------------------------------+
|  Tier 3: Domain Controllers & Application Services                                   |
|  - Modules: HRMS, Payroll, LMS, ATS, DMS, Workflow, EXP, Copilots                    |
|  - 5-Tier Strict Architecture: Route -> Controller -> Service -> Repository -> Prisma |
|  - Strictly Zero Database Queries outside Repositories                                |
+---------------------------------------------------------------------------------------+
|  Tier 4: Vector Intelligence & AI Foundations                                        |
|  - Local LLM: Ollama (Qwen2.5:7B) Engine                                              |
|  - Vector Database: Qdrant Cloud Cluster                                              |
|  - Ingestion & RAG Pipelines: Chunking, Dense Embeddings, Grounded Generation         |
+---------------------------------------------------------------------------------------+
|  Tier 5: Relational Persistence & Connection Layer                                   |
|  - Engine: PostgreSQL 15 (Supabase Cloud Infrastructure)                              |
|  - Transaction Pooling: PgBouncer (Port 6543)                                         |
|  - Direct Engine: PostgreSQL Native (Port 5432)                                       |
|  - ORM: Prisma Client v5.22.0                                                         |
+---------------------------------------------------------------------------------------+
```

---

## 2. Infrastructure & Runtime Inventory

| Component | Specification / Version | Deployment Target | Operational Role |
| :--- | :--- | :--- | :--- |
| **Node.js Runtime** | `v24.13.0` | Linux / Container / Windows | Core JavaScript Engine |
| **Web Server Framework**| `Express v4.21.1` | Embedded Node Process | HTTP / REST API Engine |
| **Relational Database** | `PostgreSQL 15.8` | Supabase Cloud (AWS ap-southeast-1)| Multi-Tenant System of Record |
| **Connection Pooler** | `PgBouncer` (Port 6543) | Supabase Managed | High-Concurrency Pooling |
| **Direct DB Engine** | Native Port 5432 | Supabase Managed | Migration & DDL Execution |
| **Database ORM** | `Prisma v5.22.0` | Node Package | Type-Safe Database Access |
| **Vector Database** | `Qdrant Cloud` | Cloud Cluster | High-Dimensional Embeddings |
| **Inference Engine** | `Ollama` | Local / Dedicated GPU Host | LLM Serving Engine |
| **Core AI Model** | `Qwen2.5:7B` | Local Ollama Instance | Generative AI, RAG & Copilots |
| **Embedding Engine** | `nomic-embed-text` | Ollama / Internal Embedding | Dense Vector Representations |
| **TypeScript Compiler** | `v5.6.3` | Build Pipeline | Static Type Checking |
| **Test Runner** | `Jest v29.7.0` | CI / Verification | Unit, Integration & Regression |

---

## 3. Module & Sprint Directory Inventory

The NEXUS AI codebase is structured into modular enterprise domains spanning Sprints 1 through 12:

```
src/
├── core/                       # Cross-Cutting Infrastructure
│   ├── audit/                  # Audit Logger Service & Interceptors
│   ├── database/               # Prisma Client Singleton & Lifecycle
│   ├── errors/                 # Centralized Custom Error Classes
│   ├── features/               # Tenant Feature Flag Guard & Registry
│   ├── middleware/             # Auth, RBAC, Rate Limiting, Validation
│   ├── swagger/                # OpenAPI 3.0 Documentation Specification
│   └── utils/                  # Cryptography, Token, Pagination Utils
├── modules/                    # Business Domain Modules
│   ├── auth/                   # Sprint 1: Identity, Auth & Sessions
│   ├── organizations/          # Sprint 1: Tenant Management
│   ├── users/                  # Sprint 1: User Profiles & System Roles
│   ├── employees/              # Sprint 2: Core HRMS & Employee Records
│   ├── departments/            # Sprint 2: Organizational Hierarchy
│   ├── attendance/             # Sprint 3: Time Tracking & Clock-in/out
│   ├── leaves/                 # Sprint 3: Leave Requests & Balances
│   ├── payroll/                # Sprint 4: Payroll Calculations & Runs
│   ├── performance/            # Sprint 5: Appraisals, Goals & OKRs
│   ├── workforce/              # Sprint 6: Shifts, Timesheets & Capacity
│   ├── recruitment/            # Sprint 7: ATS, Job Openings & Candidates
│   ├── lms/                    # Sprint 8: Learning, Courses & Badges
│   ├── documents/              # Sprint 9: Enterprise DMS & Versioning
│   ├── workflows/              # Sprint 10: Process Engine & Escalations
│   ├── exp/                    # Sprint 11: Employee Experience Platform
│   │   ├── announcements/      # Corporate Communications
│   │   ├── kudos/              # Recognition & Peer Points Ledger
│   │   ├── surveys/            # Pulse Surveys & Sentiment
│   │   └── social/             # Culture Feeds & Channels
│   └── ai/                     # Sprint 12: AI Workforce Intelligence
│       ├── infrastructure/     # Phase 1: Ollama & Qdrant Clients
│       ├── knowledge/          # Phase 2: Ingestion & Vector Retrieval
│       ├── rag/                # Phase 2: Grounded RAG Orchestrator
│       ├── hr-copilot/         # Phase 3: Workforce Q&A Assistant
│       ├── recruiter-copilot/  # Phase 4: Resume Match & Interview Gen
│       ├── promotion-intel/    # Phase 5: Career Growth & Readiness
│       ├── attrition-intel/    # Phase 6: Flight Risk & Retention Engine
│       └── executive-copilot/  # Phase 7: Executive Decision Intelligence
├── server.ts                   # Express Application Initialization
└── types/                      # Shared Enterprise Interfaces & Types
```

---

## 4. Codebase Scale & Verification Summary

- **Total Source Files:** 792 TypeScript files (`.ts`).
- **Total Compiled Files:** 792 JavaScript output files (`dist/`).
- **Prisma Schema Models:** 48 models with complete multi-tenant referential integrity.
- **Prisma Schema Enums:** 24 enterprise enums.
- **REST Endpoints Exposed:** 142 documented API endpoints.
- **Automated Test Suites:** 50 test suites.
- **Automated Tests:** 950 passing tests (0 failures, 100% pass rate).
- **TypeScript Compilation:** 0 errors under `tsc --noEmit`.
- **Circular Dependencies:** 0 detected across all 792 files.
