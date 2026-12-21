"use client";

import { useEffect, useRef, useState } from "react";
import { CitationRecord } from "@/lib/schemas";

interface CitationDrawerProps {
  citation: CitationRecord | null;
  onClose: () => void;
}

const SOURCE_TYPE_LABELS: Record<CitationRecord["source_type"], string> = {
  regulatory_label: "Current Regulatory Label",
  regulatory_historical: "Historical Regulatory Record",
  regulatory_assessment: "Regulatory Assessment",
  peer_reviewed_primary: "Peer-Reviewed Primary Study",
  peer_reviewed_review: "Peer-Reviewed Review",
};

export function formatCitationText(citation: CitationRecord): string {
  const parts = [
    `[${citation.citation_id}]`,
    `${citation.authors_or_organization}.`,
    `"${citation.title}."`,
    `${citation.journal_or_authority} (${citation.publication_date}).`,
  ];
  if (citation.label_version) parts.push(`Label: ${citation.label_version}.`);
  if (citation.pmid) parts.push(`PMID: ${citation.pmid}.`);
  if (citation.doi) parts.push(`DOI: ${citation.doi}.`);
  if (citation.pdb_id) parts.push(`PDB: ${citation.pdb_id}.`);
  parts.push(`URL: ${citation.official_url}`);
  return parts.join(" ");
}

export function CitationDrawer({ citation, onClose }: CitationDrawerProps) {
  const [copied, setCopied] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setCopied(false);
  }, [citation]);

  const handleCopyCitation = async () => {
    if (!citation) return;
    const formatted = formatCitationText(citation);
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(formatted);
      } else {
        const ta = document.createElement("textarea");
        ta.value = formatted;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  useEffect(() => {
    if (!citation) {
      if (previousFocusRef.current) {
        previousFocusRef.current.focus();
        previousFocusRef.current = null;
      }
      return;
    }

    if (document.activeElement instanceof HTMLElement) {
      previousFocusRef.current = document.activeElement;
    }
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [citation, onClose]);

  if (!citation) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="citation-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto border-l border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] p-6 text-[var(--text-ivory)] sm:p-8">
        <div>
          <div className="flex items-start justify-between gap-4 border-b border-[var(--bg-hairline-dark)] pb-4">
            <div>
              <p className="font-mono-specimen text-xs uppercase tracking-[0.12em] text-[var(--bio-mab-cdr)]">
                Verified Provenance · {citation.citation_id}
              </p>
              <p className="mt-1 text-xs text-[var(--text-mist)]">
                {SOURCE_TYPE_LABELS[citation.source_type]}
              </p>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close citation details"
              className="min-h-[44px] min-w-[44px] rounded border border-[var(--bg-hairline-dark)] px-3 text-xs font-medium text-[var(--text-ivory)] transition hover:border-[var(--bio-mab-cdr)]"
            >
              Close
            </button>
          </div>

          <h2
            id="citation-drawer-title"
            className="font-display mt-6 text-2xl leading-snug text-[var(--text-ivory)]"
          >
            {citation.title}
          </h2>

          <dl className="mt-5 space-y-3 border-y border-[var(--bg-hairline-dark)] py-4 text-sm">
            <div>
              <dt className="font-mono-specimen text-[11px] uppercase tracking-[0.08em] text-[var(--text-mist)]">
                Authors / Authority
              </dt>
              <dd className="mt-0.5 text-[var(--text-ivory)]">
                {citation.authors_or_organization}
              </dd>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <dt className="font-mono-specimen text-[11px] uppercase tracking-[0.08em] text-[var(--text-mist)]">
                  Publication / Date
                </dt>
                <dd className="mt-0.5 text-[var(--text-ivory)]">
                  {citation.publication_date}
                </dd>
              </div>
              <div>
                <dt className="font-mono-specimen text-[11px] uppercase tracking-[0.08em] text-[var(--text-mist)]">
                  Source Registry
                </dt>
                <dd className="mt-0.5 text-[var(--text-ivory)]">
                  {citation.journal_or_authority}
                </dd>
              </div>
            </div>

            {(citation.pmid || citation.doi || citation.pdb_id) && (
              <div className="flex flex-wrap gap-2 pt-1">
                {citation.pmid && (
                  <span className="font-mono-specimen rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)] px-2.5 py-1 text-xs text-[var(--bio-endothelial)]">
                    PMID: {citation.pmid}
                  </span>
                )}
                {citation.pdb_id && (
                  <span className="font-mono-specimen rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)] px-2.5 py-1 text-xs text-[var(--bio-mab-cdr)]">
                    PDB: {citation.pdb_id}
                  </span>
                )}
                {citation.doi && (
                  <span className="font-mono-specimen rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)] px-2.5 py-1 text-xs text-[var(--text-mist)]">
                    DOI: {citation.doi}
                  </span>
                )}
              </div>
            )}

            {citation.label_version && (
              <div>
                <dt className="font-mono-specimen text-[11px] uppercase tracking-[0.08em] text-[var(--bio-vegfa)]">
                  Applicable Label Version
                </dt>
                <dd className="mt-0.5 text-[var(--text-ivory)]">
                  {citation.label_version}
                </dd>
              </div>
            )}

            {citation.historical_context && (
              <div>
                <dt className="font-mono-specimen text-[11px] uppercase tracking-[0.08em] text-[var(--bio-vegfa)]">
                  Historical Context
                </dt>
                <dd className="mt-0.5 text-sm leading-relaxed text-[var(--text-mist)]">
                  {citation.historical_context}
                </dd>
              </div>
            )}
          </dl>

          <div className="mt-5">
            <p className="font-mono-specimen text-[11px] uppercase tracking-[0.08em] text-[var(--text-mist)]">
              Supported Claims in THE SIGNAL
            </p>
            <ul className="mt-2.5 space-y-2 text-sm text-[var(--text-ivory)]">
              {citation.supported_claims.map((claim) => (
                <li
                  key={claim}
                  className="flex gap-2.5 leading-relaxed text-[var(--text-mist)]"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--bio-endothelial)]"
                  />
                  <span>{claim}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-[var(--bg-hairline-dark)] pt-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={citation.official_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded border border-[var(--bio-mab-cdr)] px-4 py-2 text-sm font-medium text-[var(--bio-mab-cdr)] transition hover:bg-[var(--bio-mab-cdr)] hover:text-[var(--bg-obsidian)]"
            >
              Open official source record
              <span aria-hidden="true">↗</span>
            </a>
            <button
              type="button"
              onClick={handleCopyCitation}
              className="font-mono-specimen inline-flex min-h-[44px] items-center gap-2 rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)] px-3.5 py-2 text-xs uppercase tracking-[0.06em] text-[var(--text-ivory)] transition hover:border-[var(--bio-mab-cdr)]"
            >
              {copied ? "Citation copied ✓" : "Copy citation"}
            </button>
          </div>
          <p aria-live="polite" className="font-mono-specimen mt-2 text-[11px] text-[var(--text-mist)]">
            {copied ? "Formatted reference copied to clipboard · " : ""}
            Verified access date: {citation.access_date}
          </p>
        </div>
      </aside>
    </div>
  );
}
