"""Immutable scientific content registry and deterministic signal-balance simulation."""

import hashlib
import json
from dataclasses import dataclass
from pathlib import Path

from app.schemas.content import (
    ChapterRecord,
    ChaptersDataset,
    CitationRecord,
    CitationsDataset,
    GlossaryDataset,
    GlossaryRecord,
    IndicationRecord,
    IndicationsDataset,
    MechanismDataset,
    SignalBalanceRequest,
    SignalBalanceResponse,
)
from app.services.provenance import validate_scientific_datasets


@dataclass(frozen=True)
class ValidatedRegistry:
    """In-memory validated scientific knowledge store."""

    schema_version: str
    dataset_version: str
    applicable_fda_label: str
    content_hash: str
    counts: dict[str, int]
    citations: CitationsDataset
    chapters: ChaptersDataset
    mechanism: MechanismDataset
    indications: IndicationsDataset
    glossary: GlossaryDataset
    citation_by_id: dict[str, CitationRecord]
    chapter_by_id: dict[str, ChapterRecord]
    glossary_by_id: dict[str, GlossaryRecord]
    indication_by_id: dict[str, IndicationRecord]


def compute_canonical_content_hash(
    *,
    citations: CitationsDataset,
    chapters: ChaptersDataset,
    mechanism: MechanismDataset,
    indications: IndicationsDataset,
    glossary: GlossaryDataset,
) -> str:
    """Compute deterministic SHA-256 hash over canonicalized scientific payloads."""
    canonical_obj = {
        "citations": citations.model_dump(mode="json"),
        "chapters": chapters.model_dump(mode="json"),
        "mechanism": mechanism.model_dump(mode="json"),
        "indications": indications.model_dump(mode="json"),
        "glossary": glossary.model_dump(mode="json"),
    }
    serialized = json.dumps(
        canonical_obj, sort_keys=True, separators=(",", ":"), ensure_ascii=False
    )
    return hashlib.sha256(serialized.encode("utf-8")).hexdigest()


def _load_json(path: Path) -> object:
    with path.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def load_and_validate_registry(data_dir: Path) -> ValidatedRegistry:
    """Load all scientific JSON files, validate schemas, enforce provenance, and hash."""
    citations = CitationsDataset.model_validate(_load_json(data_dir / "citations.json"))
    chapters = ChaptersDataset.model_validate(_load_json(data_dir / "chapters.json"))
    mechanism = MechanismDataset.model_validate(_load_json(data_dir / "mechanism.json"))
    indications = IndicationsDataset.model_validate(_load_json(data_dir / "indications.json"))
    glossary = GlossaryDataset.model_validate(_load_json(data_dir / "glossary.json"))

    counts = validate_scientific_datasets(
        citations=citations,
        chapters=chapters,
        mechanism=mechanism,
        indications=indications,
        glossary=glossary,
    )

    content_hash = compute_canonical_content_hash(
        citations=citations,
        chapters=chapters,
        mechanism=mechanism,
        indications=indications,
        glossary=glossary,
    )

    ordered_chapters = sorted(chapters.items, key=lambda item: item.order)
    chapters_sorted = ChaptersDataset(
        schema_version=chapters.schema_version,
        dataset_version=chapters.dataset_version,
        items=ordered_chapters,
    )

    ordered_steps = sorted(mechanism.steps, key=lambda item: item.sequence_order)
    mechanism_sorted = MechanismDataset(
        schema_version=mechanism.schema_version,
        dataset_version=mechanism.dataset_version,
        guardrail_summary=mechanism.guardrail_summary,
        steps=ordered_steps,
    )

    return ValidatedRegistry(
        schema_version=citations.schema_version,
        dataset_version=citations.dataset_version,
        applicable_fda_label=indications.applicable_label_version,
        content_hash=content_hash,
        counts=counts,
        citations=citations,
        chapters=chapters_sorted,
        mechanism=mechanism_sorted,
        indications=indications,
        glossary=glossary,
        citation_by_id={item.citation_id: item for item in citations.items},
        chapter_by_id={item.chapter_id: item for item in ordered_chapters},
        glossary_by_id={item.term_id: item for item in glossary.items},
        indication_by_id={item.indication_id: item for item in indications.items},
    )


def evaluate_signal_balance(payload: SignalBalanceRequest) -> SignalBalanceResponse:
    """Compute bounded illustrative endothelial signalling indices from antibody saturation.

    NOTE: This models conceptual relative attenuation for educational storytelling only—not
    patient pharmacokinetics or clinical dose-response.
    """
    bev_fraction = payload.bevacizumab_pct / 100.0
    baseline_drive = 1.0 if payload.hypoxia_mode == "tumour_excess" else 0.35

    # Bound residual VEGF-A activity above zero (reflecting real biological complexity/redundancy)
    neutralization_factor = 1.0 - (0.85 * (bev_fraction**0.85))
    free_vegfa = round(max(0.05, min(1.0, baseline_drive * neutralization_factor)), 3)
    vegfr2_activation = round(max(0.06, min(1.0, (free_vegfa**1.1))), 3)
    sprouting_drive = round(max(0.05, min(1.0, 0.92 * vegfr2_activation + 0.04)), 3)
    permeability = round(max(0.08, min(1.0, 0.88 * vegfr2_activation + 0.07)), 3)

    if payload.hypoxia_mode == "normal":
        state_label = "Physiological Baseline"
        norm_note = (
            "Normal tissue maintains balanced VEGF-A signalling; systemic anti-VEGF exposure "
            "can still affect normal vessel maintenance and wound repair."
        )
    elif payload.bevacizumab_pct < 20:
        state_label = "Unchecked Tumour VEGF-A Excess"
        norm_note = (
            "High free VEGF-A drives continuous VEGFR-2 activation, disorganized sprouting, "
            "vessel leakiness, and elevated interstitial fluid pressure."
        )
    elif payload.bevacizumab_pct <= 70:
        state_label = "Transient Normalization Window (Illustrative)"
        norm_note = (
            "Partial VEGF-A neutralization dampens excessive receptor firing, illustrating how "
            "leaky vessels can transiently stabilize and lower back-pressure to aid partner drugs "
            "(context-dependent, not guaranteed in all tumours)."
        )
    else:
        state_label = "High VEGF-A Intercept"
        norm_note = (
            "Most accessible VEGF-A dimers are sterically capped, markedly reducing VEGFR-2 "
            "activation and new sprouting drive; residual or alternative pathways can still persist."
        )

    return SignalBalanceResponse(
        bevacizumab_pct=payload.bevacizumab_pct,
        hypoxia_mode=payload.hypoxia_mode,
        free_vegfa_index=free_vegfa,
        vegfr2_activation_index=vegfr2_activation,
        sprouting_drive_index=sprouting_drive,
        vessel_permeability_index=permeability,
        state_label=state_label,
        normalization_window_note=norm_note,
        scientific_disclaimer=(
            "Illustrative mechanistic model only (not clinical dosing). Bevacizumab interferes "
            "with VEGF-A signalling on endothelial cells; it does not directly destroy cancer "
            "cells or guarantee complete tumour starvation."
        ),
        citation_ids=["REF-FDA-PI", "REF-MULLER-1998", "REF-WILLETT-2004", "REF-JAIN-2005"],
    )
