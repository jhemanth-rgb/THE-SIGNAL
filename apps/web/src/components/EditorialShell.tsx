"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SignalContentBundle } from "@/lib/content";
import { CitationRecord } from "@/lib/schemas";
import { BeforeAfterComparison } from "@/components/BeforeAfterComparison";
import { CitationDrawer } from "@/components/CitationDrawer";
import { ClinicalRealitySection } from "@/components/ClinicalRealitySection";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { GlossaryDrawer } from "@/components/GlossaryDrawer";
import { GlossaryProse } from "@/components/GlossaryProse";
import { KnowledgeCheck } from "@/components/KnowledgeCheck";
import { PrologueSection } from "@/components/PrologueSection";
import { SpecimenStage } from "@/components/SpecimenStage";
import { ReadingDepth, TopNavBar } from "@/components/TopNavBar";

interface EditorialShellProps {
  bundle: SignalContentBundle;
}

const DISCOVERY_MILESTONES: Array<{
  year: string;
  scientist: string;
  breakthrough: string;
  citationId: string;
}> = [
  {
    year: "1971",
    scientist: "Judah Folkman",
    breakthrough:
      "Proposed that solid tumours cannot expand beyond ~1–2 mm³ without recruiting new blood vessels.",
    citationId: "REF-FOLKMAN-1971",
  },
  {
    year: "1983",
    scientist: "Senger & Dvorak",
    breakthrough:
      "Discovered Vascular Permeability Factor (VPF), later proven identical to VEGF-A.",
    citationId: "REF-SENGER-1983",
  },
  {
    year: "1989",
    scientist: "Napoleone Ferrara",
    breakthrough:
      "Isolated and cloned VEGF as an endothelial-specific blood-vessel growth signal.",
    citationId: "REF-FERRARA-1989",
  },
  {
    year: "1997",
    scientist: "Presta & Ferrara",
    breakthrough:
      "Humanized murine mAb A.4.6.1 (~93% human IgG1 / ~7% murine CDRs) to create Bevacizumab.",
    citationId: "REF-PRESTA-1997",
  },
  {
    year: "1998",
    scientist: "Muller et al.",
    breakthrough:
      "Solved 2.4 Å X-ray crystal structure PDB 1BJ1 proving two Fab arms cap VEGF-A's symmetric poles.",
    citationId: "REF-MULLER-1998",
  },
  {
    year: "2004",
    scientist: "Hurwitz / FDA",
    breakthrough:
      "Phase III colorectal cancer survival benefit led to first-in-class FDA approval (Feb 26, 2004).",
    citationId: "REF-HURWITZ-2004",
  },
  {
    year: "2004–05",
    scientist: "Willett & Jain",
    breakthrough:
      "Provided first-in-human antivascular evidence and formalized transient vascular normalization.",
    citationId: "REF-JAIN-2005",
  },
  {
    year: "2020",
    scientist: "IMbrave150 / Finn",
    breakthrough:
      "Demonstrated atezolizumab + bevacizumab synergy in unresectable hepatocellular carcinoma.",
    citationId: "REF-FINN-2020",
  },
];

export function EditorialShell({ bundle }: EditorialShellProps) {
  const [activeChapterId, setActiveChapterId] = useState<string>("prologue");
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [readingDepth, setReadingDepth] = useState<ReadingDepth>("plain");
  const [forceReducedMotion, setForceReducedMotion] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [glossaryOpen, setGlossaryOpen] = useState<boolean>(false);
  const [focusedGlossaryTerm, setFocusedGlossaryTerm] = useState<string | null>(null);
  const [expandedClaims, setExpandedClaims] = useState<Record<string, boolean>>({});
  const [citationFilter, setCitationFilter] = useState<
    "all" | "regulatory" | "peer_reviewed"
  >("all");
  const [selectedCitation, setSelectedCitation] =
    useState<CitationRecord | null>(null);
  const manualNavLockUntilRef = useRef<number>(0);

  const filteredCitations = useMemo(() => {
    if (citationFilter === "all") return bundle.citations;
    if (citationFilter === "regulatory") {
      return bundle.citations.filter((c) => c.source_type.startsWith("regulatory_"));
    }
    return bundle.citations.filter((c) => c.source_type.startsWith("peer_reviewed_"));
  }, [bundle.citations, citationFilter]);

  const prologueChapter = bundle.chapters.find(
    (c) => c.chapter_id === "prologue"
  );
  const splitStageChapters = bundle.chapters.filter(
    (c) => c.order >= 1 && c.order <= 5
  );
  const epilogueChapter = bundle.chapters.find(
    (c) => c.chapter_id === "epilogue"
  );

  const activeSplitChapter =
    splitStageChapters.find((c) => c.chapter_id === activeChapterId) ??
    splitStageChapters[0] ??
    bundle.chapters[0];

  const openGlossaryTerm = useCallback((termId: string) => {
    setFocusedGlossaryTerm(termId);
    setGlossaryOpen(true);
  }, []);

  const closeGlossary = useCallback(() => setGlossaryOpen(false), []);
  const clearFocusedGlossaryTerm = useCallback(() => setFocusedGlossaryTerm(null), []);

  const navigateToChapter = useCallback((chapterId: string) => {
    setActiveChapterId(chapterId);
    manualNavLockUntilRef.current = Date.now() + 800;

    if (typeof window !== "undefined") {
      const targetUrl = `#${chapterId}`;
      if (window.location.hash !== targetUrl) {
        window.history.pushState({ chapterId }, "", targetUrl);
      }
      const el = document.getElementById(chapterId);
      if (el) {
        const reduceMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        el.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start",
        });
      }
    }
  }, []);

  // Sync URL hash on initial load and browser back/forward history
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (hash && bundle.chapters.some((c) => c.chapter_id === hash)) {
        setActiveChapterId(hash);
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: "auto", block: "start" });
        }
      }
    };

    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("popstate", syncFromHash);
    return () => {
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("popstate", syncFromHash);
    };
  }, [bundle.chapters]);

  // Track active chapter cleanly as reader scrolls without scroll-jacking
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const elements = bundle.chapters
      .map((c) => document.getElementById(c.chapter_id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < manualNavLockUntilRef.current) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const topEntry = visible[0];
        if (topEntry?.target?.id) {
          setActiveChapterId(topEntry.target.id);
        }
      },
      {
        rootMargin: "-20% 0px -55% 0px",
        threshold: [0.1, 0.35, 0.6],
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }
    return () => observer.disconnect();
  }, [bundle.chapters]);

  // Passive scroll-linked continuous biological progression (0 = Prologue .. 5 = Ch. 05)
  useEffect(() => {
    if (typeof window === "undefined") return;
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const anchorIds = [
        "prologue",
        "chapter-01",
        "chapter-02",
        "chapter-03",
        "chapter-04",
        "chapter-05",
      ];
      const viewportMid = window.scrollY + window.innerHeight * 0.42;
      const positions = anchorIds
        .map((id, idx) => {
          const el = document.getElementById(id);
          return el ? { idx, top: el.getBoundingClientRect().top + window.scrollY } : null;
        })
        .filter((item): item is { idx: number; top: number } => item !== null);

      if (positions.length < 2) return;

      let progress = 0;
      for (let i = 0; i < positions.length - 1; i++) {
        const curr = positions[i]!;
        const next = positions[i + 1]!;
        if (viewportMid >= next.top) {
          progress = next.idx;
        } else if (viewportMid >= curr.top) {
          const span = Math.max(1, next.top - curr.top);
          progress = curr.idx + (viewportMid - curr.top) / span;
          break;
        }
      }
      setScrollProgress(Math.max(0, Math.min(5, Number(progress.toFixed(3)))));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[var(--bg-obsidian)] text-[var(--text-ivory)]">
        <a
          href="#main-narrative"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-[var(--bio-mab-cdr)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--bg-obsidian)]"
        >
          Skip to scientific narrative
        </a>

        <TopNavBar
          chapters={bundle.chapters}
          activeChapterId={activeChapterId}
          readingDepth={readingDepth}
          glossaryCount={bundle.glossary.length}
          onChangeReadingDepth={setReadingDepth}
          onSelectChapter={navigateToChapter}
          onOpenGlossary={() => {
            setFocusedGlossaryTerm(null);
            setGlossaryOpen(true);
          }}
        />

        <main id="main-narrative">
          {/* Opening / Prologue */}
          {prologueChapter && (
            <PrologueSection
              chapter={prologueChapter}
              readingDepth={readingDepth}
              citationById={bundle.citationById}
              forceReducedMotion={forceReducedMotion}
              isPlaying={isPlaying}
              onTogglePlay={() => setIsPlaying((p) => !p)}
              onBegin={() => navigateToChapter("chapter-01")}
              onSelectCitation={setSelectedCitation}
              onOpenGlossaryTerm={openGlossaryTerm}
            />
          )}

          {/* Core Mechanism Editorial Split-Stage (42% Narrative / 58% Optical Stage) */}
          <section
            aria-label="Mechanism narrative and optical specimen stage"
            className="mx-auto max-w-[1360px] px-3 py-8 sm:px-6 lg:px-12 lg:py-16"
          >
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,42%)_minmax(0,58%)] lg:gap-12">
              {/* Left Rail: Chapters 01–05 */}
              <div className="space-y-16 lg:space-y-28 lg:pb-16">
                {splitStageChapters.map((chapter, index) => {
                  const isActive = chapter.chapter_id === activeChapterId;
                  const explanation =
                    readingDepth === "deep"
                      ? chapter.deep_science_explanation
                      : chapter.plain_language_explanation;
                  const claimsVisible =
                    readingDepth === "deep" || Boolean(expandedClaims[chapter.chapter_id]);
                  const prevChapter =
                    index === 0 ? prologueChapter : splitStageChapters[index - 1];
                  const nextChapter =
                    index === splitStageChapters.length - 1
                      ? bundle.chapters.find((c) => c.chapter_id === "chapter-06")
                      : splitStageChapters[index + 1];

                  return (
                    <article
                      key={chapter.chapter_id}
                      id={chapter.chapter_id}
                      aria-labelledby={`${chapter.chapter_id}-heading`}
                      className={`scroll-mt-28 rounded-xl border p-2.5 transition sm:scroll-mt-24 sm:p-8 ${
                        isActive
                          ? "border-[var(--bg-hairline-dark-strong)] bg-[var(--bg-obsidian-elevated)]"
                          : "border-[var(--bg-hairline-dark)] bg-transparent"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono-specimen text-xs uppercase tracking-[0.14em] text-[var(--bio-mab-cdr)]">
                          Chapter 0{chapter.order}
                        </span>
                        <span className="font-mono-specimen text-[10px] uppercase tracking-[0.08em] text-[var(--text-mist)]">
                          {readingDepth === "deep" ? "Deep Science" : "Plain English"}
                        </span>
                      </div>

                      <h2
                        id={`${chapter.chapter_id}-heading`}
                        className="font-display mt-3 text-[clamp(1.75rem,3vw,2.65rem)] leading-[1.1] tracking-[-0.015em] text-[var(--text-ivory)]"
                      >
                        {chapter.chapter_title}
                      </h2>
                      <p className="mt-1.5 text-sm font-medium text-[var(--bio-vegfa)]">
                        {chapter.subtitle}
                      </p>

                      {/* Deliberate Mobile/Tablet Inline Specimen Plate */}
                      <div className="-mx-0.5 my-4 sm:mx-0 lg:hidden">
                        <SpecimenStage
                          activeChapter={chapter}
                          mechanismSteps={bundle.mechanismSteps}
                          forceReducedMotion={forceReducedMotion}
                          readingDepth={readingDepth}
                          isPlaying={isPlaying}
                          onTogglePlay={() => setIsPlaying((p) => !p)}
                          compact
                        />
                      </div>

                      <p className="mt-4 max-w-[62ch] text-base leading-[1.7] text-[var(--text-ivory)] sm:mt-5">
                        {chapter.narrative}
                      </p>

                      <p className="mt-3.5 max-w-[62ch] text-sm leading-[1.75] text-[var(--text-mist)] sm:mt-4 sm:text-[0.95rem]">
                        <GlossaryProse
                          text={explanation}
                          onOpenGlossaryTerm={openGlossaryTerm}
                        />
                      </p>

                      {/* Verified Claims & Traceable Citations (Collapsible in Plain English, Expanded in Deep Science) */}
                      <div className="mt-5 border-t border-[var(--bg-hairline-dark)] pt-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono-specimen text-[10px] uppercase tracking-[0.1em] text-[var(--text-mist)]">
                              Sources:
                            </span>
                            {chapter.citation_ids.map((cid) => {
                              const cite = bundle.citationById[cid];
                              if (!cite) return null;
                              return (
                                <button
                                  key={cid}
                                  type="button"
                                  onClick={() => setSelectedCitation(cite)}
                                  className="font-mono-specimen min-h-[26px] rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] px-2 text-[10px] text-[var(--bio-mab-cdr)] transition hover:border-[var(--bio-mab-cdr)]"
                                >
                                  {cid}
                                </button>
                              );
                            })}
                          </div>

                          {readingDepth === "plain" && (
                            <button
                              type="button"
                              aria-expanded={claimsVisible}
                              onClick={() =>
                                setExpandedClaims((prev) => ({
                                  ...prev,
                                  [chapter.chapter_id]: !prev[chapter.chapter_id],
                                }))
                              }
                              className="font-mono-specimen min-h-[28px] rounded border border-[var(--bg-hairline-dark)] px-2.5 text-[10px] uppercase tracking-[0.06em] text-[var(--text-mist)] transition hover:border-[var(--bio-mab-cdr)] hover:text-[var(--text-ivory)]"
                            >
                              {claimsVisible
                                ? "Hide Scientific Claims"
                                : `Supporting Scientific Detail (${chapter.claims.length})`}
                            </button>
                          )}
                        </div>

                        {claimsVisible && (
                          <div className="mt-3 space-y-2.5">
                            <p className="font-mono-specimen text-[10px] uppercase tracking-[0.1em] text-[var(--bio-endothelial)]">
                              Verified Scientific Claims
                            </p>
                            {chapter.claims.map((claim) => (
                              <div
                                key={claim.claim_id}
                                className="rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)]/65 p-3"
                              >
                                <p className="text-xs leading-relaxed text-[var(--text-mist)]">
                                  {claim.statement}
                                </p>
                                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                  <span className="font-mono-specimen text-[10px] text-[var(--text-mist)]">
                                    {claim.claim_id}
                                  </span>
                                  {claim.citation_ids.map((cid) => {
                                    const cite = bundle.citationById[cid];
                                    if (!cite) return null;
                                    return (
                                      <button
                                        key={cid}
                                        type="button"
                                        onClick={() => setSelectedCitation(cite)}
                                        className="font-mono-specimen min-h-[28px] rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] px-2 py-0.5 text-[10px] text-[var(--bio-mab-cdr)] transition hover:border-[var(--bio-mab-cdr)]"
                                      >
                                        {cid}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Chapter Stepper Controls */}
                      <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--bg-hairline-dark)] pt-4">
                        {prevChapter ? (
                          <button
                            type="button"
                            onClick={() => navigateToChapter(prevChapter.chapter_id)}
                            className="min-h-[40px] rounded border border-[var(--bg-hairline-dark)] px-3 py-1.5 text-xs text-[var(--text-mist)] transition hover:border-[var(--bg-hairline-dark-strong)] hover:text-[var(--text-ivory)]"
                          >
                            ← {prevChapter.chapter_title}
                          </button>
                        ) : (
                          <span />
                        )}
                        {nextChapter && (
                          <button
                            type="button"
                            onClick={() => navigateToChapter(nextChapter.chapter_id)}
                            className="min-h-[40px] rounded border border-[var(--bio-mab-cdr)]/50 px-3 py-1.5 text-xs font-medium text-[var(--bio-mab-cdr)] transition hover:border-[var(--bio-mab-cdr)] hover:bg-[rgba(76,201,240,0.1)]"
                          >
                            {nextChapter.chapter_title} →
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Right Sticky Optical Light-Table Stage (Desktop) */}
              <div className="hidden lg:sticky lg:top-[70px] lg:block">
                {activeSplitChapter && (
                  <SpecimenStage
                    activeChapter={activeSplitChapter}
                    mechanismSteps={bundle.mechanismSteps}
                    scrollProgress={scrollProgress}
                    forceReducedMotion={forceReducedMotion}
                    readingDepth={readingDepth}
                    isPlaying={isPlaying}
                    onTogglePlay={() => setIsPlaying((p) => !p)}
                  />
                )}
              </div>
            </div>

            {/* Chapter 04 -> Chapter 05 Transition & Comparative Consequence Plate */}
            <div className="mt-14 rounded-xl border border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] p-4 sm:p-6 lg:p-8">
              <div className="mb-4 border-b border-[var(--bg-hairline-dark)] pb-4">
                <p className="font-mono-specimen text-[10px] uppercase tracking-[0.14em] text-[var(--bio-endothelial)]">
                  Perspective Shift · Dose Balance → Vessel Behaviour Outcome
                </p>
                <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-2xl text-[var(--text-ivory)] sm:text-3xl">
                    Before & After VEGF-A Signalling Intercept
                  </h3>
                  <span className="font-mono-specimen text-[10px] uppercase tracking-[0.1em] text-[var(--bio-mab-cdr)]">
                    Vessel Consequence Summary
                  </span>
                </div>
              </div>
              <BeforeAfterComparison reducedMotion={forceReducedMotion} />
            </div>
          </section>

          {/* Chapter 06: Warm Archival Stone Clinical Reality Plate */}
          <ClinicalRealitySection
            bundle={bundle}
            readingDepth={readingDepth}
            onSelectCitation={setSelectedCitation}
            onOpenGlossaryTerm={openGlossaryTerm}
          />

          {/* Chapter 06 -> Epilogue Transition & Typography-Led Scientific Reflection */}
          {epilogueChapter && (
            <section
              id="epilogue"
              aria-labelledby="epilogue-heading"
              className="scroll-mt-24 bg-[var(--bg-obsidian)]"
            >
              {/* Perspective Transition Rule */}
              <div className="border-b border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian-elevated)] py-4">
                <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2 px-4 sm:px-6 lg:px-12">
                  <span className="font-mono-specimen text-[10px] uppercase tracking-[0.14em] text-[var(--bio-mab-cdr)]">
                    Perspective Shift · Clinical Application → Scientific Reflection & Provenance
                  </span>
                  <span className="font-mono-specimen text-[10px] uppercase tracking-[0.08em] text-[var(--text-mist)]">
                    Epilogue · What Remains
                  </span>
                </div>
              </div>

              <div className="mx-auto max-w-[1360px] px-4 py-14 sm:px-6 lg:px-12 lg:py-24">
                {/* Monumental Typography-Led Scientific Conclusion & Minimal Intercept Emblem */}
                <div className="mx-auto max-w-4xl py-4 text-center sm:py-8">
                  <svg
                    viewBox="0 0 280 44"
                    className="mx-auto mb-6 h-10 w-64"
                    role="img"
                    aria-label="Minimalist motif showing symmetric amber VEGF-A poles capped cleanly by two ice-cyan lines along an architectural hairline"
                  >
                    <line x1="16" y1="22" x2="264" y2="22" stroke="rgba(226,232,240,0.18)" strokeWidth="1" />
                    <path d="M 96 10 L 106 22 L 96 34" fill="none" stroke="#4CC9F0" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                    <rect x="111" y="14" width="26" height="16" rx="8" fill="#E59F3C" fillOpacity="0.88" stroke="#F4F1EA" strokeWidth="0.9" />
                    <rect x="143" y="14" width="26" height="16" rx="8" fill="#E59F3C" fillOpacity="0.88" stroke="#F4F1EA" strokeWidth="0.9" />
                    <path d="M 184 10 L 174 22 L 184 34" fill="none" stroke="#4CC9F0" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>

                  <p className="font-mono-specimen text-xs uppercase tracking-[0.18em] text-[var(--bio-mab-cdr)]">
                    What Remains · The Final Synthesis
                  </p>

                  <blockquote className="font-display mt-5 text-[clamp(1.65rem,3.4vw,2.9rem)] leading-[1.18] tracking-[-0.015em] text-[var(--text-ivory)]">
                    “Bevacizumab binds VEGF-A, preventing it from interacting with its receptors and thereby interfering with VEGF-A–mediated signalling involved in tumour-associated angiogenesis.”
                  </blockquote>

                  <div className="mt-8 grid grid-cols-1 gap-3 border-y border-[var(--bg-hairline-dark)] py-5 text-left sm:grid-cols-3 sm:gap-6">
                    <div>
                      <p className="font-mono-specimen text-[10px] uppercase tracking-[0.1em] text-[var(--bio-vegfa)]">
                        Mechanism Boundary
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-mist)]">
                        It does not directly destroy tumour cells; its action targets extracellular VEGF-A messenger ligands.
                      </p>
                    </div>
                    <div>
                      <p className="font-mono-specimen text-[10px] uppercase tracking-[0.1em] text-[var(--bio-endothelial)]">
                        Biological Limits
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-mist)]">
                        It does not guarantee tumour starvation or a cure, as parallel angiogenic pathways and vessels can persist.
                      </p>
                    </div>
                    <div>
                      <p className="font-mono-specimen text-[10px] uppercase tracking-[0.1em] text-[var(--bio-mab-cdr)]">
                        Clinical Context
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-mist)]">
                        Clinical outcomes depend on the specific disease setting, combination partners, and careful surgical/safety timing.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Distilled 5-Chapter Story Map */}
                <div className="mt-10 rounded-xl border border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] p-6 sm:p-8">
                  <p className="font-mono-specimen text-xs uppercase tracking-[0.14em] text-[var(--bio-mab-cdr)]">
                    In 30 Seconds · Complete Story Map
                  </p>
                  <h2 className="font-display mt-2 text-[clamp(1.75rem,3vw,2.4rem)] leading-tight text-[var(--text-ivory)]">
                    The Architectural Intercept at a Glance
                  </h2>

                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    {[
                      [
                        "1. Tissue Pressure",
                        "Oxygen-short cells send a growth alarm.",
                        "text-[var(--bio-hypoxia)]",
                      ],
                      [
                        "2. Distress Beacon",
                        "Two-ended VEGF-A travels toward vessels.",
                        "text-[var(--bio-vegfa)]",
                      ],
                      [
                        "3. Molecular Cap",
                        "Bevacizumab blocks VEGF-A poles directly.",
                        "text-[var(--bio-mab-cdr)]",
                      ],
                      [
                        "4. Quieted Switch",
                        "Uncoupled receivers lower sprouting signals.",
                        "text-[var(--bio-endothelial)]",
                      ],
                      [
                        "5. Clinic & Eye Care",
                        "Paired cancer regimens plus eye-medicine insights.",
                        "text-[var(--text-ivory)]",
                      ],
                    ].map(([title, body, accent]) => (
                      <div
                        key={String(title)}
                        className="rounded-lg border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)]/75 p-3.5"
                      >
                        <p className={`font-mono-specimen text-[11px] uppercase tracking-[0.08em] ${accent}`}>
                          {title}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-mist)]">
                          {body}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Interactive Self-Check Before Provenance Archive */}
                <div className="-mx-4 mt-4 sm:-mx-6 lg:-mx-12">
                  <KnowledgeCheck
                    citationById={bundle.citationById}
                    onSelectCitation={setSelectedCitation}
                  />
                </div>

                {/* Historical Discovery Arc + Verified Provenance Ledger */}
                <div className="mt-16 grid grid-cols-1 gap-10 border-t border-[var(--bg-hairline-dark)] pt-14 lg:grid-cols-12">
                  <div className="lg:col-span-5">
                    <p className="font-mono-specimen text-xs uppercase tracking-[0.14em] text-[var(--bio-endothelial)]">
                      Beyond Oncology & Discovery History
                    </p>
                    <h2
                      id="epilogue-heading"
                      className="font-display mt-3 text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08] text-[var(--text-ivory)]"
                    >
                      {epilogueChapter.chapter_title}
                    </h2>
                    <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-[var(--text-ivory)]">
                      {readingDepth === "deep"
                        ? epilogueChapter.deep_science_explanation
                        : epilogueChapter.narrative}
                    </p>

                    {/* 1971–2020 Discovery Chronology Ribbon */}
                    <div className="mt-8 space-y-2.5 border-t border-[var(--bg-hairline-dark)] pt-6">
                      <p className="font-mono-specimen text-[11px] uppercase tracking-[0.12em] text-[var(--bio-vegfa)]">
                        Discovery Chronology (1971–2020)
                      </p>
                      <ol className="space-y-2">
                        {DISCOVERY_MILESTONES.map((ms) => {
                          const cite = bundle.citationById[ms.citationId];
                          return (
                            <li
                              key={ms.year}
                              className="rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian-elevated)] p-3"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono-specimen text-xs font-medium text-[var(--bio-mab-cdr)]">
                                  {ms.year} · {ms.scientist}
                                </span>
                                {cite && (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedCitation(cite)}
                                    className="font-mono-specimen min-h-[26px] rounded border border-[var(--bg-hairline-dark)] px-2 text-[10px] text-[var(--text-mist)] hover:border-[var(--bio-mab-cdr)] hover:text-[var(--text-ivory)]"
                                  >
                                    {ms.citationId}
                                  </button>
                                )}
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-[var(--text-mist)]">
                                {ms.breakthrough}
                              </p>
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  </div>

                  {/* Verified Citation Ledger with Source-Type Filters & Glossary Shortcut */}
                  <div className="rounded-xl border border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] p-6 lg:col-span-7">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--bg-hairline-dark)] pb-4">
                      <div>
                        <h3 className="font-mono-specimen text-xs uppercase tracking-[0.12em] text-[var(--bio-mab-cdr)]">
                          Scientific Provenance Ledger ({filteredCitations.length}/{bundle.citations.length} Sources)
                        </h3>
                        <p className="mt-1 text-xs text-[var(--text-mist)]">
                          Filter by source authority or select any record to inspect and copy full provenance.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setFocusedGlossaryTerm(null);
                            setGlossaryOpen(true);
                          }}
                          className="font-mono-specimen min-h-[30px] rounded border border-[var(--bio-vegfa)]/50 px-2.5 py-1 text-[10px] uppercase tracking-[0.06em] text-[var(--bio-vegfa)] transition hover:border-[var(--bio-vegfa)]"
                        >
                          Open Glossary ({bundle.glossary.length})
                        </button>
                        <span className="font-mono-specimen rounded border border-[var(--bg-hairline-dark)] px-2.5 py-1 text-[10px] uppercase tracking-[0.06em] text-[var(--bio-endothelial)]">
                          {bundle.sourceMode === "live_api"
                            ? "Live FastAPI Registry"
                            : "Verified Stage 1 Snapshot"}
                        </span>
                      </div>
                    </div>

                    {/* Source-Type Filter Controls */}
                    <div
                      role="group"
                      aria-label="Filter citations by source type"
                      className="mt-3 flex flex-wrap gap-1.5"
                    >
                      {(
                        [
                          ["all", `All (${bundle.citations.length})`],
                          [
                            "regulatory",
                            `Regulatory (${
                              bundle.citations.filter((c) =>
                                c.source_type.startsWith("regulatory_")
                              ).length
                            })`,
                          ],
                          [
                            "peer_reviewed",
                            `Peer-Reviewed (${
                              bundle.citations.filter((c) =>
                                c.source_type.startsWith("peer_reviewed_")
                              ).length
                            })`,
                          ],
                        ] as const
                      ).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={citationFilter === key}
                          onClick={() => setCitationFilter(key)}
                          className={`font-mono-specimen min-h-[30px] rounded border px-2.5 py-1 text-[10px] uppercase tracking-[0.06em] transition ${
                            citationFilter === key
                              ? "border-[var(--bio-mab-cdr)] bg-[rgba(76,201,240,0.14)] text-[var(--text-ivory)]"
                              : "border-[var(--bg-hairline-dark)] text-[var(--text-mist)] hover:text-[var(--text-ivory)]"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    <ul className="mt-4 divide-y divide-[var(--bg-hairline-dark)]">
                      {filteredCitations.map((citation) => (
                        <li key={citation.citation_id} className="py-3">
                          <button
                            type="button"
                            onClick={() => setSelectedCitation(citation)}
                            className="group flex w-full items-start justify-between gap-4 text-left"
                          >
                            <div>
                              <span className="font-mono-specimen text-[11px] text-[var(--bio-mab-cdr)] group-hover:underline">
                                {citation.citation_id}
                              </span>
                              <p className="mt-0.5 text-sm font-medium text-[var(--text-ivory)]">
                                {citation.title}
                              </p>
                              <p className="text-xs text-[var(--text-mist)]">
                                {citation.authors_or_organization} · {citation.journal_or_authority} ({citation.publication_date})
                              </p>
                            </div>
                            <span className="font-mono-specimen shrink-0 text-[11px] text-[var(--text-mist)] group-hover:text-[var(--bio-mab-cdr)]">
                              Inspect →
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </section>
          )}
        </main>

        <footer className="border-t border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)] py-8">
          <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-4 text-xs text-[var(--text-mist)] sm:px-6 lg:px-12">
            <div>
              <span className="font-mono-specimen uppercase tracking-[0.12em] text-[var(--text-ivory)]">
                THE SIGNAL
              </span>{" "}
              · Educational scientific communication only (not medical advice). Public open access — no sign-in required.
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono-specimen text-[11px]">
              <button
                type="button"
                aria-pressed={forceReducedMotion}
                onClick={() => setForceReducedMotion((v) => !v)}
                className="min-h-[30px] rounded border border-[var(--bg-hairline-dark)] px-2.5 py-1 text-[10px] uppercase tracking-[0.06em] text-[var(--text-mist)] transition hover:border-[var(--bio-mab-cdr)] hover:text-[var(--text-ivory)]"
              >
                {forceReducedMotion ? "Motion: Reduced" : "Motion: Auto"}
              </button>
              <span>
                Dataset {bundle.datasetVersion} · SHA-256{" "}
                {bundle.contentHash.slice(0, 12)}
              </span>
            </div>
          </div>
        </footer>

        <GlossaryDrawer
          isOpen={glossaryOpen}
          glossary={bundle.glossary}
          citationById={bundle.citationById}
          readingDepth={readingDepth}
          focusedTermId={focusedGlossaryTerm}
          onClearFocusedTerm={clearFocusedGlossaryTerm}
          onClose={closeGlossary}
          onNavigateToChapter={navigateToChapter}
          onSelectCitation={(cite) => {
            setGlossaryOpen(false);
            setSelectedCitation(cite);
          }}
        />

        <CitationDrawer
          citation={selectedCitation}
          onClose={() => setSelectedCitation(null)}
        />
      </div>
    </ErrorBoundary>
  );
}
