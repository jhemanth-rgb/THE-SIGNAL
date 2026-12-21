# THE SIGNAL — Scientific Content Schema Specification

**Document Status:** Stage 1 — Implemented & Validated  
**Schema Version:** `1.0.0` (`extra="forbid"`, immutable `frozen=True` Pydantic v2 models in `apps/api/app/schemas/content.py`)

---

## 1. Dataset Files (`apps/api/app/data/`)

| File | Root Pydantic Model | Purpose |
|---|---|---|
| `citations.json` | `CitationsDataset` | Authoritative regulatory & peer-reviewed source records (`REF-*`). |
| `chapters.json` | `ChaptersDataset` | Ordered editorial storytelling chapters (`prologue`–`epilogue`). |
| `mechanism.json` | `MechanismDataset` | 6-step VEGF-A / VEGFR-2 / Bevacizumab mechanism sequence. |
| `indications.json` | `IndicationsDataset` | Approved uses, withdrawn breast cancer history, IV dosing, Boxed Warnings, and guardrails. |
| `glossary.json` | `GlossaryDataset` | Plain-English and technical definitions linked to citations. |
| `snapshot.v1.json` | `ContentSnapshot` | Deterministic, SHA-256-verified static bundle for frontend fallback resilience. |

---

## 2. Core Record Contracts

### `ScientificClaim`
- `claim_id`: `^CLM-[A-Z0-9-]+$` (globally unique across all datasets)
- `statement`: Concise scientific assertion (`12..1000` chars)
- `epistemic_tier`: `"established_fact" | "lay_explanation" | "visual_metaphor"`
- `regulatory_scope`: `"none" | "current_regulatory" | "historical_regulatory"`
- `applicable_label_version`: Optional string; **mandatory** when `regulatory_scope == "current_regulatory"`
- `citation_ids`: Non-empty `list[str]` resolving to `citations.json`
- `is_boundary_statement`: Boolean marking explicit limitations or non-claims

### `CitationRecord`
- `citation_id`: `^REF-[A-Z0-9-]+$` (unique)
- `title`, `authors_or_organization`, `publication_date`, `journal_or_authority`
- `doi`, `pmid` (`^\d+$`), `pdb_id` (`^[A-Z0-9]{4}$`), `official_url` (`^https://.+`)
- `source_type`: `"regulatory_label" | "regulatory_historical" | "regulatory_assessment" | "peer_reviewed_primary" | "peer_reviewed_review"`
- `label_version`: Mandatory when `source_type == "regulatory_label"`
- `historical_context`: Mandatory when `source_type == "regulatory_historical"`
- `supported_claims`: Non-empty list of claims backed by this source
- `access_date`: `YYYY-MM-DD`

### `IndicationRecord`
- `indication_id`: `^ind-[a-z0-9-]+$`
- `status`: `"approved" | "withdrawn_historical" | "investigational_context"`
- `applicable_label_version`: Mandatory when `status == "approved"`
- `claims[]`, `citation_ids[]`, `regimen_summary`, `limitations_or_notes`, `historical_note`

### `ContentSnapshot` (`snapshot.v1.json`)
- `snapshot_format`: `"the-signal-snapshot-v1"`
- `api_version`: `"v1"`
- `schema_version`: `"1.0.0"`
- `dataset_version`: Shared version across all 5 source files (`2026.12.21-stage1`)
- `applicable_fda_label`: `"BLA 125085 / Revised 09/2022"`
- `content_hash`: 64-char SHA-256 hex digest over canonical sorted-key JSON of the 5 validated datasets
- `payload`: Exact nested object `{ citations, chapters, mechanism, indications, glossary }`
