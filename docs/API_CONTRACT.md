# THE SIGNAL — API Contract (v1)

**Document Status:** Stage 1 — Implemented & Verified  
**Service:** `apps/api` (FastAPI + Pydantic v2)  
**Access Model:** Strictly public, read-only scientific content (+ deterministic educational simulation). No sign-in, authentication, or admin routes.

---

## 1. Base Conventions

- **Content-Type:** `application/json; charset=utf-8`
- **CORS:** Strict origin allowlist via `ALLOWED_ORIGINS` (`allow_credentials=False`, methods `GET`, `POST`, `OPTIONS`). Wildcard `*` is rejected in `production`.
- **Security Headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `X-Request-ID`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`.
- **Rate Limiting & Payload Bounds:** Sliding-window per-IP limit (`RATE_LIMIT_PER_MINUTE`, default `120/min`; `/health` and `/ready` exempt) and max body limit (`MAX_REQUEST_BODY_BYTES`, default `16384` bytes).
- **Path Validation:**
  - `{chapter_id}` / `{term_id}`: `^[a-z0-9-]+$` (`2..64` chars)
  - `{citation_id}`: `^REF-[A-Z0-9-]+$` (`4..64` chars)
  - Malformed paths return `422` (`VALIDATION_ERROR`); missing valid IDs return `404` (`RESOURCE_NOT_FOUND`).

---

## 2. Endpoints

### `GET /health`
- **Purpose:** Liveness probe for Railway/container orchestration.
- **200 Response (`HealthResponse`):** `{ status: "ok", service, version, environment }`.

### `GET /ready`
- **Purpose:** Readiness probe confirming scientific datasets passed Pydantic + provenance validation.
- **200 Response (`ReadinessResponse`):** `{ status: "ready", dataset_version, content_hash, provenance_valid: true, citation_count, claim_count }`.
- **503 Response:** `{ status: "not_ready", ... }` when registry is unloaded.

### `GET /api/v1/meta`
- **Purpose:** Dataset version, SHA-256 content hash, FDA label anchor (`BLA 125085 / Revised 09/2022`), counts, and `public_access: true`.

### `GET /api/v1/chapters`
- **Purpose:** Ordered list (`0..7`) of all 8 narrative chapters (`prologue`, `chapter-01` .. `chapter-06`, `epilogue`) with `narrative`, `plain_language_explanation`, `deep_science_explanation`, `visual_metaphor_note`, `claims[]`, `citation_ids[]`, `visual_direction`, and `interaction_specification`.

### `GET /api/v1/chapters/{chapter_id}`
- **Purpose:** Single chapter plus `resolved_citations[]` hydrated from `citations.json`.

### `GET /api/v1/mechanism`
- **Purpose:** Returns `guardrail_summary` and the 6 ordered `MechanismStepRecord` objects (`mech-step-01` .. `mech-step-06`) with `biological_actor`, `description`, `molecular_interaction`, `biological_consequence`, `epistemic_status`, `claims[]`, `supporting_citations[]`, `visual_representation_instructions`, and `guardrail_disclaimer`.

### `GET /api/v1/indications`
- **Purpose:** Returns `applicable_label_version`, `administration_summary` (IV 90/60/30 min, ~20-day mean half-life), `boxed_warnings[]`, `misconception_guardrails[]`, `counts_by_status` (`approved: 7`, `withdrawn_historical: 1`, `investigational_context: 1`), and `items[]`.

### `GET /api/v1/citations` & `GET /api/v1/citations/{citation_id}`
- **Purpose:** Full verified bibliography or single citation detail (`PMID`, `DOI`, `PDB ID`, `source_type`, `label_version`, `historical_context`, `supported_claims[]`, `official_url`, `access_date`).

### `GET /api/v1/glossary` & `GET /api/v1/glossary/{term_id}`
- **Purpose:** Plain-language + technical glossary definitions with resolved citations.

### `POST /api/v1/simulation/signal-balance`
- **Request (`SignalBalanceRequest`):** `{ "bevacizumab_pct": 0..100, "hypoxia_mode": "normal" | "tumour_excess" }`.
- **200 Response (`SignalBalanceResponse`):** Bounded illustrative relative indices (`free_vegfa_index`, `vegfr2_activation_index`, `sprouting_drive_index`, `vessel_permeability_index`), `state_label`, `normalization_window_note`, `scientific_disclaimer`, and `citation_ids[]`.

---

## 3. Centralized Error Format

All `4xx` / `5xx` errors return a uniform JSON envelope without stack traces or filesystem paths:

```json
{
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "Requested chapter was not found.",
    "request_id": "uuid"
  }
}
```
