"use client";

import { useState } from "react";
import { SignalContentBundle } from "@/lib/content";
import { CitationRecord, IndicationRecord } from "@/lib/schemas";
import { ReadingDepth } from "@/components/TopNavBar";

interface ClinicalRealitySectionProps {
  bundle: SignalContentBundle;
  readingDepth: ReadingDepth;
  onSelectCitation: (citation: CitationRecord) => void;
}

const STATUS_BADGE: Record<
  IndicationRecord["status"],
  { label: string; style: string }
> = {
  approved: {
    label: "FDA-Approved",
    style: "border-[#0E6B63]/30 bg-[#0E6B63]/10 text-[#0B554E]",
  },
  withdrawn_historical: {
    label: "Historical — Revoked 2011",
    style: "border-[#C83E3B]/40 bg-[#C83E3B]/10 text-[#9B2320]",
  },
  investigational_context: {
    label: "Biosimilar & Pathway Context",
    style: "border-[#4A5565]/30 bg-[#4A5565]/10 text-[#333B47]",
  },
};

export function ClinicalRealitySection({
  bundle,
  readingDepth,
  onSelectCitation,
}: ClinicalRealitySectionProps) {
  const chapter6 = bundle.chapters.find((c) => c.chapter_id === "chapter-06");
  const [filter, setFilter] = useState<"all" | IndicationRecord["status"]>("all");

  if (!chapter6) return null;

  const filteredIndications =
    filter === "all"
      ? bundle.indications
      : bundle.indications.filter((item) => item.status === filter);

  return (
    <section
      id="chapter-06"
      aria-labelledby="chapter-06-heading"
      className="stone-surface border-y border-[var(--bg-hairline-stone)] bg-[var(--bg-stone)] py-16 text-[var(--text-ink)] sm:py-24"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-12">
        {/* Section Header */}
        <div className="grid grid-cols-1 gap-8 border-b border-[var(--bg-hairline-stone)] pb-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono-specimen text-xs uppercase tracking-[0.14em] text-[#0B5D78]">
              Chapter 06 · Clinical Evidence & Boundaries
            </p>
            <h2
              id="chapter-06-heading"
              className="font-display mt-3 text-[clamp(2rem,3.8vw,3.4rem)] leading-[1.08] tracking-[-0.02em] text-[var(--text-ink)]"
            >
              {chapter6.chapter_title}
            </h2>
            <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-[var(--text-graphite)] sm:text-[1.0625rem]">
              {readingDepth === "deep"
                ? chapter6.deep_science_explanation
                : chapter6.plain_language_explanation}
            </p>
          </div>

          {/* IV Administration & Pharmacokinetics Summary */}
          <div className="rounded-xl border border-[var(--bg-hairline-stone)] bg-[var(--bg-stone-card)] p-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-specimen text-[11px] uppercase tracking-[0.1em] text-[#0B5D78]">
                Intravenous Administration
              </span>
              <span className="font-mono-specimen text-[11px] text-[var(--text-graphite)]">
                {bundle.applicableFdaLabel}
              </span>
            </div>
            <p className="mt-3 text-sm font-medium text-[var(--text-ink)]">
              {bundle.administrationSummary.route}
            </p>
            <ul className="mt-3 space-y-1.5 text-sm text-[var(--text-graphite)]">
              {bundle.administrationSummary.infusion_schedule.map((line) => (
                <li key={line} className="flex gap-2">
                  <span aria-hidden="true" className="text-[#0B5D78]">
                    ·
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <p className="font-mono-specimen mt-4 border-t border-[var(--bg-hairline-stone)] pt-3 text-xs text-[var(--text-ink)]">
              Mean half-life: ~{bundle.administrationSummary.mean_half_life_days} days (range{" "}
              {bundle.administrationSummary.half_life_range_days})
            </p>
          </div>
        </div>

        {/* Misconception Guardrails */}
        <div className="mt-10">
          <h3 className="font-mono-specimen text-xs uppercase tracking-[0.12em] text-[var(--text-graphite)]">
            What Bevacizumab Does Not Do — Evidence Guardrails
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {bundle.misconceptionGuardrails.map((guardrail) => (
              <article
                key={guardrail.guardrail_id}
                className="rounded-lg border border-[var(--bg-hairline-stone)] bg-[var(--bg-stone-card)] p-5"
              >
                <p className="font-mono-specimen text-[10px] uppercase tracking-[0.08em] text-[#9B2320]">
                  Common Misconception
                </p>
                <p className="mt-1 text-sm font-semibold text-[var(--text-ink)]">
                  “{guardrail.misconception}”
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-graphite)]">
                  {guardrail.evidence_correction}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {guardrail.citation_ids.map((cid) => {
                    const cite = bundle.citationById[cid];
                    if (!cite) return null;
                    return (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => onSelectCitation(cite)}
                        className="font-mono-specimen min-h-[30px] rounded border border-[var(--bg-hairline-stone)] px-2 py-0.5 text-[10px] text-[var(--text-graphite)] transition hover:border-[#0B5D78] hover:text-[var(--text-ink)]"
                      >
                        {cid}
                      </button>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Indications Matrix (Distinguishing Approved vs Historical Withdrawn) */}
        <div className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-mono-specimen text-xs uppercase tracking-[0.12em] text-[var(--text-graphite)]">
                Regulatory Indications & Historical Distinction
              </h3>
              <p className="mt-1 text-sm text-[var(--text-graphite)]">
                Approved oncology settings ({bundle.applicableFdaLabel}) shown separately from the 2011 withdrawn breast cancer indication.
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter indications by regulatory status"
              className="flex flex-wrap gap-1.5"
            >
              {(
                [
                  ["all", "All (9)"],
                  ["approved", "FDA-Approved (7)"],
                  ["withdrawn_historical", "Withdrawn (1)"],
                  ["investigational_context", "Context (1)"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={filter === value}
                  onClick={() => setFilter(value)}
                  className={`min-h-[36px] rounded border px-3 text-xs font-medium transition ${
                    filter === value
                      ? "border-[var(--text-ink)] bg-[var(--text-ink)] text-[var(--bg-stone)]"
                      : "border-[var(--bg-hairline-stone)] bg-[var(--bg-stone-card)] text-[var(--text-graphite)] hover:border-[var(--text-ink)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredIndications.map((item) => {
              const badge = STATUS_BADGE[item.status];
              return (
                <article
                  key={item.indication_id}
                  className="flex flex-col justify-between rounded-lg border border-[var(--bg-hairline-stone)] bg-[var(--bg-stone-card)] p-5"
                >
                  <div>
                    <span
                      className={`font-mono-specimen inline-block rounded border px-2 py-0.5 text-[10px] uppercase tracking-[0.06em] ${badge.style}`}
                    >
                      {badge.label}
                    </span>
                    <h4 className="mt-3 text-base font-semibold text-[var(--text-ink)]">
                      {item.cancer_type}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-graphite)]">
                      {item.regimen_summary}
                    </p>
                    {item.limitations_or_notes && (
                      <p className="mt-2 border-l-2 border-[var(--bg-hairline-stone)] pl-3 text-xs leading-relaxed text-[var(--text-graphite)]">
                        {item.limitations_or_notes}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--bg-hairline-stone)] pt-3">
                    <span className="font-mono-specimen text-[10px] text-[var(--text-graphite)]">
                      {item.applicable_label_version ?? "Historical regulatory record"}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {item.citation_ids.map((cid) => {
                        const cite = bundle.citationById[cid];
                        if (!cite) return null;
                        return (
                          <button
                            key={cid}
                            type="button"
                            onClick={() => onSelectCitation(cite)}
                            className="font-mono-specimen min-h-[30px] rounded border border-[var(--bg-hairline-stone)] px-2 py-0.5 text-[10px] text-[var(--text-ink)] transition hover:border-[#0B5D78]"
                          >
                            {cid}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* FDA Boxed Warnings */}
        <div className="mt-12 rounded-xl border border-[#C83E3B]/35 bg-[#FAF4F2] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-mono-specimen text-xs font-semibold uppercase tracking-[0.12em] text-[#9B2320]">
              FDA Boxed Warning Highlights ({bundle.applicableFdaLabel})
            </h3>
            <span className="text-xs text-[var(--text-graphite)]">
              Educational summary only — not medical advice
            </span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {bundle.boxedWarnings.map((warn) => (
              <div key={warn.warning_id} className="space-y-1.5">
                <h4 className="text-sm font-semibold text-[var(--text-ink)]">
                  {warn.title}
                </h4>
                <p className="text-sm leading-relaxed text-[var(--text-graphite)]">
                  {warn.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
