# HireTrack – User Management API (`/api/v1/users`)

| Method | Endpoint | Auth | Required Role / Permission |
| :--- | :--- | :---: | :--- |
| `GET` | `/users` | Required | `ADMIN` (`user:read`) |
| `GET` | `/users/:id` | Required | `ADMIN` or `self` |
| `PATCH` | `/users/:id` | Required | `ADMIN` (`user:update`) |
| `DELETE` | `/users/:id` | Required | `ADMIN` (`user:deactivate` — soft delete) |

### `GET /users`
- **Query Params:** `page`, `limit`, `role`, `account_status`, `q` (name/email).
- **Response `200`:** Paginated list of users (never returns `password_hash`).
- **Errors:** `401`, `403 FORBIDDEN`.

### `GET /users/:id`
- **Validation:** `:id` must be valid UUID.
- **Response `200`:** `{ "data": { "id": "uuid", "email": "...", "full_name": "...", "account_status": "ACTIVE", "email_verified": true, "roles": ["RECRUITER"], "created_at": "..." } }`.
- **Errors:** `400 INVALID_UUID`, `403`, `404 USER_NOT_FOUND`.

### `PATCH /users/:id`
- **Body:** `{ "full_name"?, "account_status"?, "roles"?: ["RECRUITER"] }`.
- **Rules:** Cannot self-deactivate or strip last `ADMIN` role. Deactivating revokes all active `refresh_tokens` and logs `USER_UPDATED` in `audit_logs`.
- **Errors:** `400 CANNOT_SELF_DEACTIVATE`, `403`, `404`.

### `DELETE /users/:id`
- **Behavior:** Soft-deletes user (`deleted_at = NOW()`, `account_status = 'INACTIVE'`), revokes refresh tokens, preserves audit trail. Logs `USER_DELETED`.
- **Response `200`:** `{ "data": { "id": "uuid", "deleted": true } }`.
- **Errors:** `400 CANNOT_SELF_DELETE`, `403`, `404`.
