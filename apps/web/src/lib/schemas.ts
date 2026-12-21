import { z } from "zod";

export const EpistemicTierSchema = z.enum([
  "established_fact",
  "lay_explanation",
  "visual_metaphor",
]);

export const RegulatoryScopeSchema = z.enum([
  "none",
  "current_regulatory",
  "historical_regulatory",
]);

export const SourceTypeSchema = z.enum([
  "regulatory_label",
  "regulatory_historical",
  "regulatory_assessment",
  "peer_reviewed_primary",
  "peer_reviewed_review",
]);

export const IndicationStatusSchema = z.enum([
  "approved",
  "withdrawn_historical",
  "investigational_context",
]);

export const ScientificClaimSchema = z.object({
  claim_id: z.string().regex(/^CLM-[A-Z0-9-]+$/),
  statement: z.string().min(12),
  epistemic_tier: EpistemicTierSchema,
  regulatory_scope: RegulatoryScopeSchema,
  applicable_label_version: z.string().nullable(),
  citation_ids: z.array(z.string()).min(1),
  is_boundary_statement: z.boolean(),
});

export const CitationRecordSchema = z.object({
  citation_id: z.string().regex(/^REF-[A-Z0-9-]+$/),
  title: z.string().min(4),
  authors_or_organization: z.string().min(2),
  publication_date: z.string().min(4),
  journal_or_authority: z.string().min(2),
  doi: z.string().nullable(),
  pmid: z.string().nullable(),
  pdb_id: z.string().nullable(),
  official_url: z.string().url(),
  source_type: SourceTypeSchema,
  label_version: z.string().nullable(),
  historical_context: z.string().nullable(),
  supported_claims: z.array(z.string()).min(1),
  access_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const CitationsDatasetSchema = z.object({
  schema_version: z.string().min(3),
  dataset_version: z.string().min(4),
  items: z.array(CitationRecordSchema).min(1),
});

export const ChapterRecordSchema = z.object({
  chapter_id: z.string().regex(/^[a-z0-9-]+$/),
  order: z.number().int().min(0),
  chapter_title: z.string().min(3),
  subtitle: z.string().min(4),
  narrative: z.string().min(20),
  plain_language_explanation: z.string().min(30),
  deep_science_explanation: z.string().min(30),
  visual_metaphor_note: z.string().min(12),
  claims: z.array(ScientificClaimSchema).min(1),
  citation_ids: z.array(z.string()).min(1),
  visual_direction: z.object({
    scene_type: z.string().min(2),
    stage_mode: z.string().min(2),
    actors: z.array(z.string()).min(1),
    palette_emphasis: z.string().min(2),
    scale_disclosure: z.string().min(8),
  }),
  interaction_specification: z.object({
    primary_interaction: z.string().min(6),
    secondary_controls: z.array(z.string()).min(1),
    keyboard_shortcut_hint: z.string().min(4),
    reduced_motion_behavior: z.string().min(8),
  }),
});

export const ChaptersDatasetSchema = z.object({
  schema_version: z.string().min(3),
  dataset_version: z.string().min(4),
  items: z.array(ChapterRecordSchema).min(1),
});

export const MechanismStepSchema = z.object({
  step_id: z.string().regex(/^mech-step-\d{2}$/),
  sequence_order: z.number().int().min(1).max(6),
  title: z.string().min(4),
  biological_actor: z.string().min(4),
  description: z.string().min(20),
  molecular_interaction: z.string().min(20),
  biological_consequence: z.string().min(20),
  epistemic_status: z.enum([
    "established_fact",
    "established_model_with_context",
    "simplified_lay_synthesis",
  ]),
  claims: z.array(ScientificClaimSchema).min(1),
  supporting_citations: z.array(z.string()).min(1),
  visual_representation_instructions: z.object({
    renderer: z.string().min(3),
    camera_focus: z.string().min(3),
    actor_states: z.record(z.string(), z.string()),
    animation_cue: z.string().min(6),
    fallback_svg_key: z.string().min(3),
  }),
  guardrail_disclaimer: z.string().min(12),
});

export const MechanismDatasetSchema = z.object({
  schema_version: z.string().min(3),
  dataset_version: z.string().min(4),
  guardrail_summary: z.string().min(20),
  steps: z.array(MechanismStepSchema).length(6),
});

export const IndicationRecordSchema = z.object({
  indication_id: z.string().regex(/^ind-[a-z0-9-]+$/),
  cancer_type: z.string().min(4),
  status: IndicationStatusSchema,
  regimen_summary: z.string().min(16),
  limitations_or_notes: z.string().nullable(),
  applicable_label_version: z.string().nullable(),
  historical_note: z.string().nullable(),
  claims: z.array(ScientificClaimSchema).min(1),
  citation_ids: z.array(z.string()).min(1),
});

export const IndicationsDatasetSchema = z.object({
  schema_version: z.string().min(3),
  dataset_version: z.string().min(4),
  applicable_label_version: z.string().min(4),
  administration_summary: z.object({
    route: z.string().min(8),
    infusion_schedule: z.array(z.string()).min(3),
    mean_half_life_days: z.number().int().min(1),
    half_life_range_days: z.string().min(4),
    citation_ids: z.array(z.string()).min(1),
  }),
  boxed_warnings: z
    .array(
      z.object({
        warning_id: z.string().regex(/^BW-[A-Z0-9-]+$/),
        title: z.string().min(4),
        summary: z.string().min(20),
        applicable_label_version: z.string().min(4),
        citation_ids: z.array(z.string()).min(1),
      })
    )
    .min(3),
  misconception_guardrails: z
    .array(
      z.object({
        guardrail_id: z.string().regex(/^GRD-[A-Z0-9-]+$/),
        misconception: z.string().min(10),
        evidence_correction: z.string().min(20),
        citation_ids: z.array(z.string()).min(1),
      })
    )
    .min(3),
  items: z.array(IndicationRecordSchema).min(1),
});

export const GlossaryRecordSchema = z.object({
  term_id: z.string().regex(/^[a-z0-9-]+$/),
  term: z.string().min(2),
  expanded_name: z.string().min(2),
  plain_definition: z.string().min(12),
  technical_definition: z.string().min(12),
  citation_ids: z.array(z.string()).min(1),
});

export const GlossaryDatasetSchema = z.object({
  schema_version: z.string().min(3),
  dataset_version: z.string().min(4),
  items: z.array(GlossaryRecordSchema).min(1),
});

export const ContentSnapshotSchema = z.object({
  snapshot_format: z.literal("the-signal-snapshot-v1"),
  api_version: z.literal("v1"),
  schema_version: z.string().min(3),
  dataset_version: z.string().min(4),
  applicable_fda_label: z.string().min(4),
  content_hash: z.string().regex(/^[a-f0-9]{64}$/),
  counts: z.record(z.string(), z.number().int().nonnegative()),
  payload: z.object({
    citations: CitationsDatasetSchema,
    chapters: ChaptersDatasetSchema,
    mechanism: MechanismDatasetSchema,
    indications: IndicationsDatasetSchema,
    glossary: GlossaryDatasetSchema,
  }),
});

// Live FastAPI endpoint response wrappers
export const ApiMetaResponseSchema = z.object({
  api_version: z.literal("v1"),
  schema_version: z.string(),
  dataset_version: z.string(),
  content_hash: z.string().regex(/^[a-f0-9]{64}$/),
  applicable_fda_label: z.string(),
  counts: z.record(z.string(), z.number().int().nonnegative()),
  provenance_verified: z.boolean(),
  public_access: z.boolean(),
});

export const ApiChaptersListResponseSchema = z.object({
  api_version: z.literal("v1"),
  dataset_version: z.string(),
  count: z.number().int().positive(),
  items: z.array(ChapterRecordSchema).min(1),
});

export const ApiMechanismResponseSchema = z.object({
  api_version: z.literal("v1"),
  dataset_version: z.string(),
  guardrail_summary: z.string(),
  count: z.number().int().positive(),
  steps: z.array(MechanismStepSchema).length(6),
});

export const ApiIndicationsResponseSchema = z.object({
  api_version: z.literal("v1"),
  dataset_version: z.string(),
  applicable_label_version: z.string(),
  administration_summary: IndicationsDatasetSchema.shape.administration_summary,
  boxed_warnings: IndicationsDatasetSchema.shape.boxed_warnings,
  misconception_guardrails: IndicationsDatasetSchema.shape.misconception_guardrails,
  counts_by_status: z.record(z.string(), z.number().int().nonnegative()),
  items: z.array(IndicationRecordSchema).min(1),
});

export const ApiCitationsListResponseSchema = z.object({
  api_version: z.literal("v1"),
  dataset_version: z.string(),
  count: z.number().int().positive(),
  items: z.array(CitationRecordSchema).min(1),
});

export const ApiGlossaryListResponseSchema = z.object({
  api_version: z.literal("v1"),
  dataset_version: z.string(),
  count: z.number().int().positive(),
  items: z.array(GlossaryRecordSchema).min(1),
});

export type ScientificClaim = z.infer<typeof ScientificClaimSchema>;
export type CitationRecord = z.infer<typeof CitationRecordSchema>;
export type ChapterRecord = z.infer<typeof ChapterRecordSchema>;
export type MechanismStepRecord = z.infer<typeof MechanismStepSchema>;
export type IndicationRecord = z.infer<typeof IndicationRecordSchema>;
export type GlossaryRecord = z.infer<typeof GlossaryRecordSchema>;
export type ContentSnapshot = z.infer<typeof ContentSnapshotSchema>;
