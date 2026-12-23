# HireTrack – Authentication API (`/api/v1/auth`)

| Method | Endpoint | Auth | Role / Permission | Rate Limit |
| :--- | :--- | :---: | :--- | :---: |
| `POST` | `/auth/register` | Public | Creates `CANDIDATE` only | `10 / 15m` |
| `POST` | `/auth/login` | Public | Active accounts | `10 / 15m` |
| `POST` | `/auth/logout` | Required | Own session | General |
| `POST` | `/auth/refresh` | Refresh Cookie | Valid active refresh token | `20 / 15m` |
| `POST` | `/auth/forgot-password` | Public | Active email (`EMAIL_ENABLED` gated) | `5 / 15m` |
| `POST` | `/auth/reset-password` | Public | Single-use valid reset token | `5 / 15m` |
| `GET` | `/auth/me` | Required | Any authenticated role | General |

### `POST /auth/register`
- **Validation:** `full_name` (2–120 chars), `email` (unique lowercase), `password` (8+ chars, U/l/d/symbol), `phone?`, `privacy_consent: true`. Role tampering ignored/stripped.
- **Request:** `{ "full_name": "Priya Sharma", "email": "priya@example.com", "phone": "+919876543210", "password": "Password@123", "privacy_consent": true }`
- **Response `201`:** `{ "data": { "user": { "id": "uuid", "email": "priya@example.com", "full_name": "Priya Sharma", "roles": ["CANDIDATE"], "email_verified": false } } }` *(sets `HttpOnly` auth cookies)*.
- **Errors:** `400 VALIDATION_ERROR`, `409 EMAIL_EXISTS`, `429 RATE_LIMITED`.

### `POST /auth/login`
- **Validation:** `email`, `password`.
- **Response `200`:** Sets `ht_access` (`15m`) & `ht_refresh` (`7d`) cookies; returns `{ "data": { "user": { "id": "uuid", "roles": ["RECRUITER"], "account_status": "ACTIVE" } } }`.
- **Errors:** `401 INVALID_CREDENTIALS` (generic message; no enumeration), `429 RATE_LIMITED`.

### `POST /auth/logout`
- Revokes current `refresh_tokens` record (`revoked_at = NOW()`), clears auth cookies. **Response `200`:** `{ "data": { "logged_out": true } }`.

### `POST /auth/refresh`
- Validates hashed `ht_refresh` cookie, checks `users.account_status = 'ACTIVE'`, rotates token atomically. Reused revoked token revokes whole `family_id`. **Response `200`** (fresh cookies) or **`401 TOKEN_REVOKED`**.

### `POST /auth/forgot-password` & `POST /auth/reset-password`
- `forgot-password`: Always returns generic **`200`** (*"If that email exists, reset instructions were queued"*) to prevent account enumeration. Generates hashed `password_reset_tokens` (`30m` TTL) when `EMAIL_ENABLED=true`; in MVP default (`EMAIL_ENABLED=false`), returns admin-assisted notice flag (`DEC-06`).
- `reset-password`: `{ "token": "...", "new_password": "..." }` → verifies token unused/unexpired, updates `password_hash`, marks `used_at`, revokes all refresh tokens. **Errors:** `400 INVALID_OR_EXPIRED_TOKEN`.

### `GET /auth/me`
- Returns `{ "data": { "id": "uuid", "email": "...", "full_name": "...", "roles": ["..."], "permissions": ["..."], "email_verified": false, "account_status": "ACTIVE" } }`. Errors: `401`.
