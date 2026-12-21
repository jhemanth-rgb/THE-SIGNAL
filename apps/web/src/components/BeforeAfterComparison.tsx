"use client";

import { useEffect, useState } from "react";

interface BeforeAfterComparisonProps {
  reducedMotion?: boolean;
}

type CompareViewMode = "split" | "state_a" | "state_b";

/**
 * Elevated comparative composition for Chapter 05 — The Biological Consequence.
 * Contrasts State A (VEGF-A available to bridge endothelial VEGFR-2) against
 * State B (VEGF-A bound by Bevacizumab, reducing receptor interaction) on a shared
 * vascular baseline without inventing efficacy percentages or claiming tumour starvation.
 */
export function BeforeAfterComparison({
  reducedMotion = false,
}: BeforeAfterComparisonProps) {
  const [viewMode, setViewMode] = useState<CompareViewMode>("split");
  const [isAnimating, setIsAnimating] = useState<boolean>(!reducedMotion);
  const [pulsePhase, setPulsePhase] = useState<number>(0);

  useEffect(() => {
    setIsAnimating(!reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    if (!isAnimating || reducedMotion) return;
    let rafId = 0;
    let startTs = performance.now();
    const tick = (now: number) => {
      const elapsed = (now - startTs) / 1000;
      if (elapsed >= 0.08) {
        startTs = now;
        setPulsePhase((p) => (p + 0.08) % (Math.PI * 2));
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isAnimating, reducedMotion]);

  const showA = viewMode === "split" || viewMode === "state_a";
  const showB = viewMode === "split" || viewMode === "state_b";
  const activeMotion = isAnimating && !reducedMotion;
  const waveOffset = activeMotion ? Math.sin(pulsePhase) * 2.5 : 0;
  const flowShift = activeMotion ? ((pulsePhase / (Math.PI * 2)) * 28) % 28 : 8;

  return (
    <div
      data-animating={activeMotion ? "true" : "false"}
      className="space-y-4"
    >
      {/* Top Bar: Controls & Motion Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono-specimen text-[10px] uppercase tracking-[0.08em] text-[var(--text-mist)]">
            Shared Vascular Baseline Comparison
          </span>
          <button
            type="button"
            disabled={reducedMotion}
            aria-pressed={!isAnimating}
            onClick={() => setIsAnimating((v) => !v)}
            className="font-mono-specimen min-h-[26px] rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)] px-2 text-[10px] uppercase tracking-[0.06em] text-[var(--text-ivory)] transition hover:border-[var(--bio-mab-cdr)] disabled:opacity-50"
          >
            {reducedMotion
              ? "Reduced Motion"
              : activeMotion
              ? "Pause Motion"
              : "Resume Motion"}
          </button>
        </div>

        <div
          role="group"
          aria-label="Compare VEGF-A available versus bound by Bevacizumab"
          className="inline-flex rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)] p-0.5"
        >
          {(
            [
              ["split", "Side-by-Side"],
              ["state_a", "State A: Available"],
              ["state_b", "State B: Intercepted"],
            ] as const
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              aria-pressed={viewMode === mode}
              onClick={() => setViewMode(mode)}
              className={`min-h-[28px] rounded-sm px-2.5 text-[11px] font-medium transition ${
                viewMode === mode
                  ? "bg-[var(--bio-mab-cdr)] text-[var(--bg-obsidian)]"
                  : "text-[var(--text-mist)] hover:text-[var(--text-ivory)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Central Synchronized Comparative Statement */}
      <div className="rounded-lg border border-[var(--bio-mab-cdr)]/30 bg-[var(--bg-obsidian)]/85 px-4 py-3 text-center">
        <p className="text-xs leading-relaxed text-[var(--text-ivory)] sm:text-sm">
          <strong className="font-medium text-[var(--bio-mab-cdr)]">
            Core Consequence:
          </strong>{" "}
          Blocking <span className="text-[var(--bio-vegfa)]">VEGF-A</span> in extracellular fluid reduces its ability to bridge endothelial{" "}
          <span className="text-[var(--bio-endothelial)]">VEGFR-2</span> receptors—dampening sprouting signals without eliminating existing blood vessels, guaranteeing tumour starvation, or producing universal normalization in every patient.
        </p>
      </div>

      {/* Two Contrasting Biological Environments Sharing One Endothelial Horizon */}
      <div
        className={`grid gap-4 ${
          viewMode === "split" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
        }`}
      >
        {showA && (
          <article
            aria-label="State A: VEGF-A Available"
            className="rounded-xl border border-[var(--bio-vegfa)]/45 bg-[linear-gradient(180deg,rgba(217,93,57,0.08)_0%,#080B10_55%)] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-specimen text-[10px] uppercase tracking-[0.12em] text-[var(--bio-vegfa)]">
                State A · VEGF-A Available
              </span>
              <span className="font-mono-specimen rounded border border-[var(--bio-signal-on)]/40 bg-[rgba(244,162,97,0.12)] px-2 py-0.5 text-[9.5px] text-[var(--bio-signal-on)]">
                Receptor Signalling Active
              </span>
            </div>

            <svg
              viewBox="0 0 320 205"
              className="mt-3 h-auto w-full rounded-lg border border-[var(--bg-hairline-dark)] bg-[#070A0F]"
              role="img"
              aria-label="Diagram of State A showing unblocked two-lobed VEGF-A bridging two VEGFR-2 endothelial receptors, activating intracellular signalling, widening vessel seams, and driving irregular new vascular sprouts"
            >
              {/* Chaotic branching vascular sprout driven by active signalling */}
              <path
                d={`M 235 128 C 235 98, 260 ${74 + waveOffset * 0.8}, 256 ${52 + waveOffset}`}
                fill="none"
                stroke="#D95D39"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                d={`M 256 ${52 + waveOffset} L ${246 - waveOffset} 38 M 256 ${52 + waveOffset} L ${268 + waveOffset} 40`}
                fill="none"
                stroke="#F4A261"
                strokeWidth="1.2"
              />
              <text
                x="255"
                y="26"
                textAnchor="middle"
                fill="#D95D39"
                fontSize="8"
                fontFamily="var(--font-mono)"
              >
                CHAOTIC SPROUT
              </text>

              {/* Free VEGF-A homodimer docking onto bridged VEGFR-2 */}
              <g transform={`translate(120, ${66 + waveOffset * 0.5})`}>
                <rect
                  x="-21"
                  y="-9"
                  width="19"
                  height="15"
                  rx="7.5"
                  fill="#E59F3C"
                  stroke="#F4F1EA"
                  strokeWidth="1"
                />
                <rect
                  x="2"
                  y="-9"
                  width="19"
                  height="15"
                  rx="7.5"
                  fill="#E59F3C"
                  stroke="#F4F1EA"
                  strokeWidth="1"
                />
                <text
                  x="0"
                  y="-18"
                  textAnchor="middle"
                  fill="#E59F3C"
                  fontSize="8.5"
                  fontFamily="var(--font-mono)"
                >
                  FREE VEGF-A DIMER
                </text>
              </g>

              {/* VEGFR-2 bridged monomers */}
              <g stroke="#2EC4B6" strokeWidth="2.6" fill="none">
                <line x1="106" y1="74" x2="106" y2="128" />
                <line x1="134" y1="74" x2="134" y2="128" />
              </g>
              <circle cx="106" cy="74" r="4" fill="#F4A261" />
              <circle cx="134" cy="74" r="4" fill="#F4A261" />

              {/* Shared Endothelial Bilayer Baseline with Widened Intercellular Gaps */}
              <rect
                x="14"
                y="128"
                width="96"
                height="24"
                rx="5"
                fill="rgba(46,196,182,0.16)"
                stroke="#2EC4B6"
                strokeWidth="1.2"
              />
              <rect
                x="128"
                y="128"
                width="90"
                height="24"
                rx="5"
                fill="rgba(46,196,182,0.16)"
                stroke="#2EC4B6"
                strokeWidth="1.2"
              />
              <rect
                x="234"
                y="128"
                width="72"
                height="24"
                rx="5"
                fill="rgba(46,196,182,0.16)"
                stroke="#D95D39"
                strokeWidth="1.2"
              />

              {/* Downstream kinase cascade arrows inside cytoplasm */}
              <path
                d="M 120 88 L 120 156"
                stroke="#F4A261"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
              <polygon points="120,162 115,154 125,154" fill="#F4A261" />

              {/* Turbulent vascular lumen below */}
              <rect x="14" y="154" width="292" height="32" rx="4" fill="rgba(16, 26, 36, 0.9)" />
              {[0, 1, 2, 3, 4].map((idx) => (
                <ellipse
                  key={idx}
                  cx={28 + ((idx * 58 + flowShift) % 268)}
                  cy={170 + Math.sin(idx + flowShift * 0.2) * 5}
                  rx="7.5"
                  ry="4"
                  fill="rgba(217, 93, 57, 0.55)"
                />
              ))}

              <text
                x="160"
                y="198"
                textAnchor="middle"
                fill="#F4A261"
                fontSize="8.5"
                fontFamily="var(--font-mono)"
              >
                VEGFR-2 BRIDGED · SPROUTING & LEAKINESS ACTIVE
              </text>
            </svg>

            <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[var(--text-mist)]">
              <li>
                • <strong className="text-[var(--bio-vegfa)]">Free VEGF-A</strong> spans across two endothelial{" "}
                <strong className="text-[var(--bio-endothelial)]">VEGFR-2</strong> receivers.
              </li>
              <li>
                • Downstream intracellular signalling proceeds—promoting endothelial division, widened vessel seams, and irregular new sprouts.
              </li>
            </ul>
          </article>
        )}

        {showB && (
          <article
            aria-label="State B: VEGF-A Bound by Bevacizumab"
            className="rounded-xl border border-[var(--bio-mab-cdr)]/50 bg-[linear-gradient(180deg,rgba(76,201,240,0.08)_0%,#080B10_55%)] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-specimen text-[10px] uppercase tracking-[0.12em] text-[var(--bio-mab-cdr)]">
                State B · Bound by Bevacizumab
              </span>
              <span className="font-mono-specimen rounded border border-[var(--bio-endothelial)]/40 bg-[rgba(46,196,182,0.12)] px-2 py-0.5 text-[9.5px] text-[var(--bio-endothelial)]">
                Receptor Signalling Reduced
              </span>
            </div>

            <svg
              viewBox="0 0 320 205"
              className="mt-3 h-auto w-full rounded-lg border border-[var(--bg-hairline-dark)] bg-[#070A0F]"
              role="img"
              aria-label="Diagram of State B showing Y-shaped Bevacizumab capping both poles of VEGF-A so it cannot interact with VEGFR-2 receptors, quieting sprouting while surviving vessels remain intact"
            >
              {/* Bevacizumab Y-clamp sterically capping VEGF-A poles */}
              <g transform={`translate(132, ${56 + waveOffset * 0.4})`}>
                <line
                  x1="0"
                  y1="-32"
                  x2="0"
                  y2="-14"
                  stroke="#CBD5E1"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <line
                  x1="0"
                  y1="-14"
                  x2="-20"
                  y2="2"
                  stroke="#CBD5E1"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <line
                  x1="0"
                  y1="-14"
                  x2="20"
                  y2="2"
                  stroke="#CBD5E1"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <rect
                  x="-18"
                  y="-4"
                  width="16"
                  height="13"
                  rx="6.5"
                  fill="#E59F3C"
                  fillOpacity="0.65"
                  stroke="#E59F3C"
                  strokeWidth="1"
                />
                <rect
                  x="2"
                  y="-4"
                  width="16"
                  height="13"
                  rx="6.5"
                  fill="#E59F3C"
                  fillOpacity="0.65"
                  stroke="#E59F3C"
                  strokeWidth="1"
                />
                <circle cx="-20" cy="2.5" r="4" fill="#4CC9F0" />
                <circle cx="20" cy="2.5" r="4" fill="#4CC9F0" />
                <text
                  x="0"
                  y="-38"
                  textAnchor="middle"
                  fill="#4CC9F0"
                  fontSize="8.5"
                  fontFamily="var(--font-mono)"
                >
                  BEVACIZUMAB · STERIC CAP
                </text>
              </g>

              {/* Surviving quiescent existing capillary reference */}
              <text
                x="255"
                y="96"
                textAnchor="middle"
                fill="#2EC4B6"
                fontSize="8"
                fontFamily="var(--font-mono)"
              >
                SURVIVING VESSEL WALL
              </text>
              <text
                x="255"
                y="108"
                textAnchor="middle"
                fill="#A7B4C4"
                fontSize="7.5"
                fontFamily="var(--font-mono)"
              >
                (New sprouting quieted)
              </text>

              {/* Steric deflection barrier line */}
              <line
                x1="96"
                y1="88"
                x2="168"
                y2="88"
                stroke="#4CC9F0"
                strokeWidth="1.6"
                strokeDasharray="4 3"
              />

              {/* Unbridged resting VEGFR-2 monomers */}
              <g stroke="rgba(46,196,182,0.85)" strokeWidth="2.4" fill="none">
                <line x1="104" y1="102" x2="104" y2="128" />
                <line x1="160" y1="102" x2="160" y2="128" />
              </g>
              <circle cx="104" cy="101" r="3.8" fill="#2EC4B6" />
              <circle cx="160" cy="101" r="3.8" fill="#2EC4B6" />

              {/* Shared Endothelial Bilayer Baseline with Steadier, Tighter Seams */}
              <rect
                x="14"
                y="128"
                width="96"
                height="24"
                rx="5"
                fill="rgba(46,196,182,0.22)"
                stroke="#2EC4B6"
                strokeWidth="1.2"
              />
              <rect
                x="114"
                y="128"
                width="96"
                height="24"
                rx="5"
                fill="rgba(46,196,182,0.22)"
                stroke="#2EC4B6"
                strokeWidth="1.2"
              />
              <rect
                x="214"
                y="128"
                width="92"
                height="24"
                rx="5"
                fill="rgba(46,196,182,0.22)"
                stroke="#2EC4B6"
                strokeWidth="1.2"
              />

              {/* Calmer laminar lumen flow below */}
              <rect x="14" y="154" width="292" height="32" rx="4" fill="rgba(16, 26, 36, 0.9)" />
              {[0, 1, 2, 3, 4].map((idx) => (
                <ellipse
                  key={idx}
                  cx={28 + ((idx * 58 + flowShift) % 268)}
                  cy={170}
                  rx="7.5"
                  ry="4"
                  fill="rgba(46, 196, 182, 0.42)"
                />
              ))}

              <text
                x="160"
                y="198"
                textAnchor="middle"
                fill="#2EC4B6"
                fontSize="8.5"
                fontFamily="var(--font-mono)"
              >
                VEGFR-2 UNBRIDGED · TRANSIENT STABILIZATION WINDOW
              </text>
            </svg>

            <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[var(--text-mist)]">
              <li>
                • <strong className="text-[var(--bio-mab-cdr)]">Bevacizumab</strong> binds extracellular{" "}
                <strong className="text-[var(--bio-vegfa)]">VEGF-A</strong>, preventing receptor interaction.
              </li>
              <li>
                • VEGF-A–mediated signalling falls, interfering with new sprouting while surviving vessels may transiently normalize in studied contexts.
              </li>
            </ul>
          </article>
        )}
      </div>

      <p className="text-[11px] leading-relaxed text-[var(--text-mist)]">
        <strong className="text-[var(--text-ivory)]">Scientific boundaries:</strong>{" "}
        Educational mechanistic comparison only. Blocking VEGF-A does not eliminate all blood vessels, does not guarantee vascular normalization or tumour starvation, and does not represent clinical efficacy percentages.
      </p>
    </div>
  );
}
