"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ReadingDepth } from "@/components/TopNavBar";
import { CitationRecord, GlossaryRecord } from "@/lib/schemas";

interface GlossaryDrawerProps {
  isOpen: boolean;
  glossary: GlossaryRecord[];
  citationById: Record<string, CitationRecord>;
  readingDepth: ReadingDepth;
  focusedTermId?: string | null;
  onClearFocusedTerm?: () => void;
  onClose: () => void;
  onNavigateToChapter: (chapterId: string) => void;
  onSelectCitation: (citation: CitationRecord) => void;
}

const TERM_CHAPTER_MAP: Record<string, { chapterId: string; label: string }> = {
  "hypoxia": { chapterId: "prologue", label: "Prologue · Two Millimetres" },
  "angiogenesis": { chapterId: "prologue", label: "Prologue · Two Millimetres" },
  "vegf-a": { chapterId: "chapter-01", label: "Ch. 01 · The Distress Signal" },
  "homodimer": { chapterId: "chapter-01", label: "Ch. 01 · The Distress Signal" },
  "endothelial-cell": { chapterId: "chapter-02", label: "Ch. 02 · The Vessel Wall" },
  "vegfr-2": { chapterId: "chapter-02", label: "Ch. 02 · The Vessel Wall" },
  "vegfr-1": { chapterId: "chapter-02", label: "Ch. 02 · The Vessel Wall" },
  "bevacizumab": { chapterId: "chapter-04", label: "Ch. 04 · Enter the Intercept" },
  "humanized-igg1": { chapterId: "chapter-04", label: "Ch. 04 · Enter the Intercept" },
  "steric-occlusion": { chapterId: "chapter-04", label: "Ch. 04 · Enter the Intercept" },
  "vascular-normalization": { chapterId: "chapter-05", label: "Ch. 05 · Signal Never Lands" },
  "interstitial-fluid-pressure": { chapterId: "chapter-03", label: "Ch. 03 · The Switch Flips" },
};

export function GlossaryDrawer({
  isOpen,
  glossary,
  citationById,
  readingDepth,
  focusedTermId = null,
  onClearFocusedTerm,
  onClose,
  onNavigateToChapter,
  onSelectCitation,
}: GlossaryDrawerProps) {
  const [query, setQuery] = useState("");
  const [showTechnical, setShowTechnical] = useState(readingDepth === "deep");
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef<boolean>(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    setShowTechnical(readingDepth === "deep");
  }, [readingDepth]);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      if (document.activeElement instanceof HTMLElement) {
        previousFocusRef.current = document.activeElement;
      }
      closeButtonRef.current?.focus();
    } else if (!isOpen && wasOpenRef.current) {
      setQuery("");
      if (previousFocusRef.current && previousFocusRef.current.isConnected) {
        previousFocusRef.current.focus();
      }
      previousFocusRef.current = null;
    }
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseRef.current();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const filteredTerms = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) {
      return glossary.filter(
        (item) =>
          item.term.toLowerCase().includes(q) ||
          item.expanded_name.toLowerCase().includes(q) ||
          item.plain_definition.toLowerCase().includes(q) ||
          item.technical_definition.toLowerCase().includes(q)
      );
    }
    if (focusedTermId) {
      const focusedMatch = glossary.filter((item) => item.term_id === focusedTermId);
      if (focusedMatch.length > 0) return focusedMatch;
    }
    return glossary;
  }, [focusedTermId, glossary, query]);

  if (!isOpen) return null;

  return (
    <div
      id="scientific-glossary-drawer"
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="glossary-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="flex h-full w-full max-w-xl flex-col border-l border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] text-[var(--text-ivory)]">
        {/* Sticky Drawer Header & Controls */}
        <div className="border-b border-[var(--bg-hairline-dark)] p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono-specimen text-xs uppercase tracking-[0.14em] text-[var(--bio-mab-cdr)]">
                Verified Terminology · {glossary.length} Terms
              </p>
              <h2
                id="glossary-drawer-title"
                className="font-display mt-1 text-2xl leading-tight text-[var(--text-ivory)]"
              >
                Scientific Glossary
              </h2>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close scientific glossary"
              className="min-h-[40px] min-w-[44px] rounded border border-[var(--bg-hairline-dark)] px-3 text-xs font-medium text-[var(--text-ivory)] transition hover:border-[var(--bio-mab-cdr)]"
            >
              Close
            </button>
          </div>

          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <label htmlFor="glossary-search-input" className="sr-only">
              Search glossary terms
            </label>
            <input
              ref={searchInputRef}
              id="glossary-search-input"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (focusedTermId && onClearFocusedTerm) onClearFocusedTerm();
              }}
              placeholder="Filter terms (e.g. VEGF-A, dimer, normalization)…"
              className="min-h-[38px] w-full rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)] px-3 py-1.5 text-xs text-[var(--text-ivory)] placeholder:text-[var(--text-mist)]/70 focus:border-[var(--bio-mab-cdr)]"
            />

            <div
              role="group"
              aria-label="Glossary definition depth"
              className="inline-flex shrink-0 rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)] p-0.5"
            >
              <button
                type="button"
                aria-pressed={!showTechnical}
                onClick={() => setShowTechnical(false)}
                className={`min-h-[32px] whitespace-nowrap rounded-sm px-2.5 text-[11px] font-medium transition ${
                  !showTechnical
                    ? "bg-[var(--text-ivory)] text-[var(--bg-obsidian)]"
                    : "text-[var(--text-mist)] hover:text-[var(--text-ivory)]"
                }`}
              >
                Plain English
              </button>
              <button
                type="button"
                aria-pressed={showTechnical}
                onClick={() => setShowTechnical(true)}
                className={`min-h-[32px] whitespace-nowrap rounded-sm px-2.5 text-[11px] font-medium transition ${
                  showTechnical
                    ? "bg-[var(--bio-mab-cdr)] text-[var(--bg-obsidian)]"
                    : "text-[var(--text-mist)] hover:text-[var(--text-ivory)]"
                }`}
              >
                Technical
              </button>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono-specimen text-[10px] uppercase tracking-[0.08em] text-[var(--text-mist)]">
              Showing {filteredTerms.length} of {glossary.length} source-verified entries
            </p>
            {focusedTermId && !query.trim() && onClearFocusedTerm && (
              <button
                type="button"
                onClick={() => {
                  onClearFocusedTerm();
                  searchInputRef.current?.focus();
                }}
                className="font-mono-specimen min-h-[26px] rounded border border-[var(--bio-mab-cdr)]/60 px-2 text-[10px] uppercase tracking-[0.06em] text-[var(--bio-mab-cdr)] transition hover:border-[var(--bio-mab-cdr)] hover:bg-[rgba(76,201,240,0.12)]"
              >
                Show all {glossary.length} terms
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Terms List */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {filteredTerms.length === 0 ? (
            <div className="rounded-lg border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)] p-5 text-center">
              <p className="text-sm text-[var(--text-ivory)]">
                No glossary terms match “{query}”.
              </p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="font-mono-specimen mt-3 min-h-[32px] rounded border border-[var(--bio-mab-cdr)] px-3 text-xs text-[var(--bio-mab-cdr)]"
              >
                Clear search
              </button>
            </div>
          ) : (
            <ul className="space-y-3">
              {filteredTerms.map((item) => {
                const chapterLink = TERM_CHAPTER_MAP[item.term_id];
                return (
                  <li
                    key={item.term_id}
                    className="rounded-lg border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)]/85 p-4"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-base font-semibold text-[var(--text-ivory)]">
                        {item.term}
                      </h3>
                      <span className="font-mono-specimen text-[10px] text-[var(--bio-vegfa)]">
                        {item.expanded_name}
                      </span>
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-ivory)]">
                      {item.plain_definition}
                    </p>

                    {showTechnical && (
                      <div className="mt-2.5 border-t border-[var(--bg-hairline-dark)] pt-2.5">
                        <p className="font-mono-specimen text-[10px] uppercase tracking-[0.08em] text-[var(--bio-mab-cdr)]">
                          Technical Detail
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--text-mist)]">
                          {item.technical_definition}
                        </p>
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--bg-hairline-dark)] pt-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {item.citation_ids.map((cid) => {
                          const cite = citationById[cid];
                          if (!cite) return null;
                          return (
                            <button
                              key={cid}
                              type="button"
                              onClick={() => onSelectCitation(cite)}
                              className="font-mono-specimen min-h-[26px] rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] px-2 text-[10px] text-[var(--bio-mab-cdr)] hover:border-[var(--bio-mab-cdr)]"
                            >
                              {cid}
                            </button>
                          );
                        })}
                      </div>

                      {chapterLink && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onNavigateToChapter(chapterLink.chapterId);
                          }}
                          className="font-mono-specimen min-h-[28px] rounded border border-[var(--bg-hairline-dark)] px-2.5 text-[10px] text-[var(--bio-endothelial)] transition hover:border-[var(--bio-endothelial)]"
                        >
                          {chapterLink.label} →
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
