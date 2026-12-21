"use client";

import { useEffect, useState } from "react";
import { ChapterRecord } from "@/lib/schemas";

export type ReadingDepth = "plain" | "deep";

interface TopNavBarProps {
  chapters: ChapterRecord[];
  activeChapterId: string;
  readingDepth: ReadingDepth;
  glossaryCount?: number;
  onChangeReadingDepth: (depth: ReadingDepth) => void;
  onSelectChapter: (chapterId: string) => void;
  onOpenGlossary?: () => void;
}

export function TopNavBar({
  chapters,
  activeChapterId,
  readingDepth,
  glossaryCount = 12,
  onChangeReadingDepth,
  onSelectChapter,
  onOpenGlossary,
}: TopNavBarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const activeIndex = Math.max(
    0,
    chapters.findIndex((c) => c.chapter_id === activeChapterId)
  );
  const activeChapter = chapters[activeIndex];

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--bg-hairline-dark)] bg-[rgba(8,11,16,0.92)] backdrop-blur-md">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-x-2.5 gap-y-1.5 px-3 py-1.5 sm:h-16 sm:flex-nowrap sm:px-6 sm:py-0 lg:px-12">
          {/* Brand Identity */}
          <div className="flex min-w-0 items-center gap-3">
            <a
              href="#prologue"
              onClick={(e) => {
                e.preventDefault();
                onSelectChapter("prologue");
              }}
              className="font-mono-specimen shrink-0 whitespace-nowrap text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-ivory)] hover:text-[var(--bio-mab-cdr)]"
            >
              THE SIGNAL
            </a>
            <span
              aria-hidden="true"
              className="hidden h-3.5 w-px bg-[var(--bg-hairline-dark-strong)] sm:inline-block"
            />
            <span className="hidden truncate text-xs text-[var(--text-mist)] md:inline">
              {activeChapter ? activeChapter.chapter_title : "Two Millimetres"}
            </span>
          </div>

          {/* Accurate Chapter Progress Stepper (Desktop) */}
          <nav
            aria-label="Chapter progress"
            className="hidden items-center gap-1.5 lg:flex"
          >
            {chapters.map((chapter, idx) => {
              const isActive = chapter.chapter_id === activeChapterId;
              const label =
                chapter.order === 0
                  ? "Prologue"
                  : chapter.chapter_id === "epilogue"
                  ? "Epilogue"
                  : `0${chapter.order}`;
              return (
                <button
                  key={chapter.chapter_id}
                  type="button"
                  onClick={() => onSelectChapter(chapter.chapter_id)}
                  aria-current={isActive ? "step" : undefined}
                  title={`${label}: ${chapter.chapter_title}`}
                  className={`font-mono-specimen flex min-h-[36px] items-center gap-1.5 rounded px-2.5 py-1 text-[11px] uppercase tracking-[0.06em] transition ${
                    isActive
                      ? "border border-[var(--bio-mab-cdr)] bg-[rgba(76,201,240,0.12)] text-[var(--text-ivory)]"
                      : idx < activeIndex
                      ? "text-[var(--bio-endothelial)] hover:bg-white/5"
                      : "text-[var(--text-mist)] hover:bg-white/5 hover:text-[var(--text-ivory)]"
                  }`}
                >
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Mobile Chapter Index + Glossary Buttons */}
          <div className="flex items-center gap-1.5 sm:order-3">
            {onOpenGlossary && (
              <button
                type="button"
                onClick={onOpenGlossary}
                aria-controls="scientific-glossary-drawer"
                className="font-mono-specimen inline-flex min-h-[34px] shrink-0 items-center gap-1 whitespace-nowrap rounded border border-[var(--bg-hairline-dark)] px-2.5 text-[10px] uppercase tracking-[0.08em] text-[var(--text-mist)] transition hover:border-[var(--bio-mab-cdr)] hover:text-[var(--text-ivory)] sm:min-h-[36px] sm:text-[11px]"
              >
                <span>Glossary</span>
                <span aria-hidden="true" className="text-[var(--bio-vegfa)]">
                  {glossaryCount}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-expanded={drawerOpen}
              aria-controls="chapter-index-drawer"
              className="font-mono-specimen inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded border border-[var(--bg-hairline-dark)] px-2.5 text-[10px] uppercase tracking-[0.08em] text-[var(--text-ivory)] transition hover:border-[var(--bio-mab-cdr)] sm:min-h-[38px] sm:px-3 sm:text-[11px] lg:hidden"
            >
              <span>Chapters</span>
              <span aria-hidden="true" className="text-[var(--bio-mab-cdr)]">
                {activeIndex + 1}/{chapters.length}
              </span>
            </button>
          </div>

          {/* Reading Depth Toggle (clean second line on mobile <640px, inline on >=640px) */}
          <div className="flex w-full items-center justify-between border-t border-[var(--bg-hairline-dark)] pt-1.5 sm:order-2 sm:w-auto sm:border-t-0 sm:pt-0">
            <span className="font-mono-specimen text-[10px] uppercase tracking-[0.08em] text-[var(--text-mist)] sm:hidden">
              Reading layer
            </span>
            <div
              role="group"
              aria-label="Explanation depth"
              className="inline-flex shrink-0 rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] p-0.5"
            >
              <button
                type="button"
                aria-pressed={readingDepth === "plain"}
                onClick={() => onChangeReadingDepth("plain")}
                className={`min-h-[30px] whitespace-nowrap rounded-sm px-2.5 text-[11px] font-medium transition sm:min-h-[34px] sm:text-xs ${
                  readingDepth === "plain"
                    ? "bg-[var(--text-ivory)] text-[var(--bg-obsidian)]"
                    : "text-[var(--text-mist)] hover:text-[var(--text-ivory)]"
                }`}
              >
                Plain English
              </button>
              <button
                type="button"
                aria-pressed={readingDepth === "deep"}
                onClick={() => onChangeReadingDepth("deep")}
                className={`min-h-[30px] whitespace-nowrap rounded-sm px-2.5 text-[11px] font-medium transition sm:min-h-[34px] sm:text-xs ${
                  readingDepth === "deep"
                    ? "bg-[var(--bio-mab-cdr)] text-[var(--bg-obsidian)]"
                    : "text-[var(--text-mist)] hover:text-[var(--text-ivory)]"
                }`}
              >
                Deep Science
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Chapter Drawer */}
      {drawerOpen && (
        <div
          id="chapter-index-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Chapter index"
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-[2px] lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <nav className="flex h-full w-full max-w-sm flex-col overflow-y-auto border-l border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] p-6">
            <div className="flex items-center justify-between border-b border-[var(--bg-hairline-dark)] pb-4">
              <span className="font-mono-specimen text-xs uppercase tracking-[0.14em] text-[var(--bio-mab-cdr)]">
                Narrative Index
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="min-h-[44px] min-w-[44px] rounded border border-[var(--bg-hairline-dark)] px-3 text-xs text-[var(--text-ivory)]"
              >
                Close
              </button>
            </div>
            <ul className="mt-4 space-y-2">
              {chapters.map((chapter) => {
                const isActive = chapter.chapter_id === activeChapterId;
                const prefix =
                  chapter.order === 0
                    ? "PROLOGUE"
                    : chapter.chapter_id === "epilogue"
                    ? "EPILOGUE"
                    : `CHAPTER 0${chapter.order}`;
                return (
                  <li key={chapter.chapter_id}>
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerOpen(false);
                        onSelectChapter(chapter.chapter_id);
                      }}
                      aria-current={isActive ? "step" : undefined}
                      className={`w-full rounded border px-4 py-3 text-left transition ${
                        isActive
                          ? "border-[var(--bio-mab-cdr)] bg-[rgba(76,201,240,0.1)]"
                          : "border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)] hover:border-[var(--bg-hairline-dark-strong)]"
                      }`}
                    >
                      <span className="font-mono-specimen block text-[10px] uppercase tracking-[0.1em] text-[var(--bio-mab-cdr)]">
                        {prefix}
                      </span>
                      <span className="mt-0.5 block text-sm font-medium text-[var(--text-ivory)]">
                        {chapter.chapter_title}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      )}
    </>
  );
}
