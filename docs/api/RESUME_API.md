# HireTrack – Resume Management API (`/api/v1/resumes`)

| Method | Endpoint | Auth | Required Role / Scope | Rate Limit |
| :--- | :--- | :---: | :--- | :---: |
| `POST` | `/resumes/upload` | Required | `CANDIDATE` | `20 / hr` |
| `GET` | `/resumes/:id` | Required | Owning `CANDIDATE`, `RECRUITER` (company), assigned `HIRING_MANAGER`, `ADMIN` | General |
| `GET` | `/candidates/:id/resumes` | Required | Same scope as `GET /resumes/:id` | General |
| `DELETE` | `/resumes/:id` | Required | Owning `CANDIDATE` or `ADMIN` (soft delete) | General |

> **Storage Security Rule (`DEC-02`):** Uploaded files are **never** stored inside PostgreSQL or on local API disk. They are stored in a **private AWS S3 / MinIO bucket** using UUID keys (`resumes/{yyyy}/{mm}/{uuid}.{ext}`), `Block Public Access = ON`, SSE encryption enabled.

### `POST /resumes/upload`
- **Content-Type:** `multipart/form-data` (`file`, optional `resume_id` to push a new version, `title?`, `is_primary?`).
- **Validation Pipeline:**
  1. File size strictly `1 byte` to `5,242,880 bytes` (`5 MB`).
  2. Extension strictly `.pdf` or `.docx`.
  3. Declared MIME matches allow-list (`application/pdf`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document`).
  4. **Magic-byte signature check:** `%PDF-` (`25 50 44 46`) or ZIP/DOCX (`50 4B 03 04`).
  5. Original filename sanitized before metadata storage.
- **Compensating Rollback:** If PostgreSQL insert fails after S3 upload, delete the newly uploaded object.
- **Response `201`:** `{ "data": { "resume_id": "uuid", "version_id": "uuid", "version_number": 1, "original_filename": "Resume.pdf", "mime_type": "application/pdf", "file_size_bytes": 184320, "uploaded_at": "..." } }` *(never returns raw `storage_key`!)*.
- **Errors:** `400 EMPTY_FILE`, `413 FILE_TOO_LARGE`, `415 UNSUPPORTED_FILE_TYPE`, `429 RATE_LIMITED`.

### `GET /resumes/:id`
- Returns metadata + **short-lived pre-signed download URL (`expires_in: 300s`)** with `ResponseContentDisposition: attachment` and `X-Content-Type-Options: nosniff`. Logs `RESUME_ACCESSED` in `audit_logs`.
- **Optional Query:** `?versionId=<uuid>` to inspect an older version snapshot.
- **Errors:** `403 FORBIDDEN` (other candidate / unassigned HM / wrong company), `404 RESUME_NOT_FOUND`.

### `GET /candidates/:id/resumes`
- Lists active resumes with `current_version` metadata & version count (`version_history[]`). Never exposes raw S3 bucket paths.

### `DELETE /resumes/:id`
- **Soft delete only** (`deleted_at = NOW()`). If any `applications.resume_version_id` references a version of this resume, retains the underlying S3 object & version metadata so recruiter application snapshots remain intact (`DEC-03`).
