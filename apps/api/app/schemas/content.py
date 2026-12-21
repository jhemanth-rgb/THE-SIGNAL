"""Versioned Pydantic v2 schemas for THE SIGNAL scientific content API."""

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


EpistemicTier = Literal["established_fact", "lay_explanation", "visual_metaphor"]
RegulatoryScope = Literal["none", "current_regulatory", "historical_regulatory"]
SourceType = Literal[
    "regulatory_label",
    "regulatory_historical",
    "regulatory_assessment",
    "peer_reviewed_primary",
    "peer_reviewed_review",
]
IndicationStatus = Literal["approved", "withdrawn_historical", "investigational_context"]
MechanismEpistemicStatus = Literal[
    "established_fact",
    "established_model_with_context",
    "simplified_lay_synthesis",
]


class StrictBaseModel(BaseModel):
    """Base model forbidding unexpected fields in validated content payloads."""

    model_config = ConfigDict(extra="forbid", frozen=True)


class ScientificClaim(StrictBaseModel):
    claim_id: str = Field(..., min_length=4, max_length=64, pattern=r"^CLM-[A-Z0-9-]+$")
    statement: str = Field(..., min_length=12, max_length=1000)
    epistemic_tier: EpistemicTier
    regulatory_scope: RegulatoryScope
    applicable_label_version: str | None = Field(default=None, max_length=120)
    citation_ids: list[str] = Field(..., min_length=1)
    is_boundary_statement: bool = False


class CitationRecord(StrictBaseModel):
    citation_id: str = Field(..., min_length=4, max_length=64, pattern=r"^REF-[A-Z0-9-]+$")
    title: str = Field(..., min_length=4, max_length=400)
    authors_or_organization: str = Field(..., min_length=2, max_length=300)
    publication_date: str = Field(..., min_length=4, max_length=32)
    journal_or_authority: str = Field(..., min_length=2, max_length=240)
    doi: str | None = Field(default=None, max_length=120)
    pmid: str | None = Field(default=None, pattern=r"^\d+$", max_length=24)
    pdb_id: str | None = Field(default=None, pattern=r"^[A-Z0-9]{4}$")
    official_url: str = Field(..., pattern=r"^https://.+", max_length=500)
    source_type: SourceType
    label_version: str | None = Field(default=None, max_length=120)
    historical_context: str | None = Field(default=None, max_length=800)
    supported_claims: list[str] = Field(..., min_length=1)
    access_date: str = Field(..., pattern=r"^\d{4}-\d{2}-\d{2}$")


class CitationsDataset(StrictBaseModel):
    schema_version: str = Field(..., pattern=r"^\d+\.\d+\.\d+$")
    dataset_version: str = Field(..., min_length=4, max_length=64)
    items: list[CitationRecord] = Field(..., min_length=1)


class VisualDirection(StrictBaseModel):
    scene_type: str = Field(..., min_length=2, max_length=100)
    stage_mode: str = Field(..., min_length=2, max_length=100)
    actors: list[str] = Field(..., min_length=1)
    palette_emphasis: str = Field(..., min_length=2, max_length=100)
    scale_disclosure: str = Field(..., min_length=8, max_length=300)


class InteractionSpecification(StrictBaseModel):
    primary_interaction: str = Field(..., min_length=6, max_length=300)
    secondary_controls: list[str] = Field(..., min_length=1)
    keyboard_shortcut_hint: str = Field(..., min_length=4, max_length=200)
    reduced_motion_behavior: str = Field(..., min_length=8, max_length=300)


class ChapterRecord(StrictBaseModel):
    chapter_id: str = Field(..., min_length=3, max_length=64, pattern=r"^[a-z0-9-]+$")
    order: int = Field(..., ge=0, le=50)
    chapter_title: str = Field(..., min_length=3, max_length=160)
    subtitle: str = Field(..., min_length=4, max_length=240)
    narrative: str = Field(..., min_length=20, max_length=1200)
    plain_language_explanation: str = Field(..., min_length=30, max_length=2400)
    deep_science_explanation: str = Field(..., min_length=30, max_length=2400)
    visual_metaphor_note: str = Field(..., min_length=12, max_length=600)
    claims: list[ScientificClaim] = Field(..., min_length=1)
    citation_ids: list[str] = Field(..., min_length=1)
    visual_direction: VisualDirection
    interaction_specification: InteractionSpecification


class ChaptersDataset(StrictBaseModel):
    schema_version: str = Field(..., pattern=r"^\d+\.\d+\.\d+$")
    dataset_version: str = Field(..., min_length=4, max_length=64)
    items: list[ChapterRecord] = Field(..., min_length=1)


class MechanismVisualInstructions(StrictBaseModel):
    renderer: str = Field(..., min_length=3, max_length=100)
    camera_focus: str = Field(..., min_length=3, max_length=120)
    actor_states: dict[str, str] = Field(..., min_length=1)
    animation_cue: str = Field(..., min_length=6, max_length=300)
    fallback_svg_key: str = Field(..., min_length=3, max_length=100)


class MechanismStepRecord(StrictBaseModel):
    step_id: str = Field(..., min_length=4, max_length=64, pattern=r"^mech-step-\d{2}$")
    sequence_order: int = Field(..., ge=1, le=6)
    title: str = Field(..., min_length=4, max_length=160)
    biological_actor: str = Field(..., min_length=4, max_length=200)
    description: str = Field(..., min_length=20, max_length=1000)
    molecular_interaction: str = Field(..., min_length=20, max_length=1200)
    biological_consequence: str = Field(..., min_length=20, max_length=1200)
    epistemic_status: MechanismEpistemicStatus
    claims: list[ScientificClaim] = Field(..., min_length=1)
    supporting_citations: list[str] = Field(..., min_length=1)
    visual_representation_instructions: MechanismVisualInstructions
    guardrail_disclaimer: str = Field(..., min_length=12, max_length=400)


class MechanismDataset(StrictBaseModel):
    schema_version: str = Field(..., pattern=r"^\d+\.\d+\.\d+$")
    dataset_version: str = Field(..., min_length=4, max_length=64)
    guardrail_summary: str = Field(..., min_length=20, max_length=600)
    steps: list[MechanismStepRecord] = Field(..., min_length=6, max_length=6)


class AdministrationSummary(StrictBaseModel):
    route: str = Field(..., min_length=8, max_length=200)
    infusion_schedule: list[str] = Field(..., min_length=3)
    mean_half_life_days: int = Field(..., ge=1, le=100)
    half_life_range_days: str = Field(..., min_length=4, max_length=40)
    citation_ids: list[str] = Field(..., min_length=1)


class BoxedWarningRecord(StrictBaseModel):
    warning_id: str = Field(..., pattern=r"^BW-[A-Z0-9-]+$")
    title: str = Field(..., min_length=4, max_length=120)
    summary: str = Field(..., min_length=20, max_length=800)
    applicable_label_version: str = Field(..., min_length=4, max_length=120)
    citation_ids: list[str] = Field(..., min_length=1)


class MisconceptionGuardrail(StrictBaseModel):
    guardrail_id: str = Field(..., pattern=r"^GRD-[A-Z0-9-]+$")
    misconception: str = Field(..., min_length=10, max_length=300)
    evidence_correction: str = Field(..., min_length=20, max_length=600)
    citation_ids: list[str] = Field(..., min_length=1)


class IndicationRecord(StrictBaseModel):
    indication_id: str = Field(..., min_length=4, max_length=64, pattern=r"^ind-[a-z0-9-]+$")
    cancer_type: str = Field(..., min_length=4, max_length=180)
    status: IndicationStatus
    regimen_summary: str = Field(..., min_length=16, max_length=1000)
    limitations_or_notes: str | None = Field(default=None, max_length=600)
    applicable_label_version: str | None = Field(default=None, max_length=120)
    historical_note: str | None = Field(default=None, max_length=600)
    claims: list[ScientificClaim] = Field(..., min_length=1)
    citation_ids: list[str] = Field(..., min_length=1)


class IndicationsDataset(StrictBaseModel):
    schema_version: str = Field(..., pattern=r"^\d+\.\d+\.\d+$")
    dataset_version: str = Field(..., min_length=4, max_length=64)
    applicable_label_version: str = Field(..., min_length=4, max_length=120)
    administration_summary: AdministrationSummary
    boxed_warnings: list[BoxedWarningRecord] = Field(..., min_length=3)
    misconception_guardrails: list[MisconceptionGuardrail] = Field(..., min_length=3)
    items: list[IndicationRecord] = Field(..., min_length=1)


class GlossaryRecord(StrictBaseModel):
    term_id: str = Field(..., min_length=2, max_length=64, pattern=r"^[a-z0-9-]+$")
    term: str = Field(..., min_length=2, max_length=120)
    expanded_name: str = Field(..., min_length=2, max_length=200)
    plain_definition: str = Field(..., min_length=12, max_length=600)
    technical_definition: str = Field(..., min_length=12, max_length=800)
    citation_ids: list[str] = Field(..., min_length=1)


class GlossaryDataset(StrictBaseModel):
    schema_version: str = Field(..., pattern=r"^\d+\.\d+\.\d+$")
    dataset_version: str = Field(..., min_length=4, max_length=64)
    items: list[GlossaryRecord] = Field(..., min_length=1)


# --- API Response Models ---


class HealthResponse(StrictBaseModel):
    status: Literal["ok"]
    service: str
    version: str
    environment: str


class ReadinessResponse(StrictBaseModel):
    status: Literal["ready", "not_ready"]
    dataset_version: str
    content_hash: str
    provenance_valid: bool
    citation_count: int
    claim_count: int


class ApiMetaResponse(StrictBaseModel):
    api_version: str = "v1"
    schema_version: str
    dataset_version: str
    content_hash: str
    applicable_fda_label: str
    counts: dict[str, int]
    provenance_verified: bool
    public_access: bool = True


class ChaptersListResponse(StrictBaseModel):
    api_version: str = "v1"
    dataset_version: str
    count: int
    items: list[ChapterRecord]


class ChapterDetailResponse(StrictBaseModel):
    api_version: str = "v1"
    dataset_version: str
    item: ChapterRecord
    resolved_citations: list[CitationRecord]


class MechanismResponse(StrictBaseModel):
    api_version: str = "v1"
    dataset_version: str
    guardrail_summary: str
    count: int
    steps: list[MechanismStepRecord]


class IndicationsResponse(StrictBaseModel):
    api_version: str = "v1"
    dataset_version: str
    applicable_label_version: str
    administration_summary: AdministrationSummary
    boxed_warnings: list[BoxedWarningRecord]
    misconception_guardrails: list[MisconceptionGuardrail]
    counts_by_status: dict[str, int]
    items: list[IndicationRecord]


class CitationsListResponse(StrictBaseModel):
    api_version: str = "v1"
    dataset_version: str
    count: int
    items: list[CitationRecord]


class CitationDetailResponse(StrictBaseModel):
    api_version: str = "v1"
    dataset_version: str
    item: CitationRecord


class GlossaryListResponse(StrictBaseModel):
    api_version: str = "v1"
    dataset_version: str
    count: int
    items: list[GlossaryRecord]


class GlossaryDetailResponse(StrictBaseModel):
    api_version: str = "v1"
    dataset_version: str
    item: GlossaryRecord
    resolved_citations: list[CitationRecord]


class SignalBalanceRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    bevacizumab_pct: int = Field(..., ge=0, le=100)
    hypoxia_mode: Literal["normal", "tumour_excess"] = "tumour_excess"


class SignalBalanceResponse(StrictBaseModel):
    api_version: str = "v1"
    bevacizumab_pct: int
    hypoxia_mode: Literal["normal", "tumour_excess"]
    free_vegfa_index: float = Field(..., ge=0.0, le=1.0)
    vegfr2_activation_index: float = Field(..., ge=0.0, le=1.0)
    sprouting_drive_index: float = Field(..., ge=0.0, le=1.0)
    vessel_permeability_index: float = Field(..., ge=0.0, le=1.0)
    state_label: str
    normalization_window_note: str
    scientific_disclaimer: str
    citation_ids: list[str]


class SnapshotPayload(StrictBaseModel):
    citations: CitationsDataset
    chapters: ChaptersDataset
    mechanism: MechanismDataset
    indications: IndicationsDataset
    glossary: GlossaryDataset


class ContentSnapshot(StrictBaseModel):
    snapshot_format: str = "the-signal-snapshot-v1"
    api_version: str = "v1"
    schema_version: str
    dataset_version: str
    applicable_fda_label: str
    content_hash: str = Field(..., pattern=r"^[a-f0-9]{64}$")
    counts: dict[str, int]
    payload: SnapshotPayload
