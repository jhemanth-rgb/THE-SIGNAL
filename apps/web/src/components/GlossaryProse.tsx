"use client";

import { Fragment } from "react";

interface GlossaryMatchRule {
  pattern: RegExp;
  termId: string;
  label: string;
}

const GLOSSARY_MATCH_RULES: GlossaryMatchRule[] = [
  {
    pattern: /\binterstitial fluid pressure\b/i,
    termId: "interstitial-fluid-pressure",
    label: "interstitial fluid pressure",
  },
  {
    pattern: /\bvascular normalization\b/i,
    termId: "vascular-normalization",
    label: "vascular normalization",
  },
  {
    pattern: /\bsteric occlusion\b/i,
    termId: "steric-occlusion",
    label: "steric occlusion",
  },
  {
    pattern: /\bhumanized (?:monoclonal )?IgG1(?: antibody)?\b/i,
    termId: "humanized-igg1",
    label: "humanized IgG1 antibody",
  },
  {
    pattern: /\bendothelial cells?\b/i,
    termId: "endothelial-cell",
    label: "endothelial cells",
  },
  {
    pattern: /\bVEGFR-2\b/,
    termId: "vegfr-2",
    label: "VEGFR-2",
  },
  {
    pattern: /\bVEGFR-1\b/,
    termId: "vegfr-1",
    label: "VEGFR-1",
  },
  {
    pattern: /\bVEGF-A\b/,
    termId: "vegf-a",
    label: "VEGF-A",
  },
  {
    pattern: /\bBevacizumab\b/i,
    termId: "bevacizumab",
    label: "bevacizumab",
  },
  {
    pattern: /\bhomodimers?\b/i,
    termId: "homodimer",
    label: "homodimer",
  },
  {
    pattern: /\bangiogenesis\b/i,
    termId: "angiogenesis",
    label: "angiogenesis",
  },
  {
    pattern: /\b(?:hypoxia|HIF-1alpha|HIF-1α)\b/i,
    termId: "hypoxia",
    label: "hypoxia & HIF-1alpha",
  },
];

interface GlossaryProseProps {
  text: string;
  onOpenGlossaryTerm: (termId: string) => void;
  maxLinks?: number;
  tone?: "dark" | "stone";
}

/**
 * Renders explanatory text with unobtrusive inline links for the first occurrence
 * of key scientific terms (capped at `maxLinks` per paragraph to prevent clutter).
 */
export function GlossaryProse({
  text,
  onOpenGlossaryTerm,
  maxLinks = 3,
  tone = "dark",
}: GlossaryProseProps) {
  type Segment =
    | { kind: "text"; value: string }
    | { kind: "term"; value: string; termId: string; label: string };

  const segments: Segment[] = [];
  const usedTerms = new Set<string>();
  let remaining = text;
  let linkCount = 0;

  while (remaining.length > 0 && linkCount < maxLinks) {
    let earliestIdx = -1;
    let earliestMatch: RegExpExecArray | null = null;
    let earliestRule: GlossaryMatchRule | null = null;

    for (const rule of GLOSSARY_MATCH_RULES) {
      if (usedTerms.has(rule.termId)) continue;
      const m = rule.pattern.exec(remaining);
      if (m && (earliestIdx === -1 || m.index < earliestIdx)) {
        earliestIdx = m.index;
        earliestMatch = m;
        earliestRule = rule;
      }
    }

    if (earliestIdx === -1 || !earliestMatch || !earliestRule) {
      break;
    }

    if (earliestIdx > 0) {
      segments.push({ kind: "text", value: remaining.slice(0, earliestIdx) });
    }

    segments.push({
      kind: "term",
      value: earliestMatch[0],
      termId: earliestRule.termId,
      label: earliestRule.label,
    });

    usedTerms.add(earliestRule.termId);
    linkCount += 1;
    remaining = remaining.slice(earliestIdx + earliestMatch[0].length);
  }

  if (remaining.length > 0) {
    segments.push({ kind: "text", value: remaining });
  }

  const linkClasses =
    tone === "stone"
      ? "inline cursor-pointer rounded-xs border-b border-dotted border-[#0B5D78]/70 font-medium text-inherit transition hover:border-solid hover:text-[#0B5D78] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B5D78]"
      : "inline cursor-pointer rounded-xs border-b border-dotted border-[var(--bio-mab-cdr)]/75 font-medium text-inherit transition hover:border-solid hover:text-[var(--bio-mab-cdr)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--bio-mab-cdr)]";

  return (
    <>
      {segments.map((seg, idx) =>
        seg.kind === "text" ? (
          <Fragment key={idx}>{seg.value}</Fragment>
        ) : (
          <button
            key={`${seg.termId}-${idx}`}
            type="button"
            onClick={() => onOpenGlossaryTerm(seg.termId)}
            aria-label={`Open glossary definition for ${seg.label}`}
            title={`Glossary: ${seg.label}`}
            className={linkClasses}
          >
            {seg.value}
          </button>
        )
      )}
    </>
  );
}
