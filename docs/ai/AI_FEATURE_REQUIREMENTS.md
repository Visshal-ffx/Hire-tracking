# HireTrack – AI Feature Requirements (xAI Grok Runtime)

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-AI-FR-001` |
| **Task** | Task 04 – Database & API Planning |
| **Phase Classification** | **Phase 2 / Optional AI Extension** (gated behind `AI_FEATURES_ENABLED=false` & `DEC-15`) |
| **Companion Doc** | [GROK_API_INTEGRATION.md](./GROK_API_INTEGRATION.md) |

---

## Planned AI Recruitment Features (`FR-AI-*`)

| ID | Feature | Planned Endpoint | Authorized Role(s) | Inputs (Sanitized) | Validated JSON Output Schema | Acceptance & Safety Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FR-AI-01** | **AI Resume Analysis** | `POST /api/v1/ai/resume-analysis` | `RECRUITER`, `ADMIN`, assigned `HM` | Extracted text from owned/scoped `resume_version_id` | `{ summary, key_strengths[], gaps[], experience_estimate_years, education_highlights[], warnings[] }` | Validated via Zod; no auto-decision; cached in `ai_analysis_logs` |
| **FR-AI-02** | **Candidate Skill Extraction** | `POST /api/v1/ai/skill-extraction` | `RECRUITER`, `ADMIN` (+ optional `CANDIDATE` self-assist) | `resume_version_id` or raw bio text | `{ skills: [{ name, category, confidence_0_to_1, evidence_snippet }] }` | Candidate approves before saving into `candidate_skills` |
| **FR-AI-03** | **Job Description Analysis** | `POST /api/v1/ai/job-analysis` | `RECRUITER`, `ADMIN` | Draft `job_id` or JD text | `{ clarity_score, suggested_skills[], ambiguity_flags[], inclusivity_notes[], summary }` | Never overwrites JD automatically; returns suggestions only |
| **FR-AI-04** | **Candidate-to-Job Matching** | `POST /api/v1/ai/candidate-match` | `RECRUITER`, `ADMIN`, assigned `HM` | `job_id` + list of scoped `candidate_id`s (max 10/call) | `{ matches: [{ candidate_id, match_band, matched_skills[], missing_skills[], rationale }] }` | Strictly scoped to authorized company/job candidates; cites evidence |
| **FR-AI-05** | **Compatibility Scoring** | `POST /api/v1/ai/compatibility-score` | `RECRUITER`, `ADMIN`, assigned `HM` | `job_id` + `resume_version_id` | `{ score_0_to_100, subscores: { skills, experience, eligibility }, rationale, disclaimer }` | Response always includes disclaimer: *"Decision support only; human review required."* |
| **FR-AI-06** | **Interview Question Generation** | `POST /api/v1/ai/interview-questions` | `RECRUITER`, `ADMIN`, assigned `HM` | `job_id` + optional `resume_version_id` + round focus | `{ questions: [{ category, question, expected_signal, difficulty }] }` | Tailored to job skills & identified resume gaps; avoids prohibited personal questions |
| **FR-AI-07** | **Candidate Profile Summarization** | `POST /api/v1/ai/candidate-summary` | `RECRUITER`, `ADMIN`, assigned `HM` | Scoped `candidate_id` (profile + experience + skills) | `{ headline, three_bullet_summary[], notable_projects[], suggested_focus_areas[] }` | Internal recruiter/HM view only — never mutates candidate profile |

## Non-Functional Guardrails for All AI Endpoints
- **Timeout:** `15 s` max per call (`XAI_TIMEOUT_MS`); returns `502 AI_PROVIDER_ERROR` gracefully on timeout.
- **Rate Limit:** `60` AI calls/hour/user (`RATE_LIMIT_AI_PER_HOUR`).
- **Sanitization:** Strip HTML/script tags from AI outputs before rendering in React UI (`XSS` protection).
- **No Sensitive Logging:** Log `request_id`, `feature_type`, `model_id`, `input_tokens`, `output_tokens`, `latency_ms`, and `status` only — **never raw resume prose**.
- **Bias & Fairness:** Prompts forbid scoring on gender, age, race, religion, marital status, nationality, or home address.
