"""Versioned v1 public scientific content endpoints."""

from collections import Counter
from typing import Annotated

from fastapi import APIRouter, Depends, Path, Request

from app.core.exceptions import RegistryNotReadyError, ResourceNotFoundError
from app.schemas.content import (
    ApiMetaResponse,
    ChapterDetailResponse,
    ChaptersListResponse,
    CitationDetailResponse,
    CitationsListResponse,
    GlossaryDetailResponse,
    GlossaryListResponse,
    IndicationsResponse,
    MechanismResponse,
    SignalBalanceRequest,
    SignalBalanceResponse,
)
from app.services.registry import ValidatedRegistry, evaluate_signal_balance

router = APIRouter(prefix="/api/v1", tags=["v1-scientific-content"])


def get_registry(request: Request) -> ValidatedRegistry:
    registry: ValidatedRegistry | None = getattr(request.app.state, "registry", None)
    if registry is None:
        raise RegistryNotReadyError("Scientific registry is not loaded.")
    return registry


RegistryDep = Annotated[ValidatedRegistry, Depends(get_registry)]
SlugIdPath = Annotated[
    str,
    Path(
        min_length=2,
        max_length=64,
        pattern=r"^[a-z0-9-]+$",
        description="Lowercase alphanumeric hyphenated identifier.",
    ),
]
CitationIdPath = Annotated[
    str,
    Path(
        min_length=4,
        max_length=64,
        pattern=r"^REF-[A-Z0-9-]+$",
        description="Stable citation identifier (e.g. REF-FDA-PI).",
    ),
]


@router.get("/meta", response_model=ApiMetaResponse, summary="Scientific dataset metadata")
async def get_meta(registry: RegistryDep) -> ApiMetaResponse:
    return ApiMetaResponse(
        schema_version=registry.schema_version,
        dataset_version=registry.dataset_version,
        content_hash=registry.content_hash,
        applicable_fda_label=registry.applicable_fda_label,
        counts=registry.counts,
        provenance_verified=True,
        public_access=True,
    )


@router.get("/chapters", response_model=ChaptersListResponse, summary="List narrative chapters")
async def list_chapters(registry: RegistryDep) -> ChaptersListResponse:
    return ChaptersListResponse(
        dataset_version=registry.dataset_version,
        count=len(registry.chapters.items),
        items=registry.chapters.items,
    )


@router.get(
    "/chapters/{chapter_id}",
    response_model=ChapterDetailResponse,
    summary="Get a chapter and its resolved citations",
)
async def get_chapter(chapter_id: SlugIdPath, registry: RegistryDep) -> ChapterDetailResponse:
    chapter = registry.chapter_by_id.get(chapter_id)
    if chapter is None:
        raise ResourceNotFoundError("chapter", chapter_id)

    all_cids = list(dict.fromkeys(
        chapter.citation_ids + [cid for claim in chapter.claims for cid in claim.citation_ids]
    ))
    resolved = [registry.citation_by_id[cid] for cid in all_cids]
    return ChapterDetailResponse(
        dataset_version=registry.dataset_version,
        item=chapter,
        resolved_citations=resolved,
    )


@router.get(
    "/mechanism",
    response_model=MechanismResponse,
    summary="Get the 6-step Bevacizumab/VEGF-A mechanism sequence",
)
async def get_mechanism(registry: RegistryDep) -> MechanismResponse:
    return MechanismResponse(
        dataset_version=registry.dataset_version,
        guardrail_summary=registry.mechanism.guardrail_summary,
        count=len(registry.mechanism.steps),
        steps=registry.mechanism.steps,
    )


@router.get(
    "/indications",
    response_model=IndicationsResponse,
    summary="Get clinical indications, administration, boxed warnings, and guardrails",
)
async def get_indications(registry: RegistryDep) -> IndicationsResponse:
    status_counts = dict(Counter(item.status for item in registry.indications.items))
    return IndicationsResponse(
        dataset_version=registry.dataset_version,
        applicable_label_version=registry.indications.applicable_label_version,
        administration_summary=registry.indications.administration_summary,
        boxed_warnings=registry.indications.boxed_warnings,
        misconception_guardrails=registry.indications.misconception_guardrails,
        counts_by_status=status_counts,
        items=registry.indications.items,
    )


@router.get("/citations", response_model=CitationsListResponse, summary="List verified citations")
async def list_citations(registry: RegistryDep) -> CitationsListResponse:
    return CitationsListResponse(
        dataset_version=registry.dataset_version,
        count=len(registry.citations.items),
        items=registry.citations.items,
    )


@router.get(
    "/citations/{citation_id}",
    response_model=CitationDetailResponse,
    summary="Get a specific citation by ID",
)
async def get_citation(citation_id: CitationIdPath, registry: RegistryDep) -> CitationDetailResponse:
    citation = registry.citation_by_id.get(citation_id)
    if citation is None:
        raise ResourceNotFoundError("citation", citation_id)
    return CitationDetailResponse(
        dataset_version=registry.dataset_version,
        item=citation,
    )


@router.get("/glossary", response_model=GlossaryListResponse, summary="List glossary terms")
async def list_glossary(registry: RegistryDep) -> GlossaryListResponse:
    return GlossaryListResponse(
        dataset_version=registry.dataset_version,
        count=len(registry.glossary.items),
        items=registry.glossary.items,
    )


@router.get(
    "/glossary/{term_id}",
    response_model=GlossaryDetailResponse,
    summary="Get a glossary term and its citations",
)
async def get_glossary_term(term_id: SlugIdPath, registry: RegistryDep) -> GlossaryDetailResponse:
    term = registry.glossary_by_id.get(term_id)
    if term is None:
        raise ResourceNotFoundError("glossary term", term_id)
    resolved = [registry.citation_by_id[cid] for cid in term.citation_ids]
    return GlossaryDetailResponse(
        dataset_version=registry.dataset_version,
        item=term,
        resolved_citations=resolved,
    )


@router.post(
    "/simulation/signal-balance",
    response_model=SignalBalanceResponse,
    summary="Evaluate deterministic educational signal-balance indices",
)
async def simulate_signal_balance(
    payload: SignalBalanceRequest,
    registry: RegistryDep,  # ensures registry is validated before serving
) -> SignalBalanceResponse:
    _ = registry
    return evaluate_signal_balance(payload)
