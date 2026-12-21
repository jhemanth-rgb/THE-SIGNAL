"use client";

import { useEffect, useState } from "react";
import { LivingBiologicalCanvas, BiologicalActorSelection } from "@/components/LivingBiologicalCanvas";
import { PrologueMotif } from "@/components/PrologueMotif";
import { ReadingDepth } from "@/components/TopNavBar";
import { ChapterRecord, CitationRecord } from "@/lib/schemas";

interface PrologueSectionProps {
  chapter: ChapterRecord;
  readingDepth: ReadingDepth;
  citationById: Record<string, CitationRecord>;
  forceReducedMotion?: boolean;
  onBegin: () => void;
  onSelectCitation: (citation: CitationRecord) => void;
}

export function PrologueSection({
  chapter,
  readingDepth,
  citationById,
  forceReducedMotion = false,
  onBegin,
  onSelectCitation,
}: PrologueSectionProps) {
  const [viewMode, setViewMode] = useState<"living" | "schematic">("living");
  const [isPlaying, setIsPlaying] = useState(true);
  const [replayNonce, setReplayNonce] = useState(0);
  const [osReducedMotion, setOsReducedMotion] = useState(false);
  const [actor, setActor] = useState<BiologicalActorSelection>("none");

  const reducedMotion = osReducedMotion || forceReducedMotion;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setOsReducedMotion(mq.matches);
    if (mq.matches) {
      setIsPlaying(false);
    }
    const onChange = (e: MediaQueryListEvent) => {
      setOsReducedMotion(e.matches);
      if (e.matches) setIsPlaying(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const supportingText =
    readingDepth === "deep"
      ? chapter.deep_science_explanation
      : chapter.plain_language_explanation;

  return (
    <section
      id={chapter.chapter_id}
      aria-labelledby="prologue-heading"
      className="light-table-grid relative border-b border-[var(--bg-hairline-dark)] py-6 sm:py-16 lg:py-24"
    >
      <div className="mx-auto grid max-w-[1360px] grid-cols-1 items-center gap-6 px-4 sm:gap-10 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-12">
        {/* Left Editorial Opening (5 columns) */}
        <div className="lg:col-span-5">
          <p className="font-mono-specimen text-xs uppercase tracking-[0.16em] text-[var(--bio-mab-cdr)]">
            THE SIGNAL · Interactive Monograph · Bevacizumab
          </p>

          <h1
            id="prologue-heading"
            className="font-display mt-2.5 text-[clamp(2.1rem,4.4vw,4.1rem)] leading-[1.06] tracking-[-0.02em] text-[var(--text-ivory)] sm:mt-4"
          >
            A story of the signal that helps tumours grow.
          </h1>

          <p className="mt-3 max-w-[60ch] text-sm leading-[1.65] text-[var(--text-mist)] sm:mt-6 sm:text-[1.0625rem]">
            This experience explores how <strong className="font-medium text-[var(--text-ivory)]">Bevacizumab</strong> interferes with{" "}
            <strong className="font-medium text-[var(--bio-vegfa)]">VEGF-A</strong> signalling involved in tumour-associated blood vessel formation—slowing chaotic new vessel sprouting rather than directly killing cancer cells or promising tumour starvation.
          </p>

          <div className="mt-6 border-l-2 border-[var(--bio-vegfa)]/60 pl-4">
            <p className="font-mono-specimen text-[11px] uppercase tracking-[0.1em] text-[var(--bio-vegfa)]">
              Prologue · {chapter.chapter_title}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-mist)]">
              {supportingText}
            </p>
          </div>

          {/* Primary Invitation + Citation Anchors */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onBegin}
              className="inline-flex min-h-[46px] items-center gap-2.5 rounded border border-[var(--bio-mab-cdr)] bg-[var(--bio-mab-cdr)] px-5 py-2.5 text-sm font-semibold text-[var(--bg-obsidian)] transition hover:bg-[#7AD9F5]"
            >
              <span>Begin the experience</span>
              <span aria-hidden="true">↓</span>
            </button>

            <div className="flex flex-wrap items-center gap-2" aria-label="Prologue scientific sources">
              {chapter.citation_ids.map((cid) => {
                const cite = citationById[cid];
                if (!cite) return null;
                return (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => onSelectCitation(cite)}
                    className="font-mono-specimen min-h-[38px] rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] px-2.5 py-1 text-[11px] text-[var(--text-mist)] transition hover:border-[var(--bio-mab-cdr)] hover:text-[var(--text-ivory)]"
                  >
                    {cid}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Living Microenvironment / Architectural Schematic Switcher (7 columns) */}
        <div className="space-y-3 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="group"
              aria-label="Prologue visualization view"
              className="inline-flex rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] p-0.5"
            >
              <button
                type="button"
                aria-pressed={viewMode === "living"}
                onClick={() => setViewMode("living")}
                className={`min-h-[32px] rounded-sm px-2.5 text-xs font-medium transition ${
                  viewMode === "living"
                    ? "bg-[var(--bio-mab-cdr)] text-[var(--bg-obsidian)]"
                    : "text-[var(--text-mist)] hover:text-[var(--text-ivory)]"
                }`}
              >
                Living Microenvironment
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "schematic"}
                onClick={() => setViewMode("schematic")}
                className={`min-h-[32px] rounded-sm px-2.5 text-xs font-medium transition ${
                  viewMode === "schematic"
                    ? "bg-[var(--text-ivory)] text-[var(--bg-obsidian)]"
                    : "text-[var(--text-mist)] hover:text-[var(--text-ivory)]"
                }`}
              >
                Architectural Schematic
              </button>
            </div>

            {viewMode === "living" && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono-specimen inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.08em] text-[var(--bio-endothelial)]">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      reducedMotion
                        ? "bg-[var(--text-mist)]"
                        : isPlaying
                        ? "bg-[var(--bio-endothelial)]"
                        : "bg-[var(--bio-vegfa)]"
                    }`}
                  />
                  {reducedMotion
                    ? "Reduced Motion"
                    : isPlaying
                    ? "Live · Auto-Playing"
                    : "Paused"}
                </span>
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-pressed={!isPlaying}
                  className="font-mono-specimen min-h-[30px] rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] px-2.5 text-[10px] uppercase tracking-[0.08em] text-[var(--text-ivory)] hover:border-[var(--bio-mab-cdr)]"
                >
                  {isPlaying && !reducedMotion ? "Pause" : "Play"}
                </button>
                <button
                  type="button"
                  onClick={() => setReplayNonce((n) => n + 1)}
                  className="font-mono-specimen min-h-[30px] rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] px-2.5 text-[10px] uppercase tracking-[0.08em] text-[var(--text-mist)] hover:border-[var(--bio-mab-cdr)]"
                >
                  Replay
                </button>
              </div>
            )}
          </div>

          {viewMode === "living" ? (
            <div className="rounded-xl border border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] p-3 sm:p-4">
              <LivingBiologicalCanvas
                chapterId="prologue"
                isPlaying={isPlaying}
                replayNonce={replayNonce}
                isoformMode="VEGF165"
                cascadePhase={1}
                bevacizumabPct={0}
                hypoxiaMode="tumour_excess"
                selectedActor={actor}
                onSelectActor={setActor}
                reducedMotion={reducedMotion}
              />
              <p className="mt-2.5 text-xs text-[var(--text-mist)]">
                Conceptual living microenvironment: expanding tissue crosses the ~1–2 mm oxygen diffusion threshold, warming into hypoxic amber and releasing VEGF-A signals toward the lower capillary.
              </p>
            </div>
          ) : (
            <PrologueMotif />
          )}
        </div>
      </div>
    </section>
  );
}
