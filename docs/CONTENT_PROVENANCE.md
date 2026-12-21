# THE SIGNAL — Content Provenance & Medical Guardrail Enforcement

**Document Status:** Stage 1 — Enforced in Startup Lifespan, Snapshot CLI, and `pytest`  
**Validator Module:** `apps/api/app/services/provenance.py`

---

## 1. Provenance Verification Rules

Before the FastAPI server accepts requests or generates `snapshot.v1.json`, `validate_scientific_datasets()` enforces:

1. **Dataset Version Synchronization:** All five datasets (`citations`, `chapters`, `mechanism`, `indications`, `glossary`) must declare the exact same `dataset_version`.
2. **Global Identifier Uniqueness (`DUPLICATE_IDENTIFIER`):** Rejects duplicate `citation_id`, `chapter_id`, chapter `order`, `step_id`, mechanism `sequence_order`, `indication_id`, `warning_id`, `guardrail_id`, `term_id`, and globally across all `claim_id` values.
3. **Referential Integrity (`MISSING_CITATION` / `UNSUPPORTED_CLAIM`):** Every claim, chapter, mechanism step, indication, boxed warning, administration summary, misconception guardrail, and glossary entry must cite at least one existing `REF-*` record.
4. **Zero Orphan Citations (`UNUSED_CITATION`):** Every entry in `citations.json` must be actively referenced by the content registry.
5. **Current Regulatory Label Anchoring (`MISSING_LABEL_VERSION` / `UNANCHORED_CURRENT_REGULATORY_CLAIM`):** Any claim with `regulatory_scope == "current_regulatory"` (and any `approved` indication) must specify `applicable_label_version` (`BLA 125085 / Revised 09/2022`) and cite a `regulatory_label` or `regulatory_assessment` source bearing a `label_version`.
6. **Historical Regulatory Anchoring (`UNANCHORED_HISTORICAL_REGULATORY_CLAIM` / `UNANCHORED_HISTORICAL_INDICATION`):** Historical claims and `withdrawn_historical` indications (such as the 2008–2011 metastatic breast cancer withdrawal) must cite an appropriate `regulatory_historical` or historical primary source.

---

## 2. Anti-Misrepresentation Rules

All claim statements, chapter narratives/explanations, mechanism fields, indication summaries, guardrail corrections, and glossary definitions are scanned sentence-by-sentence against five overclaim patterns. Any unqualified positive match fails validation:

| Rule Code | Prevented Misrepresentation | Required Framing |
|---|---|---|
| `DIRECT_TUMOUR_CELL_DESTRUCTION` | Claiming bevacizumab directly kills/destroys tumour cells or acts as a direct cytotoxic agent | Must clearly state extracellular VEGF-A neutralization on endothelial signalling (`not` direct cell killing) |
| `GUARANTEED_TUMOUR_STARVATION` | Claiming guaranteed or complete tumour starvation/eradication | Must describe interference with tumour-associated angiogenesis without promising tumour starvation |
| `GUARANTEED_CLINICAL_OUTCOME` | Promising guaranteed survival, cure, or universal tumour shrinkage | Must anchor clinical outcomes to specific studied regimens and evidence boundaries |
| `COMPLETE_VEGF_PATHWAY_INHIBITION` | Claiming total or permanent elimination of all angiogenic/VEGF signalling | Must recognize redundant/alternative pathways and incomplete blockade |
| `UNIVERSAL_VASCULAR_NORMALIZATION` | Presenting vascular normalization as permanent or occurring in every patient/tumour | Must describe it as transient and context-dependent |

---

## 3. Deterministic Snapshot Reproducibility

`apps/api/app/services/snapshot.py` validates the entire registry first, computes a SHA-256 digest over canonicalized JSON (`sort_keys=True, separators=(",", ":")`), and omits wall-clock timestamps from the serialized bundle so repeated generations produce byte-for-byte identical output (`snapshot.v1.json`) for Stage 2 frontend fallback use.
