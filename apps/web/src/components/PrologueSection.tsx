"use client";

import { useEffect, useState } from "react";
import { GlossaryProse } from "@/components/GlossaryProse";
import { PrologueMotif } from "@/components/PrologueMotif";
import {
  PrologueFocusMode,
  PrologueTissueEnvironment,
} from "@/components/PrologueTissueEnvironment";
import { ReadingDepth } from "@/components/TopNavBar";
import { ChapterRecord, CitationRecord } from "@/lib/schemas";

interface PrologueSectionProps {
  chapter: ChapterRecord;
  readingDepth: ReadingDepth;
  citationById: Record<string, CitationRecord>;
  forceReducedMotion?: boolean;
  isPlaying?: boolean;
  onTogglePlay?: () => void;
  onBegin: () => void;
  onSelectCitation: (citation: CitationRecord) => void;
  onOpenGlossaryTerm?: (termId: string) => void;
}

export function PrologueSection({
  chapter,
  readingDepth,
  citationById,
  forceReducedMotion = false,
  isPlaying: controlledIsPlaying,
  onTogglePlay,
  onBegin,
  onSelectCitation,
  onOpenGlossaryTerm,
}: PrologueSectionProps) {
  const [viewMode, setViewMode] = useState<"living" | "schematic">("living");
  const [internalIsPlaying, setInternalIsPlaying] = useState(true);
  const [replayNonce, setReplayNonce] = useState(0);
  const [osReducedMotion, setOsReducedMotion] = useState(false);
  const [focusMode, setFocusMode] = useState<PrologueFocusMode>("auto");

  const isPlaying = controlledIsPlaying ?? internalIsPlaying;
  const handleTogglePlay = () => {
    if (onTogglePlay) {
      onTogglePlay();
    } else {
      setInternalIsPlaying((p) => !p);
    }
  };
  const reducedMotion = osReducedMotion || forceReducedMotion;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setOsReducedMotion(mq.matches);
    if (mq.matches) {
      setInternalIsPlaying(false);
    }
    const onChange = (e: MediaQueryListEvent) => {
      setOsReducedMotion(e.matches);
      if (e.matches) setInternalIsPlaying(false);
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
      className="light-table-grid relative border-b border-[var(--bg-hairline-dark)] py-3 sm:py-14 lg:py-20"
    >
      <div className="mx-auto grid max-w-[1360px] grid-cols-1 items-center gap-3.5 px-3 sm:gap-10 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-12">
        {/* Left Editorial Opening (5 columns) */}
        <div className="lg:col-span-5">
          <p className="font-mono-specimen text-[10px] uppercase tracking-[0.14em] text-[var(--bio-mab-cdr)] sm:text-xs sm:tracking-[0.16em]">
            THE SIGNAL · Interactive Monograph · Bevacizumab
          </p>

          <h1
            id="prologue-heading"
            className="font-display mt-1.5 text-[1.72rem] leading-[1.06] tracking-[-0.02em] text-[var(--text-ivory)] sm:mt-4 sm:text-[clamp(2.2rem,4.4vw,4.1rem)]"
          >
            A story of the signal that helps tumours grow.
          </h1>

          <p className="mt-2 max-w-[60ch] text-[13px] leading-[1.52] text-[var(--text-mist)] sm:mt-5 sm:text-[1.0625rem] sm:leading-[1.65]">
            This experience explores how <strong className="font-medium text-[var(--text-ivory)]">Bevacizumab</strong> interferes with{" "}
            <strong className="font-medium text-[var(--bio-vegfa)]">VEGF-A</strong> signalling involved in tumour-associated blood vessel formation—slowing chaotic new vessel sprouting rather than directly killing cancer cells or promising tumour starvation.
          </p>

          <div className="mt-2.5 border-l-2 border-[var(--bio-vegfa)]/60 pl-3 sm:mt-5 sm:pl-4">
            <p className="font-mono-specimen text-[10px] uppercase tracking-[0.1em] text-[var(--bio-vegfa)] sm:text-[11px]">
              Prologue · {chapter.chapter_title}
            </p>
            <p className="mt-1 text-xs leading-[1.48] text-[var(--text-mist)] sm:mt-1.5 sm:text-sm sm:leading-relaxed">
              {onOpenGlossaryTerm ? (
                <GlossaryProse
                  text={supportingText}
                  onOpenGlossaryTerm={onOpenGlossaryTerm}
                  maxLinks={2}
                />
              ) : (
                supportingText
              )}
            </p>
          </div>

          {/* Primary Invitation + Citation Anchors */}
          <div className="mt-3 flex flex-wrap items-center gap-2.5 sm:mt-8 sm:gap-4">
            <button
              type="button"
              onClick={onBegin}
              className="inline-flex min-h-[38px] items-center gap-2 rounded border border-[var(--bio-mab-cdr)] bg-[var(--bio-mab-cdr)] px-4 py-1.5 text-xs font-semibold text-[var(--bg-obsidian)] transition hover:bg-[#7AD9F5] sm:min-h-[46px] sm:gap-2.5 sm:px-5 sm:py-2.5 sm:text-sm"
            >
              <span>Begin the experience</span>
              <span aria-hidden="true">↓</span>
            </button>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2" aria-label="Prologue scientific sources">
              {chapter.citation_ids.map((cid) => {
                const cite = citationById[cid];
                if (!cite) return null;
                return (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => onSelectCitation(cite)}
                    className="font-mono-specimen min-h-[32px] rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] px-2 py-0.5 text-[10px] text-[var(--text-mist)] transition hover:border-[var(--bio-mab-cdr)] hover:text-[var(--text-ivory)] sm:min-h-[38px] sm:px-2.5 sm:py-1 sm:text-[11px]"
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
                Tissue Environment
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
                  onClick={handleTogglePlay}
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
            <div className="rounded-xl border border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] p-2 sm:p-4">
              <PrologueTissueEnvironment
                isPlaying={isPlaying}
                replayNonce={replayNonce}
                reducedMotion={reducedMotion}
                focusMode={focusMode}
                onSelectFocusMode={setFocusMode}
              />
              <p className="mt-2 text-xs text-[var(--text-mist)]">
                Contextual tissue cross-section: as crowded cells expand past passive oxygen diffusion reach (~1–2 mm illustrative threshold, not a universal biological constant), low-oxygen core cells stabilize HIF-1α to activate <em className="not-italic text-[var(--text-ivory)]">VEGFA</em> gene transcription.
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
