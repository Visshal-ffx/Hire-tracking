# HireTrack – API Error Handling Standard

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-API-ERR-001` |
| **Format** | Consistent JSON envelope across every `/api/v1/*` endpoint |

## Standard Error Response Envelope
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please correct the highlighted fields.",
    "details": [{ "field": "email", "issue": "Must be a valid email address" }]
  },
  "meta": { "requestId": "req_9f2a8b1c" }
}
```

## Canonical Error Code Table

| HTTP Status | `error.code` | When Returned |
| :-: | :--- | :--- |
| `400` | `VALIDATION_ERROR` | Zod schema failure, invalid UUID, bad date/salary range, missing consent |
| `400` | `JOB_CLOSED_OR_EXPIRED` | Applying to `DRAFT`, `CLOSED`, or past-deadline job |
| `400` | `INVALID_STAGE_TRANSITION` | Unknown stage, `REJECTED` missing reason code, backward move missing note |
| `400` | `CANNOT_SELF_DEACTIVATE` | Admin attempting to disable/delete own account |
| `400` | `EMPTY_FILE` | Zero-byte upload |
| `400` | `INVALID_OR_EXPIRED_TOKEN` | Bad/used/expired password reset token |
| `401` | `UNAUTHENTICATED` | Missing or expired access cookie |
| `401` | `INVALID_CREDENTIALS` | Wrong email/password or inactive account (generic copy) |
| `401` | `TOKEN_REVOKED` | Refresh token revoked or reused (entire family invalidated) |
| `403` | `FORBIDDEN` | Role mismatch, foreign candidate record, unassigned HM job, private notes |
| `404` | `RESOURCE_NOT_FOUND` | Unknown entity ID (or soft-deleted record) |
| `409` | `EMAIL_EXISTS` | Duplicate registration email |
| `409` | `DUPLICATE_APPLICATION` | Second application for same `(job_id, candidate_id)` |
| `413` | `FILE_TOO_LARGE` | Resume exceeds `5 MB` (`5,242,880` bytes) |
| `415` | `UNSUPPORTED_FILE_TYPE` | Disallowed extension, MIME mismatch, or spoofed magic bytes |
| `429` | `RATE_LIMITED` | Exceeded auth, upload, AI, or general request quota |
| `502` | `AI_PROVIDER_ERROR` | Upstream xAI Grok API failure/timeout (graceful fallback; no raw resume leaked) |
| `503` | `SERVICE_UNAVAILABLE` | PostgreSQL connectivity probe failed (`/health/ready`) |
| `500` | `INTERNAL_ERROR` | Unexpected exception (**stack traces & DB errors NEVER exposed in production**) |
