"""Claim-to-citation provenance and anti-misrepresentation validation."""

from dataclasses import dataclass
import re

from app.schemas.content import (
    ChaptersDataset,
    CitationRecord,
    CitationsDataset,
    GlossaryDataset,
    IndicationsDataset,
    MechanismDataset,
    ScientificClaim,
)


@dataclass(frozen=True)
class ProvenanceIssue:
    code: str
    location: str
    message: str


class ProvenanceValidationError(ValueError):
    """Raised when one or more scientific provenance or guardrail checks fail."""

    def __init__(self, issues: list[ProvenanceIssue]) -> None:
        self.issues = issues
        summary = "; ".join(f"[{issue.code}] {issue.location}: {issue.message}" for issue in issues)
        super().__init__(f"Scientific provenance validation failed ({len(issues)} issue(s)): {summary}")


# Patterns representing medically inaccurate or overreaching statements if stated affirmatively
_OVERCLAIM_RULES: list[tuple[str, re.Pattern[str], str]] = [
    (
        "DIRECT_TUMOUR_CELL_DESTRUCTION",
        re.compile(
            r"\b(directly\s+(kills?|destroys?|attacks?|poisons?)\s+(cancer|tumou?r)\s+cells|"
            r"cytotoxic\s+to\s+(cancer|tumou?r)\s+cells)\b",
            re.IGNORECASE,
        ),
        "Claim/text appears to assert direct tumour-cell destruction without clear negation/boundary framing.",
    ),
    (
        "GUARANTEED_TUMOUR_STARVATION",
        re.compile(
            r"\b(guarantees?\s+(complete\s+)?(tumou?r\s+)?starvation|"
            r"always\s+starves?\s+(the\s+)?tumou?rs?|"
            r"completely\s+starves?\s+and\s+(eradicat|wip)\w*)\b",
            re.IGNORECASE,
        ),
        "Claim/text appears to guarantee tumour starvation or eradication.",
    ),
    (
        "GUARANTEED_CLINICAL_OUTCOME",
        re.compile(
            r"\b(guarantees?\s+(patient\s+)?(survival|cure|remission)|"
            r"cures?\s+(all\s+)?cancer|always\s+shrinks?\s+tumou?rs?)\b",
            re.IGNORECASE,
        ),
        "Claim/text appears to guarantee clinical survival, cure, or tumour shrinkage.",
    ),
    (
        "COMPLETE_VEGF_PATHWAY_INHIBITION",
        re.compile(
            r"\b(completely\s+(eliminates?|blocks?)\s+all\s+(angiogenic|vegf)\s+signalling|"
            r"total\s+permanent\s+vegf\s+elimination)\b",
            re.IGNORECASE,
        ),
        "Claim/text appears to assert complete or permanent elimination of all VEGF/angiogenic pathways.",
    ),
    (
        "UNIVERSAL_VASCULAR_NORMALIZATION",
        re.compile(
            r"\b(always\s+normalizes?\s+all\s+(tumou?r\s+)?vessels|"
            r"permanent\s+vascular\s+normalization\s+in\s+every|"
            r"universal\s+vascular\s+normalization)\b",
            re.IGNORECASE,
        ),
        "Claim/text appears to present vascular normalization as a universal or permanent outcome.",
    ),
]

_BOUNDARY_NEGATION_PATTERN = re.compile(
    r"\b(not|never|does\s+not|do\s+not|without|rather\s+than|neither|nor|misconception|myth|"
    r"rarely|transient|context-dependent|non-universal)\b",
    re.IGNORECASE,
)


def _split_sentences(text: str) -> list[str]:
    return [segment.strip() for segment in re.split(r"(?<=[.!?])\s+", text) if segment.strip()]


def _check_text_for_misrepresentation(
    text: str, *, location: str, issues: list[ProvenanceIssue]
) -> None:
    for sentence in _split_sentences(text):
        for rule_code, pattern, description in _OVERCLAIM_RULES:
            if pattern.search(sentence) and not _BOUNDARY_NEGATION_PATTERN.search(sentence):
                issues.append(
                    ProvenanceIssue(
                        code=rule_code,
                        location=location,
                        message=f"{description} Offending sentence: '{sentence}'",
                    )
                )


def _check_unique_id(
    seen: set[str], value: str, *, id_kind: str, location: str, issues: list[ProvenanceIssue]
) -> None:
    if value in seen:
        issues.append(
            ProvenanceIssue(
                code="DUPLICATE_IDENTIFIER",
                location=location,
                message=f"Duplicate {id_kind} '{value}' detected.",
            )
        )
    seen.add(value)


def _check_citation_refs(
    citation_ids: list[str],
    citation_map: dict[str, CitationRecord],
    *,
    location: str,
    issues: list[ProvenanceIssue],
) -> None:
    if not citation_ids:
        issues.append(
            ProvenanceIssue(
                code="UNSUPPORTED_CLAIM",
                location=location,
                message="Record must reference at least one citation_id.",
            )
        )
        return
    for cid in citation_ids:
        if cid not in citation_map:
            issues.append(
                ProvenanceIssue(
                    code="MISSING_CITATION",
                    location=location,
                    message=f"Referenced citation_id '{cid}' does not exist in citations.json.",
                )
            )


def _validate_claim(
    claim: ScientificClaim,
    citation_map: dict[str, CitationRecord],
    seen_claim_ids: set[str],
    *,
    location: str,
    issues: list[ProvenanceIssue],
) -> None:
    _check_unique_id(
        seen_claim_ids, claim.claim_id, id_kind="claim_id", location=location, issues=issues
    )
    _check_citation_refs(claim.citation_ids, citation_map, location=location, issues=issues)

    resolved_sources = [citation_map[cid] for cid in claim.citation_ids if cid in citation_map]

    if claim.regulatory_scope == "current_regulatory":
        if not claim.applicable_label_version:
            issues.append(
                ProvenanceIssue(
                    code="MISSING_LABEL_VERSION",
                    location=location,
                    message="Current regulatory claim must specify applicable_label_version.",
                )
            )
        if not any(
            src.source_type in {"regulatory_label", "regulatory_assessment"} and src.label_version
            for src in resolved_sources
        ):
            issues.append(
                ProvenanceIssue(
                    code="UNANCHORED_CURRENT_REGULATORY_CLAIM",
                    location=location,
                    message="Current regulatory claim must cite a regulatory_label or regulatory_assessment source with a label_version.",
                )
            )

    if claim.regulatory_scope == "historical_regulatory":
        if not any(
            src.source_type == "regulatory_historical"
            or (src.source_type == "peer_reviewed_primary" and src.publication_date < "2010")
            for src in resolved_sources
        ):
            issues.append(
                ProvenanceIssue(
                    code="UNANCHORED_HISTORICAL_REGULATORY_CLAIM",
                    location=location,
                    message="Historical regulatory claim must cite an appropriate historical regulatory or foundational source.",
                )
            )

    _check_text_for_misrepresentation(claim.statement, location=location, issues=issues)


def validate_scientific_datasets(
    *,
    citations: CitationsDataset,
    chapters: ChaptersDataset,
    mechanism: MechanismDataset,
    indications: IndicationsDataset,
    glossary: GlossaryDataset,
) -> dict[str, int]:
    """Validate all datasets for schema consistency, citation provenance, and medical guardrails.

    Returns summary counts on success or raises ProvenanceValidationError on any failure.
    """
    issues: list[ProvenanceIssue] = []

    # 1. Check dataset version alignment across all 5 files
    versions = {
        citations.dataset_version,
        chapters.dataset_version,
        mechanism.dataset_version,
        indications.dataset_version,
        glossary.dataset_version,
    }
    if len(versions) != 1:
        issues.append(
            ProvenanceIssue(
                code="DATASET_VERSION_MISMATCH",
                location="datasets",
                message=f"All datasets must share a single dataset_version; found {sorted(versions)}.",
            )
        )

    # 2. Validate Citations and build lookup index
    citation_map: dict[str, CitationRecord] = {}
    for citation in citations.items:
        if citation.citation_id in citation_map:
            issues.append(
                ProvenanceIssue(
                    code="DUPLICATE_IDENTIFIER",
                    location=f"citations.{citation.citation_id}",
                    message=f"Duplicate citation_id '{citation.citation_id}'.",
                )
            )
            continue
        if citation.source_type == "regulatory_label" and not citation.label_version:
            issues.append(
                ProvenanceIssue(
                    code="MISSING_LABEL_VERSION",
                    location=f"citations.{citation.citation_id}",
                    message="regulatory_label citation must define label_version.",
                )
            )
        if citation.source_type == "regulatory_historical" and not citation.historical_context:
            issues.append(
                ProvenanceIssue(
                    code="MISSING_HISTORICAL_CONTEXT",
                    location=f"citations.{citation.citation_id}",
                    message="regulatory_historical citation must define historical_context.",
                )
            )
        citation_map[citation.citation_id] = citation

    seen_claim_ids: set[str] = set()
    referenced_citations: set[str] = set()

    # 3. Validate Chapters
    seen_chapter_ids: set[str] = set()
    seen_chapter_orders: set[int] = set()
    for chapter in chapters.items:
        loc = f"chapters.{chapter.chapter_id}"
        _check_unique_id(
            seen_chapter_ids, chapter.chapter_id, id_kind="chapter_id", location=loc, issues=issues
        )
        if chapter.order in seen_chapter_orders:
            issues.append(
                ProvenanceIssue(
                    code="DUPLICATE_IDENTIFIER",
                    location=loc,
                    message=f"Duplicate chapter order '{chapter.order}'.",
                )
            )
        seen_chapter_orders.add(chapter.order)
        _check_citation_refs(chapter.citation_ids, citation_map, location=loc, issues=issues)
        referenced_citations.update(chapter.citation_ids)

        for claim in chapter.claims:
            _validate_claim(
                claim,
                citation_map,
                seen_claim_ids,
                location=f"{loc}.claims.{claim.claim_id}",
                issues=issues,
            )
            referenced_citations.update(claim.citation_ids)

        for text_field, value in (
            ("narrative", chapter.narrative),
            ("plain_language_explanation", chapter.plain_language_explanation),
            ("deep_science_explanation", chapter.deep_science_explanation),
        ):
            _check_text_for_misrepresentation(
                value, location=f"{loc}.{text_field}", issues=issues
            )

    # 4. Validate Mechanism Steps (must be ordered 1..6)
    seen_step_ids: set[str] = set()
    seen_orders: set[int] = set()
    for step in mechanism.steps:
        loc = f"mechanism.{step.step_id}"
        _check_unique_id(
            seen_step_ids, step.step_id, id_kind="step_id", location=loc, issues=issues
        )
        if step.sequence_order in seen_orders:
            issues.append(
                ProvenanceIssue(
                    code="DUPLICATE_IDENTIFIER",
                    location=loc,
                    message=f"Duplicate mechanism sequence_order '{step.sequence_order}'.",
                )
            )
        seen_orders.add(step.sequence_order)
        _check_citation_refs(
            step.supporting_citations, citation_map, location=loc, issues=issues
        )
        referenced_citations.update(step.supporting_citations)

        for claim in step.claims:
            _validate_claim(
                claim,
                citation_map,
                seen_claim_ids,
                location=f"{loc}.claims.{claim.claim_id}",
                issues=issues,
            )
            referenced_citations.update(claim.citation_ids)

        for text_field, value in (
            ("description", step.description),
            ("molecular_interaction", step.molecular_interaction),
            ("biological_consequence", step.biological_consequence),
        ):
            _check_text_for_misrepresentation(
                value, location=f"{loc}.{text_field}", issues=issues
            )

    if seen_orders != {1, 2, 3, 4, 5, 6}:
        issues.append(
            ProvenanceIssue(
                code="INVALID_MECHANISM_SEQUENCE",
                location="mechanism",
                message=f"Mechanism steps must cover sequence orders 1..6; found {sorted(seen_orders)}.",
            )
        )

    # 5. Validate Indications, Administration, Boxed Warnings, and Misconception Guardrails
    _check_citation_refs(
        indications.administration_summary.citation_ids,
        citation_map,
        location="indications.administration_summary",
        issues=issues,
    )
    referenced_citations.update(indications.administration_summary.citation_ids)

    seen_warning_ids: set[str] = set()
    for warning in indications.boxed_warnings:
        loc = f"indications.boxed_warnings.{warning.warning_id}"
        _check_unique_id(
            seen_warning_ids, warning.warning_id, id_kind="warning_id", location=loc, issues=issues
        )
        _check_citation_refs(warning.citation_ids, citation_map, location=loc, issues=issues)
        referenced_citations.update(warning.citation_ids)

    seen_guardrail_ids: set[str] = set()
    for guardrail in indications.misconception_guardrails:
        loc = f"indications.misconception_guardrails.{guardrail.guardrail_id}"
        _check_unique_id(
            seen_guardrail_ids,
            guardrail.guardrail_id,
            id_kind="guardrail_id",
            location=loc,
            issues=issues,
        )
        _check_citation_refs(guardrail.citation_ids, citation_map, location=loc, issues=issues)
        referenced_citations.update(guardrail.citation_ids)
        _check_text_for_misrepresentation(
            guardrail.evidence_correction, location=loc, issues=issues
        )

    seen_indication_ids: set[str] = set()
    for ind in indications.items:
        loc = f"indications.{ind.indication_id}"
        _check_unique_id(
            seen_indication_ids,
            ind.indication_id,
            id_kind="indication_id",
            location=loc,
            issues=issues,
        )
        _check_citation_refs(ind.citation_ids, citation_map, location=loc, issues=issues)
        referenced_citations.update(ind.citation_ids)

        if ind.status == "approved" and not ind.applicable_label_version:
            issues.append(
                ProvenanceIssue(
                    code="MISSING_LABEL_VERSION",
                    location=loc,
                    message="Approved indication must specify applicable_label_version.",
                )
            )
        if ind.status == "withdrawn_historical":
            has_hist_ref = any(
                cid in citation_map and citation_map[cid].source_type == "regulatory_historical"
                for cid in ind.citation_ids
            )
            if not has_hist_ref:
                issues.append(
                    ProvenanceIssue(
                        code="UNANCHORED_HISTORICAL_INDICATION",
                        location=loc,
                        message="Withdrawn historical indication must cite a regulatory_historical source.",
                    )
                )

        for claim in ind.claims:
            _validate_claim(
                claim,
                citation_map,
                seen_claim_ids,
                location=f"{loc}.claims.{claim.claim_id}",
                issues=issues,
            )
            referenced_citations.update(claim.citation_ids)

        _check_text_for_misrepresentation(
            ind.regimen_summary, location=f"{loc}.regimen_summary", issues=issues
        )

    # 6. Validate Glossary Terms
    seen_term_ids: set[str] = set()
    for term in glossary.items:
        loc = f"glossary.{term.term_id}"
        _check_unique_id(
            seen_term_ids, term.term_id, id_kind="term_id", location=loc, issues=issues
        )
        _check_citation_refs(term.citation_ids, citation_map, location=loc, issues=issues)
        referenced_citations.update(term.citation_ids)
        _check_text_for_misrepresentation(
            term.plain_definition, location=f"{loc}.plain_definition", issues=issues
        )
        _check_text_for_misrepresentation(
            term.technical_definition, location=f"{loc}.technical_definition", issues=issues
        )

    # 7. Ensure no unused orphan citations exist
    unused_citations = sorted(set(citation_map.keys()) - referenced_citations)
    if unused_citations:
        issues.append(
            ProvenanceIssue(
                code="UNUSED_CITATION",
                location="citations",
                message=f"Citations defined but never referenced by any claim or entry: {unused_citations}",
            )
        )

    if issues:
        raise ProvenanceValidationError(issues)

    return {
        "citations": len(citations.items),
        "chapters": len(chapters.items),
        "mechanism_steps": len(mechanism.steps),
        "indications": len(indications.items),
        "glossary_terms": len(glossary.items),
        "claims": len(seen_claim_ids),
    }
