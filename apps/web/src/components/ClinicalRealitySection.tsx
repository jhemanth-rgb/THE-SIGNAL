"use client";

import { useState } from "react";
import { GlossaryProse } from "@/components/GlossaryProse";
import { ReadingDepth } from "@/components/TopNavBar";
import { SignalContentBundle } from "@/lib/content";
import { CitationRecord, IndicationRecord } from "@/lib/schemas";

interface ClinicalRealitySectionProps {
  bundle: SignalContentBundle;
  readingDepth: ReadingDepth;
  onSelectCitation: (citation: CitationRecord) => void;
  onOpenGlossaryTerm?: (termId: string) => void;
}

const PLAIN_INDICATION_COPY: Record<
  string,
  { title: string; summary: string; note?: string }
> = {
  "ind-mcrc": {
    title: "Colorectal Cancer That Has Spread (mCRC)",
    summary:
      "Cancer that began in the colon or rectum and has spread to other parts of the body. Given alongside intravenous chemotherapy; not approved to prevent recurrence after early-stage colon surgery alone.",
    note: "First approved in 2004, establishing anti-VEGF therapy as an approved cancer strategy.",
  },
  "ind-nsclc": {
    title: "Non-Small Cell Lung Cancer (Non-Squamous NSCLC)",
    summary:
      "A major group of lung cancers (non-small cell lung cancer). Restricted strictly to the non-squamous subtype with paired chemotherapy—never used in squamous lung cancer due to severe risk of coughing up blood (hemoptysis).",
  },
  "ind-gbm": {
    title: "Returning Adult Brain Tumour (Recurrent Glioblastoma)",
    summary:
      "An aggressive brain cancer that has returned after earlier treatment, approved for adults as a single medicine rather than first-step treatment.",
  },
  "ind-mrcc": {
    title: "Kidney Cancer That Has Spread (mRCC)",
    summary:
      "Kidney cancer that has spread beyond the kidney, paired with an immune protein medicine (interferon alfa).",
  },
  "ind-cervical": {
    title: "Persistent, Returning, or Spread Cervical Cancer",
    summary:
      "Cancer of the cervix that persists, returns, or has spread, given together with paired chemotherapy medicines.",
  },
  "ind-ovarian": {
    title: "Ovarian, Fallopian Tube, or Abdominal-Lining Cancer",
    summary:
      "Advanced or returning cancer of the ovary, fallopian tube, or abdominal lining (peritoneum), given with chemotherapy and sometimes continued afterward—always honoring ≥28-day surgical healing waits.",
  },
  "ind-hcc": {
    title: "Main Form of Liver Cancer (Hepatocellular Carcinoma, HCC)",
    summary:
      "The most common primary form of liver cancer, when surgery cannot remove it (unresectable) or it has spread, paired with an immunotherapy medicine (atezolizumab) as initial systemic therapy.",
  },
  "ind-mbc-withdrawn": {
    title: "HER2-Negative Metastatic Breast Cancer (Withdrawn 2011)",
    summary:
      "Previously granted conditional FDA Accelerated Approval in 2008 with paclitaxel, then revoked in November 2011 after larger follow-up studies did not confirm longer overall survival relative to serious adverse risks.",
    note: "Not an active FDA-approved indication—included to show that biological rationale must pass clinical evidence gates.",
  },
  "ind-biosimilar-context": {
    title: "Related Biosimilars & Vision Medicine Lineage",
    summary:
      "Approved follow-on versions (biosimilars) work through the exact same VEGF-A intercept. Separately, VEGF-A biology led to eye-specific medicines for wet age-related macular degeneration (Avastin itself is labeled only for intravenous oncology care).",
  },
};

const PLAIN_WARNING_COPY: Record<string, { title: string; summary: string }> = {
  "BW-GI-PERF": {
    title: "Stomach or Bowel Tears (Gastrointestinal Perforations)",
    summary:
      "A serious, sometimes fatal hole or tear through the wall of the stomach or intestine occurred in 0.3% to 3% of patients in studies. Treatment must stop permanently if this develops.",
  },
  "BW-WOUND": {
    title: "Surgery & Wound Reopening (Wound Dehiscence)",
    summary:
      "Because normal tissue repair needs VEGF-A to grow healing blood vessels, surgical incisions can heal slowly or reopen (wound dehiscence). Pause at least 28 days before planned surgery and wait at least 28 days after surgery until the wound is completely healed.",
  },
  "BW-HEMORRHAGE": {
    title: "Severe Bleeding & Coughing Up Blood (Hemoptysis)",
    summary:
      "Raises risk of serious or fatal bleeding, including coughing up blood (hemoptysis), digestive bleeding, or brain bleeding. Do not give to patients with serious bleeding or recent significant coughing up of blood.",
  },
};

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
  onOpenGlossaryTerm,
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
      className="stone-surface border-y border-[var(--bg-hairline-stone)] bg-[var(--bg-stone)] text-[var(--text-ink)]"
    >
      {/* Perspective Transition Banner: Mechanism -> Clinical Reality */}
      <div className="border-b border-[var(--bg-hairline-stone)] bg-[#E9E3D7] py-4">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2 px-4 sm:px-6 lg:px-12">
          <span className="font-mono-specimen text-[11px] uppercase tracking-[0.12em] text-[#0B5D78]">
            Perspective Shift · Biological Mechanism → Clinical Application & Regulatory Proof
          </span>
          <span className="font-mono-specimen text-[10px] uppercase tracking-[0.08em] text-[var(--text-graphite)]">
            {bundle.applicableFdaLabel}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-[1360px] px-4 py-14 sm:px-6 sm:py-20 lg:px-12">
        {/* Section Header + Mechanism vs. Clinical Outcome Distinction */}
        <div className="grid grid-cols-1 gap-8 border-b border-[var(--bg-hairline-stone)] pb-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="font-mono-specimen text-xs uppercase tracking-[0.14em] text-[#0B5D78]">
              Chapter 06 · Clinical Evidence & Boundaries
            </p>
            <h2
              id="chapter-06-heading"
              className="font-display mt-3 text-[clamp(2rem,3.8vw,3.4rem)] leading-[1.08] tracking-[-0.02em] text-[var(--text-ink)]"
            >
              {chapter6.chapter_title}
            </h2>
            <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-[var(--text-graphite)] sm:text-[1.0625rem]">
              {onOpenGlossaryTerm ? (
                <GlossaryProse
                  text={
                    readingDepth === "deep"
                      ? chapter6.deep_science_explanation
                      : chapter6.plain_language_explanation
                  }
                  onOpenGlossaryTerm={onOpenGlossaryTerm}
                  tone="stone"
                />
              ) : readingDepth === "deep" ? (
                chapter6.deep_science_explanation
              ) : (
                chapter6.plain_language_explanation
              )}
            </p>

            {/* Explicit Distinction: Biological Mechanism vs. Clinical Outcome */}
            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[var(--bg-hairline-stone)] pt-5 sm:grid-cols-2">
              <div className="border-l-2 border-[#0B5D78] pl-3">
                <p className="font-mono-specimen text-[10px] uppercase tracking-[0.1em] text-[#0B5D78]">
                  Biological Mechanism (Ch. 01–05)
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-graphite)]">
                  Explains how Bevacizumab binds extracellular VEGF-A and lowers endothelial VEGFR-2 signalling involved in new blood vessel sprouting.
                </p>
              </div>
              <div className="border-l-2 border-[#9B2320] pl-3">
                <p className="font-mono-specimen text-[10px] uppercase tracking-[0.1em] text-[#9B2320]">
                  Clinical Reality (Evidence Gate)
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-graphite)]">
                  Mechanism alone never predicts efficacy in every tumour or patient—reflected by combination regimens, systemic toxicity limits, and the 2011 breast cancer withdrawal.
                </p>
              </div>
            </div>
          </div>

          {/* Archival IV Administration & Perioperative Hold Timeline */}
          <div className="rounded-xl border border-[var(--bg-hairline-stone)] bg-[var(--bg-stone-card)] p-6 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--bg-hairline-stone)] pb-3">
              <span className="font-mono-specimen text-[11px] uppercase tracking-[0.1em] text-[#0B5D78]">
                Intravenous Administration & Surgical Timing
              </span>
              <span className="font-mono-specimen text-[10px] text-[var(--text-graphite)]">
                Prescribing Info ({bundle.applicableFdaLabel})
              </span>
            </div>

            <p className="mt-3 text-sm font-medium text-[var(--text-ink)]">
              {bundle.administrationSummary.route}
            </p>

            {/* Step-Down Infusion Schedule Ruler */}
            <div className="mt-4">
              <p className="font-mono-specimen text-[10px] uppercase tracking-[0.08em] text-[var(--text-graphite)]">
                Step-Down IV Infusion Schedule
              </p>
              <ol className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {bundle.administrationSummary.infusion_schedule.map((line, i) => (
                  <li
                    key={line}
                    className="rounded border border-[var(--bg-hairline-stone)] bg-[var(--bg-stone)]/60 p-2.5"
                  >
                    <span className="font-mono-specimen block text-[10px] uppercase tracking-[0.06em] text-[#0B5D78]">
                      Step 0{i + 1}
                    </span>
                    <span className="mt-1 block text-xs leading-snug text-[var(--text-ink)]">
                      {line}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Half-Life + Perioperative >=28-Day Hold Timeline Ruler */}
            <div className="mt-4 border-t border-[var(--bg-hairline-stone)] pt-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-mono-specimen text-[10px] uppercase tracking-[0.08em] text-[#9B2320]">
                  FDA Label Surgery & Wound-Healing Hold Window
                </span>
                <span className="font-mono-specimen text-[11px] text-[var(--text-ink)]">
                  Mean t½ ~{bundle.administrationSummary.mean_half_life_days} days (range{" "}
                  {bundle.administrationSummary.half_life_range_days})
                </span>
              </div>

              <svg
                viewBox="0 0 460 66"
                className="mt-2.5 h-auto w-full"
                role="img"
                aria-label="Timeline showing Avastin FDA prescribing information requirement to withhold at least 28 days before elective surgery and wait at least 28 days after surgery until the wound is fully healed"
              >
                <rect x="8" y="20" width="160" height="22" rx="3" fill="rgba(155,35,32,0.12)" stroke="#9B2320" strokeWidth="1" />
                <text x="88" y="34" textAnchor="middle" fill="#9B2320" fontSize="8.5" fontFamily="var(--font-mono)">
                  HOLD ≥ 28 DAYS PRE-OP
                </text>

                <rect x="174" y="16" width="112" height="30" rx="3" fill="#141921" />
                <text x="230" y="30" textAnchor="middle" fill="#F3EFE6" fontSize="8.5" fontFamily="var(--font-mono)">
                  ELECTIVE SURGERY
                </text>
                <text x="230" y="41" textAnchor="middle" fill="#A7B4C4" fontSize="7.2" fontFamily="var(--font-mono)">
                  & TISSUE REPAIR
                </text>

                <rect x="292" y="20" width="160" height="22" rx="3" fill="rgba(11,93,120,0.12)" stroke="#0B5D78" strokeWidth="1" />
                <text x="372" y="34" textAnchor="middle" fill="#0B5D78" fontSize="8.5" fontFamily="var(--font-mono)">
                  HOLD ≥ 28D + WOUND HEALED
                </text>

                <text x="230" y="59" textAnchor="middle" fill="#4A5565" fontSize="7.8" fontFamily="var(--font-mono)">
                  PRESCRIBING REQUIREMENT PER BLA 125085 (NOT A UNIVERSAL RULE FOR ALL DRUGS)
                </text>
              </svg>

              <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--text-graphite)]">
                Because healthy tissue repair relies on VEGF-A–driven blood vessel growth, Avastin’s prescribing information requires pausing around elective surgery and confirming complete wound healing—not as a generic rule, but directly tied to this label risk and ~20-day persistence.
              </p>
            </div>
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
              const plain = PLAIN_INDICATION_COPY[item.indication_id];
              const usePlain = readingDepth === "plain" && Boolean(plain);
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
                      {usePlain ? plain!.title : item.cancer_type}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-graphite)]">
                      {usePlain ? plain!.summary : item.regimen_summary}
                    </p>
                    {(usePlain ? plain!.note ?? item.limitations_or_notes : item.limitations_or_notes) && (
                      <p className="mt-2 border-l-2 border-[var(--bg-hairline-stone)] pl-3 text-xs leading-relaxed text-[var(--text-graphite)]">
                        {usePlain ? plain!.note ?? item.limitations_or_notes : item.limitations_or_notes}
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
            {bundle.boxedWarnings.map((warn) => {
              const plainWarn = PLAIN_WARNING_COPY[warn.warning_id];
              const usePlainWarn = readingDepth === "plain" && Boolean(plainWarn);
              return (
                <div key={warn.warning_id} className="space-y-1.5">
                  <h4 className="text-sm font-semibold text-[var(--text-ink)]">
                    {usePlainWarn ? plainWarn!.title : warn.title}
                  </h4>
                  <p className="text-sm leading-relaxed text-[var(--text-graphite)]">
                    {usePlainWarn ? plainWarn!.summary : warn.summary}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
