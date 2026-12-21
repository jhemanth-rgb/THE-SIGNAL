# THE SIGNAL — Stage 1 Test & Verification Report

**Execution Date:** 2026-12-21  
**Environment:** Python 3.14.2, FastAPI 0.168.3, Pydantic 2.14.4, pytest 9.2.0, httpx 0.29.0  
**Dataset Version:** `2026.12.21-stage1`  
**Verified Snapshot SHA-256:** `8c4daf37d90d1933667ad9b63ef7648d8c1091fa53b5e2f40c04ced8697a02be`

---

## 1. Automated Test Execution Summary

Command executed in `apps/api/`:

```bash
./.venv/bin/pytest -v
```

**Observed Result:** **25 passed, 0 failed** in `0.32s` (`1 warning`: Starlette `TestClient` httpx deprecation notice).

---

## 2. Test Coverage Breakdown

### A. Endpoint & Schema Verification (`tests/test_endpoints.py` — 8 tests)
- `test_health_and_readiness_endpoints`: Verified `GET /health` (`200`, `"ok"`) and `GET /ready` (`200`, `"ready"`, `provenance_valid: true`, 64-char SHA-256 hash, `14` citations, `39` claims).
- `test_meta_endpoint_and_public_access`: Verified `GET /api/v1/meta` returns public metadata, `BLA 125085 / Revised 09/2022`, `8` chapters, `6` mechanism steps, `14` citations.
- `test_chapters_list_and_detail`: Verified `GET /api/v1/chapters` ordering (`prologue` → `epilogue`) and `GET /api/v1/chapters/chapter-04` hydrated citations.
- `test_mechanism_endpoint_covers_six_ordered_steps`: Verified `GET /api/v1/mechanism` returns steps `1..6` and explicit non-direct-destruction guardrail summary.
- `test_indications_distinguishes_approved_and_withdrawn_historical`: Verified `7` approved, `1` withdrawn historical (metastatic breast cancer, 2011 revocation), `1` investigational/biosimilar context, IV schedule, ~20d half-life, and `3` Boxed Warnings.
- `test_citations_and_glossary_endpoints`: Verified `14` citations (including `REF-MULLER-1998` with `PDB 1BJ1`, `PMID 9753694`) and `12` glossary terms.
- `test_signal_balance_simulation_endpoint`: Verified `POST /api/v1/simulation/signal-balance` reduces free VEGF-A / VEGFR-2 activation monotonically without reaching false zero and returns the educational disclaimer.
- `test_invalid_and_missing_identifiers_return_422_and_404`: Verified `404` for missing valid IDs, `422` for malformed/path-like IDs, `404` on `/admin`, `405` on `POST /api/v1/chapters`.

### B. Provenance & Negative Guardrail Tests (`tests/test_provenance_and_negative.py` — 12 tests)
- Verified real datasets pass validation.
- Negative test: missing `citation_id` raises `MISSING_CITATION`.
- Negative test: duplicate `citation_id` and duplicate `claim_id` raise `DUPLICATE_IDENTIFIER`.
- Negative test: `current_regulatory` claim without `applicable_label_version` or regulatory citation raises `MISSING_LABEL_VERSION` / `UNANCHORED_CURRENT_REGULATORY_CLAIM`.
- Negative test: `withdrawn_historical` indication without `regulatory_historical` citation raises `UNANCHORED_HISTORICAL_INDICATION` / `UNANCHORED_HISTORICAL_REGULATORY_CLAIM`.
- Negative test: unreferenced citation raises `UNUSED_CITATION`.
- Parametrized negative tests (5 cases): confirmed all 5 anti-misrepresentation rules (`DIRECT_TUMOUR_CELL_DESTRUCTION`, `GUARANTEED_TUMOUR_STARVATION`, `GUARANTEED_CLINICAL_OUTCOME`, `COMPLETE_VEGF_PATHWAY_INHIBITION`, `UNIVERSAL_VASCULAR_NORMALIZATION`) reject overclaiming sentences.
- Negative test: empty `citation_ids` and unexpected extra JSON fields fail Pydantic `ValidationError`.

### C. Snapshot Reproducibility & Security Tests (`tests/test_snapshot_and_security.py` — 5 tests)
- Verified two independent snapshot runs produce byte-for-byte identical JSON and identical SHA-256 hashes, matching `app/data/snapshot.v1.json`, while tampered snapshots fail `verify_snapshot_file`.
- Verified production mode disables `/docs` and `/openapi.json`, enforces strict CORS allowlist (no ACAO header for disallowed origins), and sets `nosniff`, `DENY`, `strict-origin-when-cross-origin`, and `X-Request-ID`.
- Verified production forbids wildcard `*` in `ALLOWED_ORIGINS`.
- Verified `413 PAYLOAD_TOO_LARGE` above `max_request_body_bytes` and `429 RATE_LIMIT_EXCEEDED` beyond `rate_limit_per_minute` (with `/health` exempt).
- Verified `/ready` and `/api/v1/meta` return `503` if the registry is unloaded.

---

## 3. Snapshot CLI Verification

```bash
./.venv/bin/python -m app.services.snapshot
./.venv/bin/python -m app.services.snapshot --verify
```

Both commands exited `0` and verified `apps/api/app/data/snapshot.v1.json`.
