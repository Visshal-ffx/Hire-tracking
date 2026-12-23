# HireTrack – xAI Grok API Integration Architecture

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-AI-INT-001` |
| **Task** | Task 04 – Database & API Planning |
| **Runtime AI Provider** | **xAI Grok API** (external runtime service called ONLY by HireTrack backend) |
| **Development Assistant** | **Gemini Helium High** (inside Google Antigravity — **never confused with runtime AI**) |
| **Implementation Status** | **Planned / Architecture Only** — feature-flagged OFF by default (`AI_FEATURES_ENABLED=false`) |

---

## 1. Official xAI API Reference Summary *(Verified via `docs.x.ai`)*

| Parameter | Official Specification |
| :--- | :--- |
| **Global Base URL** | `https://api.x.ai/v1` *(US regional endpoint: `https://us.api.x.ai/v1`, 10% premium)* |
| **Authentication** | Bearer token header: `Authorization: Bearer ${XAI_API_KEY}` |
| **Recommended Endpoint** | `POST /v1/responses` (OpenAI-SDK compatible modern Responses API) |
| **Legacy Endpoint** | `POST /v1/chat/completions` (compatibility fallback only) |
| **Structured Outputs** | `text.format: { "type": "json_schema", "name": "...", "schema": { ... } }` (JSON Schema Draft 2020-12 / Draft-07) |
| **Verified Flagship Model** | `grok-4.7` (also `grok-4.6`; 500k context window; configurable reasoning effort) |
| **Pricing Reference (`<200k` tokens)** | Global rate: `$2.00` input / `$0.50` cached input / `$6.00` output per 1M tokens *(verify current console pricing before enabling paid usage!)* |

> **Zero Hardcoding Rule:** Never hardcode `grok-4.7` inside business logic. Load `XAI_MODEL`, `XAI_API_BASE_URL`, `XAI_TIMEOUT_MS`, and `XAI_MAX_RETRIES` from environment configuration so models can be upgraded/downgraded without editing domain code.

---

## 2. Backend Service Architecture

```mermaid
flowchart LR
    UI["Recruiter / Admin UI"] -->|POST /api/v1/ai/* + Cookie Auth| API["Express API + RBAC + Rate Limit"]
    API --> AISVC["AiRecruitmentService<br/>(Validates, Sanitizes, Caches)"]
    AISVC --> DB[("PostgreSQL ai_analysis_logs<br/>(Metadata + Structured JSON Cache)")]
    AISVC --> S3[("Private S3/MinIO<br/>(Text Extracted In-Memory Only)")]
    AISVC --> CLIENT["GrokClient Adapter<br/>(Timeout, Retry w/ Backoff, Zod Schema Check)"]
    CLIENT -->|HTTPS Bearer XAI_API_KEY| XAI["https://api.x.ai/v1/responses"]
```

### Dedicated Backend Module (`backend/src/modules/ai/` — Planned)
- `grok.client.ts`: Wraps `fetch`/OpenAI-compatible client with `baseURL = env.XAI_API_BASE_URL`, `Authorization: Bearer ${env.XAI_API_KEY}`, `AbortController` timeout (`default 15,000 ms`), exponential backoff retries (`max 2` retries on HTTP `429`/`502`/`503` only — never retry `400`/`401`).
- `ai.schemas.ts`: Strict **Zod schemas** validating both incoming request payloads and JSON outputs returned by Grok (reject malformed/unexpected keys before returning to frontend).
- `ai.prompts.ts`: Versioned system prompts explicitly instructing **objective, evidence-grounded recruitment evaluation** and warning against using protected demographic attributes.
- `ai.service.ts`:
  1. Checks `AI_FEATURES_ENABLED === true` (returns `503` / disabled notice if off).
  2. Verifies RBAC (`RECRUITER`, `ADMIN`, or assigned `HIRING_MANAGER`) & company scope.
  3. Checks `ai_analysis_logs` cache key `(job_id, resume_version_id, feature_type, model_id)` to avoid duplicate paid API calls.
  4. Strips excessive boilerplate/PII (e.g., phone/street address where unnecessary) in memory before calling Grok.
  5. Persists **only** usage metadata (`input_tokens`, `output_tokens`, `latency_ms`, `model_id`, `status`) + validated structured output — **never logs raw resume text or `XAI_API_KEY`**.
  6. Fails gracefully with HTTP `502 AI_PROVIDER_ERROR` without impacting core non-AI ATS workflows.

---

## 3. Environment Variables (`.env.example` — Safe Placeholders ONLY)

```env
AI_FEATURES_ENABLED=false
XAI_API_KEY=your_grok_api_key_here
XAI_API_BASE_URL=https://api.x.ai/v1
XAI_MODEL=grok-4.7
XAI_TIMEOUT_MS=15000
XAI_MAX_RETRIES=2
RATE_LIMIT_AI_PER_HOUR=60
```

- **NEVER** expose `XAI_API_KEY` to `frontend/` (`VITE_*` vars are strictly public!).
- **NEVER** commit actual keys to GitHub, docs, tests, or Postman collections.

---

## 4. Responsible AI & Governance Guardrails
- **Human-in-the-Loop (Mandatory):** All Grok outputs, match scores, and summaries are **decision-support information only** — HireTrack must **never** auto-reject or auto-select a candidate based on an AI score.
- **No Unapproved Spend:** Keep `AI_FEATURES_ENABLED=false` until the Project Sponsor authorizes an xAI API account & billing cap (`DEC-15`).
- **Prompt-Injection Defense:** Treat extracted resume text strictly as **untrusted data** wrapped in delimited blocks; instruct model to ignore embedded instructions inside resumes; validate output strictly via JSON Schema + Zod.
- **Privacy Disclosure:** Disclose external AI processing in the candidate privacy notice before enabling live external candidate resume analysis (`DEC-09`).
