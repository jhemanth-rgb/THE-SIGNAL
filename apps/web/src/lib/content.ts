import snapshotJson from "@/data/snapshot.v1.json";
import {
  ApiChaptersListResponseSchema,
  ApiCitationsListResponseSchema,
  ApiGlossaryListResponseSchema,
  ApiIndicationsResponseSchema,
  ApiMechanismResponseSchema,
  ApiMetaResponseSchema,
  ChapterRecord,
  CitationRecord,
  ContentSnapshot,
  ContentSnapshotSchema,
  GlossaryRecord,
  IndicationRecord,
  MechanismStepRecord,
} from "@/lib/schemas";

export type ContentSourceMode = "snapshot_fallback" | "live_api";

export interface SignalContentBundle {
  sourceMode: ContentSourceMode;
  datasetVersion: string;
  contentHash: string;
  applicableFdaLabel: string;
  chapters: ChapterRecord[];
  mechanismSteps: MechanismStepRecord[];
  mechanismGuardrailSummary: string;
  indications: IndicationRecord[];
  administrationSummary: ContentSnapshot["payload"]["indications"]["administration_summary"];
  boxedWarnings: ContentSnapshot["payload"]["indications"]["boxed_warnings"];
  misconceptionGuardrails: ContentSnapshot["payload"]["indications"]["misconception_guardrails"];
  citations: CitationRecord[];
  citationById: Record<string, CitationRecord>;
  glossary: GlossaryRecord[];
}

function validateCitationIntegrity(
  chapters: ChapterRecord[],
  steps: MechanismStepRecord[],
  indications: IndicationRecord[],
  glossary: GlossaryRecord[],
  citationById: Record<string, CitationRecord>
): boolean {
  for (const ch of chapters) {
    if (!ch.citation_ids.every((id) => Boolean(citationById[id]))) return false;
    for (const claim of ch.claims) {
      if (!claim.citation_ids.every((id) => Boolean(citationById[id]))) return false;
    }
  }
  for (const step of steps) {
    if (!step.supporting_citations.every((id) => Boolean(citationById[id]))) return false;
    for (const claim of step.claims) {
      if (!claim.citation_ids.every((id) => Boolean(citationById[id]))) return false;
    }
  }
  for (const ind of indications) {
    if (!ind.citation_ids.every((id) => Boolean(citationById[id]))) return false;
    for (const claim of ind.claims) {
      if (!claim.citation_ids.every((id) => Boolean(citationById[id]))) return false;
    }
  }
  for (const term of glossary) {
    if (!term.citation_ids.every((id) => Boolean(citationById[id]))) return false;
  }
  return true;
}

function toBundle(
  snapshot: ContentSnapshot,
  sourceMode: ContentSourceMode
): SignalContentBundle {
  const citations = snapshot.payload.citations.items;
  const citationById: Record<string, CitationRecord> = {};
  for (const item of citations) {
    citationById[item.citation_id] = item;
  }
  const chapters = [...snapshot.payload.chapters.items].sort((a, b) => a.order - b.order);
  const steps = [...snapshot.payload.mechanism.steps].sort(
    (a, b) => a.sequence_order - b.sequence_order
  );

  return {
    sourceMode,
    datasetVersion: snapshot.dataset_version,
    contentHash: snapshot.content_hash,
    applicableFdaLabel: snapshot.applicable_fda_label,
    chapters,
    mechanismSteps: steps,
    mechanismGuardrailSummary: snapshot.payload.mechanism.guardrail_summary,
    indications: snapshot.payload.indications.items,
    administrationSummary: snapshot.payload.indications.administration_summary,
    boxedWarnings: snapshot.payload.indications.boxed_warnings,
    misconceptionGuardrails: snapshot.payload.indications.misconception_guardrails,
    citations,
    citationById,
    glossary: snapshot.payload.glossary.items,
  };
}

/**
 * Loads and validates the Stage 1 local static snapshot synchronously.
 * Guarantees THE SIGNAL always renders verified science even with Railway offline.
 */
export function loadLocalSnapshotBundle(): SignalContentBundle {
  const validated = ContentSnapshotSchema.parse(snapshotJson);
  const bundle = toBundle(validated, "snapshot_fallback");
  const ok = validateCitationIntegrity(
    bundle.chapters,
    bundle.mechanismSteps,
    bundle.indications,
    bundle.glossary,
    bundle.citationById
  );
  if (!ok) {
    throw new Error("Bundled scientific snapshot failed citation referential integrity.");
  }
  return bundle;
}

async function fetchJsonWithTimeout(
  url: string,
  fetchFn: typeof fetch,
  timeoutMs: number
): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchFn(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} from ${url}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export interface LoadContentOptions {
  apiBaseUrl?: string;
  fetchFn?: typeof fetch;
  timeoutMs?: number;
}

/**
 * Attempts to hydrate fresh validated scientific content from the FastAPI backend.
 * Validates all payloads via Zod + citation integrity before accepting; falls back
 * silently and safely to the Stage 1 snapshot if API is absent, unreachable, or malformed.
 */
export async function loadSignalContent(
  options: LoadContentOptions = {}
): Promise<SignalContentBundle> {
  const baseline = loadLocalSnapshotBundle();
  const rawBaseUrl =
    options.apiBaseUrl ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
  const baseUrl = rawBaseUrl.trim().replace(/\/+$/, "");

  if (!baseUrl) {
    return baseline;
  }

  const fetchFn = options.fetchFn ?? fetch;
  const timeoutMs = options.timeoutMs ?? 2500;

  try {
    const [metaRaw, chaptersRaw, mechRaw, indRaw, citesRaw, glossRaw] =
      await Promise.all([
        fetchJsonWithTimeout(`${baseUrl}/api/v1/meta`, fetchFn, timeoutMs),
        fetchJsonWithTimeout(`${baseUrl}/api/v1/chapters`, fetchFn, timeoutMs),
        fetchJsonWithTimeout(`${baseUrl}/api/v1/mechanism`, fetchFn, timeoutMs),
        fetchJsonWithTimeout(`${baseUrl}/api/v1/indications`, fetchFn, timeoutMs),
        fetchJsonWithTimeout(`${baseUrl}/api/v1/citations`, fetchFn, timeoutMs),
        fetchJsonWithTimeout(`${baseUrl}/api/v1/glossary`, fetchFn, timeoutMs),
      ]);

    const meta = ApiMetaResponseSchema.parse(metaRaw);
    const chaptersRes = ApiChaptersListResponseSchema.parse(chaptersRaw);
    const mechRes = ApiMechanismResponseSchema.parse(mechRaw);
    const indRes = ApiIndicationsResponseSchema.parse(indRaw);
    const citesRes = ApiCitationsListResponseSchema.parse(citesRaw);
    const glossRes = ApiGlossaryListResponseSchema.parse(glossRaw);

    if (!meta.provenance_verified) {
      return baseline;
    }

    const citationById: Record<string, CitationRecord> = {};
    for (const item of citesRes.items) {
      citationById[item.citation_id] = item;
    }

    const chapters = [...chaptersRes.items].sort((a, b) => a.order - b.order);
    const steps = [...mechRes.steps].sort(
      (a, b) => a.sequence_order - b.sequence_order
    );

    const integrityOk = validateCitationIntegrity(
      chapters,
      steps,
      indRes.items,
      glossRes.items,
      citationById
    );
    if (!integrityOk) {
      return baseline;
    }

    return {
      sourceMode: "live_api",
      datasetVersion: meta.dataset_version,
      contentHash: meta.content_hash,
      applicableFdaLabel: meta.applicable_fda_label,
      chapters,
      mechanismSteps: steps,
      mechanismGuardrailSummary: mechRes.guardrail_summary,
      indications: indRes.items,
      administrationSummary: indRes.administration_summary,
      boxedWarnings: indRes.boxed_warnings,
      misconceptionGuardrails: indRes.misconception_guardrails,
      citations: citesRes.items,
      citationById,
      glossary: glossRes.items,
    };
  } catch {
    return baseline;
  }
}
