# NEXUS AI — API Standards & Conventions (v3.0.0)

## 1. Base URL & Versioning
All domain APIs are versioned under `/api/v1`:
- **Interactive Swagger UI**: `GET /api/docs`
- **Raw OpenAPI 3.0.3 Spec**: `GET /api/docs.json` (57 documented paths)
- **Health Endpoints**: `GET /health`, `GET /health/database`, `GET /health/application`

---

## 2. Standard Response Envelopes

### Success Response (`200 OK`, `201 Created`)
```json
{
  "success": true,
  "message": "Human-readable summary of operation",
  "data": {},
  "request_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d"
}
```

### Error Response (`4xx`, `5xx`)
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Valid email address is required",
    "details": {
      "email": ["Valid email address is required"]
    }
  },
  "request_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d"
}
```

---

## 3. Request Tracking & Headers

| Header | Direction | Description |
| :--- | :--- | :--- |
| `Authorization` | Request | `Bearer <JWT_ACCESS_TOKEN>` |
| `X-Request-Id` | Request / Response | Unique correlation UUID generated or echoed on every request |
| `X-Organization-Id` | Request (Optional) | Validated against authenticated user's `organizationId` |

---

## 4. Pagination Standard

Paginated list endpoints accept `page` and `limit` query parameters and return:

```json
{
  "success": true,
  "message": "Records retrieved successfully",
  "data": {
    "items": [],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 42,
      "totalPages": 3
    }
  },
  "request_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d"
}
```

---

## 5. Standard Error Codes

| HTTP Status | Error Code | Description |
| :--- | :--- | :--- |
| `400` | `BAD_REQUEST` | Malformed request or invalid state transition |
| `400` | `ATTENDANCE_NOT_CHECKED_IN` | Employee attempted check-out before checking in |
| `400` | `INSUFFICIENT_LEAVE_BALANCE` | Requested leave days exceed employee's `availableDays` |
| `400` | `INVALID_LEAVE_STATUS_TRANSITION` | Invalid leave workflow state transition |
| `401` | `UNAUTHORIZED` | Missing or invalid authentication credentials |
| `401` | `INVALID_CREDENTIALS` | Email or password mismatch |
| `401` | `TOKEN_EXPIRED` | Access or Refresh JWT has expired |
| `401` | `REFRESH_TOKEN_REUSED` | Refresh token reuse detected; token family revoked |
| `401` | `SESSION_REVOKED` | Session was logged out or revoked |
| `403` | `FORBIDDEN` | General authorization restriction |
| `403` | `FEATURE_DISABLED` | Module feature flag disabled (e.g. `"HRMS module is not enabled."`) |
| `403` | `INSUFFICIENT_PERMISSIONS` | Missing required RBAC permission(s) |
| `403` | `TENANT_ACCESS_DENIED` | Cross-tenant resource access blocked |
| `404` | `RESOURCE_NOT_FOUND` | Requested entity or route does not exist |
| `404` | `SHIFT_NOT_FOUND` | Shift not found in organization |
| `404` | `HOLIDAY_NOT_FOUND` | Holiday not found in organization |
| `404` | `ATTENDANCE_NOT_FOUND` | Attendance log not found in organization |
| `404` | `LEAVE_TYPE_NOT_FOUND` | Leave type not found in organization |
| `404` | `LEAVE_BALANCE_NOT_FOUND` | Leave balance not found for employee/year |
| `404` | `LEAVE_REQUEST_NOT_FOUND` | Leave request not found in organization |
| `409` | `CONFLICT` | Duplicate resource conflict |
| `409` | `SHIFT_ALREADY_EXISTS` | Duplicate shift name in organization |
| `409` | `ATTENDANCE_ALREADY_CHECKED_IN` | Employee already checked in for this date |
| `409` | `ATTENDANCE_ALREADY_CHECKED_OUT` | Employee already checked out for this date |
| `409` | `LEAVE_TYPE_ALREADY_EXISTS` | Duplicate leave type code in organization |
| `422` | `VALIDATION_ERROR` | Zod request schema validation failure |
| `429` | `TOO_MANY_REQUESTS` | Rate limit threshold exceeded |
| `500` | `INTERNAL_SERVER_ERROR` | Unhandled server error |
