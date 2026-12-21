"""Provenance validation, claim integrity, malformed data, and anti-misrepresentation tests."""

import copy
import json
from pathlib import Path

from pydantic import ValidationError
import pytest

from app.schemas.content import (
    ChaptersDataset,
    CitationsDataset,
    GlossaryDataset,
    IndicationsDataset,
    MechanismDataset,
)
from app.services.provenance import ProvenanceValidationError, validate_scientific_datasets
from app.services.registry import load_and_validate_registry


DATA_DIR = Path(__file__).resolve().parent.parent / "app" / "data"


def _load_raw_datasets() -> dict[str, dict]:
    return {
        name: json.loads((DATA_DIR / f"{name}.json").read_text(encoding="utf-8"))
        for name in ("citations", "chapters", "mechanism", "indications", "glossary")
    }


def _validate_raw(raw: dict[str, dict]) -> dict[str, int]:
    return validate_scientific_datasets(
        citations=CitationsDataset.model_validate(raw["citations"]),
        chapters=ChaptersDataset.model_validate(raw["chapters"]),
        mechanism=MechanismDataset.model_validate(raw["mechanism"]),
        indications=IndicationsDataset.model_validate(raw["indications"]),
        glossary=GlossaryDataset.model_validate(raw["glossary"]),
    )


def test_real_datasets_pass_provenance_validation() -> None:
    registry = load_and_validate_registry(DATA_DIR)
    assert registry.counts["citations"] == 14
    assert registry.counts["mechanism_steps"] == 6


def test_missing_citation_reference_fails_validation() -> None:
    raw = _load_raw_datasets()
    raw["chapters"]["items"][0]["claims"][0]["citation_ids"] = ["REF-DOES-NOT-EXIST"]
    with pytest.raises(ProvenanceValidationError) as exc_info:
        _validate_raw(raw)
    assert any(issue.code == "MISSING_CITATION" for issue in exc_info.value.issues)


def test_duplicate_identifiers_fail_validation() -> None:
    raw = _load_raw_datasets()
    dup_citation = copy.deepcopy(raw["citations"]["items"][0])
    raw["citations"]["items"].append(dup_citation)
    with pytest.raises(ProvenanceValidationError) as exc_info:
        _validate_raw(raw)
    assert any(issue.code == "DUPLICATE_IDENTIFIER" for issue in exc_info.value.issues)

    # Duplicate claim_id across chapters
    raw2 = _load_raw_datasets()
    raw2["chapters"]["items"][1]["claims"][0]["claim_id"] = raw2["chapters"]["items"][0]["claims"][0]["claim_id"]
    with pytest.raises(ProvenanceValidationError) as exc_info2:
        _validate_raw(raw2)
    assert any(issue.code == "DUPLICATE_IDENTIFIER" for issue in exc_info2.value.issues)


def test_current_regulatory_claim_requires_label_version_and_regulatory_source() -> None:
    raw = _load_raw_datasets()
    raw["chapters"]["items"][4]["claims"][0]["applicable_label_version"] = None
    with pytest.raises(ProvenanceValidationError) as exc_info:
        _validate_raw(raw)
    assert any(issue.code == "MISSING_LABEL_VERSION" for issue in exc_info.value.issues)

    raw2 = _load_raw_datasets()
    raw2["chapters"]["items"][4]["claims"][0]["citation_ids"] = ["REF-PRESTA-1997"]
    with pytest.raises(ProvenanceValidationError) as exc_info2:
        _validate_raw(raw2)
    assert any(
        issue.code == "UNANCHORED_CURRENT_REGULATORY_CLAIM" for issue in exc_info2.value.issues
    )


def test_historical_indication_requires_historical_source() -> None:
    raw = _load_raw_datasets()
    mbc = next(i for i in raw["indications"]["items"] if i["indication_id"] == "ind-mbc-withdrawn")
    mbc["citation_ids"] = ["REF-FDA-PI"]
    mbc["claims"][0]["citation_ids"] = ["REF-FDA-PI"]
    with pytest.raises(ProvenanceValidationError) as exc_info:
        _validate_raw(raw)
    codes = {issue.code for issue in exc_info.value.issues}
    assert "UNANCHORED_HISTORICAL_INDICATION" in codes
    assert "UNANCHORED_HISTORICAL_REGULATORY_CLAIM" in codes


def test_unused_orphan_citation_is_flagged() -> None:
    raw = _load_raw_datasets()
    extra = copy.deepcopy(raw["citations"]["items"][0])
    extra["citation_id"] = "REF-ORPHAN-999"
    raw["citations"]["items"].append(extra)
    with pytest.raises(ProvenanceValidationError) as exc_info:
        _validate_raw(raw)
    assert any(issue.code == "UNUSED_CITATION" for issue in exc_info.value.issues)


@pytest.mark.parametrize(
    ("bad_statement", "expected_rule"),
    [
        (
            "Bevacizumab directly kills cancer cells in solid tumours.",
            "DIRECT_TUMOUR_CELL_DESTRUCTION",
        ),
        (
            "Blocking VEGF-A guarantees complete tumour starvation across solid cancers.",
            "GUARANTEED_TUMOUR_STARVATION",
        ),
        (
            "This antibody therapy guarantees patient survival in colorectal cancer.",
            "GUARANTEED_CLINICAL_OUTCOME",
        ),
        (
            "Bevacizumab completely blocks all angiogenic signalling in tumour tissue.",
            "COMPLETE_VEGF_PATHWAY_INHIBITION",
        ),
        (
            "Bevacizumab always normalizes all tumour vessels in every treated tumour.",
            "UNIVERSAL_VASCULAR_NORMALIZATION",
        ),
    ],
)
def test_anti_misrepresentation_rules_reject_overclaims(
    bad_statement: str, expected_rule: str
) -> None:
    raw = _load_raw_datasets()
    raw["mechanism"]["steps"][5]["claims"][0]["statement"] = bad_statement
    with pytest.raises(ProvenanceValidationError) as exc_info:
        _validate_raw(raw)
    assert any(issue.code == expected_rule for issue in exc_info.value.issues)


def test_malformed_dataset_rejected_by_pydantic_schema() -> None:
    raw = _load_raw_datasets()
    raw["chapters"]["items"][0]["claims"][0]["citation_ids"] = []
    with pytest.raises(ValidationError):
        ChaptersDataset.model_validate(raw["chapters"])

    raw2 = _load_raw_datasets()
    raw2["citations"]["items"][0]["unexpected_field"] = "forbidden"
    with pytest.raises(ValidationError):
        CitationsDataset.model_validate(raw2["citations"])
