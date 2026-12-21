"use client";

import { useEffect, useRef, useState } from "react";

export type MembraneReceptorSelection = "all" | "vegfr2" | "vegfr1";

export interface EndothelialMembraneSceneProps {
  isPlaying: boolean;
  replayNonce: number;
  reducedMotion: boolean;
  selectedReceptor: MembraneReceptorSelection;
  onSelectReceptor: (receptor: MembraneReceptorSelection) => void;
}

const RECEPTOR_NOTES: Record<
  MembraneReceptorSelection,
  { title: string; subtitle: string; body: string; nuance: string }
> = {
  all: {
    title: "Vascular Endothelial Membrane Landscape (Apical Surface Cutaway)",
    subtitle: "Phospholipid Bilayer · Extracellular Space vs. Cytoplasm",
    body: "Endothelial cells line every blood vessel wall. Transmembrane VEGF receptors span the phospholipid bilayer—displaying extracellular ligand-catching loops outside the cell and intracellular tyrosine kinase domains inside.",
    nuance:
      "Boundary: Bevacizumab acts strictly in extracellular space to bind free VEGF-A; it never attaches to VEGFR-1 or VEGFR-2.",
  },
  vegfr2: {
    title: "VEGFR-2 (KDR / Flk-1) — Principal Angiogenic Signalling Mediator",
    subtitle: "Extracellular D2–D3 Ligand Pocket · Paired Intracellular Kinase Domain",
    body: "VEGFR-2 mediates most VEGF-A-driven endothelial proliferation, migration, cell survival, and vascular permeability responses. Unbound VEGFR-2 monomers remain separated in the membrane with inactive intracellular kinases.",
    nuance:
      "Activation requires one VEGF-A homodimer to bridge two VEGFR-2 monomers across their extracellular domains (shown in Chapter 03).",
  },
  vegfr1: {
    title: "VEGFR-1 (Flt-1) — High-Affinity Regulatory Modulator & Decoy",
    subtitle: "Strong Ligand Capture · Attenuated Endothelial Kinase Output",
    body: "VEGFR-1 binds VEGF-A with very high affinity (~10-fold stronger than VEGFR-2), yet exhibits weak intrinsic tyrosine kinase activity in adult endothelium—often acting as a membrane or soluble (sFlt-1) ligand sink that buffers how much VEGF-A reaches VEGFR-2.",
    nuance:
      "Nuance: VEGFR-1 biology is context-dependent and also participates in macrophage chemotaxis and regulatory crosstalk rather than being strictly inert.",
  },
};

/**
 * Chapter 02 Environment — Cellular-Scale Endothelial Membrane Cutaway.
 * Clearly distinguishes extracellular interstitium, undulating phospholipid bilayer,
 * and intracellular cytoplasm with schematic VEGFR-2 (KDR) vs. VEGFR-1 (Flt-1) topologies.
 */
export function EndothelialMembraneScene({
  isPlaying,
  replayNonce,
  reducedMotion,
  selectedReceptor,
  onSelectReceptor,
}: EndothelialMembraneSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inViewRef = useRef<boolean>(true);
  const tabHiddenRef = useRef<boolean>(false);
  const elapsedRef = useRef<number>(2.4);
  const [frameTick, setFrameTick] = useState(0);

  useEffect(() => {
    if (replayNonce > 0) {
      elapsedRef.current = 0.2;
    }
  }, [replayNonce]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let isScheduled = false;
    let lastTs = performance.now();
    let tickCounter = 0;

    const scheduleNextFrame = () => {
      if (
        !isScheduled &&
        isPlaying &&
        !reducedMotion &&
        inViewRef.current &&
        !tabHiddenRef.current
      ) {
        isScheduled = true;
        lastTs = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const onVisibility = () => {
      tabHiddenRef.current = document.hidden;
      if (!document.hidden) scheduleNextFrame();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries[0]?.isIntersecting ?? true;
              inViewRef.current = visible;
              if (visible) scheduleNextFrame();
            },
            { threshold: 0.01 }
          )
        : null;
    observer?.observe(canvas);

    const drawVegfaScout = (
      x: number,
      y: number,
      angle: number,
      alpha: number
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "rgba(229, 159, 60, 0.88)";
      ctx.strokeStyle = "#F4F1EA";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-12, -5, 10.5, 10, 5);
      ctx.roundRect(1.5, -5, 10.5, 10, 5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    const drawReceptorMonomer = (
      x: number,
      membraneY: number,
      type: "vegfr2" | "vegfr1",
      sway: number,
      highlighted: boolean,
      dimmed: boolean
    ) => {
      ctx.save();
      ctx.globalAlpha = dimmed ? 0.34 : 1;

      const isKdr = type === "vegfr2";
      const primaryColor = isKdr ? "#2EC4B6" : "#CBD5E1";
      const accentColor = isKdr ? "#4CC9F0" : "#94A3B8";

      // 1. Transmembrane alpha-helical span crossing the lipid bilayer (y = membraneY-2 .. membraneY+34)
      ctx.strokeStyle = highlighted ? "#F4F1EA" : primaryColor;
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x, membraneY - 2);
      ctx.lineTo(x, membraneY + 34);
      ctx.stroke();

      // 2. Extracellular Ig-like ectodomain stack (D1..D7 loops schematic) rising into extracellular fluid
      const topX = x + sway;
      const ectoBottom = membraneY - 4;
      const loopCount = 6;
      for (let i = 0; i < loopCount; i++) {
        const frac = (i + 0.5) / loopCount;
        const lx = x + (topX - x) * frac;
        const ly = ectoBottom - i * 16 - 9;
        const isBindingPocket = i === 3 || i === 4; // D2-D3 ligand-binding region

        ctx.fillStyle = isBindingPocket
          ? isKdr
            ? "rgba(46, 196, 182, 0.28)"
            : "rgba(148, 163, 184, 0.32)"
          : "rgba(17, 22, 31, 0.85)";
        ctx.strokeStyle =
          highlighted && isBindingPocket
            ? "#F4F1EA"
            : isBindingPocket
            ? accentColor
            : primaryColor;
        ctx.lineWidth = isBindingPocket ? 2 : 1.3;
        ctx.beginPath();
        ctx.ellipse(lx, ly, isBindingPocket ? 10 : 7.5, 6.5, sway * 0.02, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Highlight binding pocket callout ring for D2-D3
      ctx.fillStyle = isKdr ? "#2EC4B6" : "#CBD5E1";
      ctx.font = "8.5px monospace";
      ctx.textAlign = "left";
      ctx.fillText("D2–D3", x + sway + 14, ectoBottom - 62);

      // 3. Intracellular kinase domain extending into cytoplasm
      if (isKdr) {
        // Split tyrosine kinase lobes (resting/unlit state)
        ctx.fillStyle = "rgba(46, 196, 182, 0.16)";
        ctx.strokeStyle = highlighted ? "#F4F1EA" : "#2EC4B6";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(x - 13, membraneY + 38, 26, 20, 6);
        ctx.roundRect(x - 11, membraneY + 62, 22, 24, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#A7B4C4";
        ctx.font = "8.5px monospace";
        ctx.textAlign = "center";
        ctx.fillText("INACTIVE KINASE", x, membraneY + 99);
      } else {
        // VEGFR-1: weak/attenuated intracellular kinase tail (dashed regulatory styling)
        ctx.fillStyle = "rgba(148, 163, 184, 0.12)";
        ctx.strokeStyle = highlighted ? "#F4F1EA" : "#94A3B8";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.roundRect(x - 10, membraneY + 38, 20, 26, 5);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "#94A3B8";
        ctx.font = "8.5px monospace";
        ctx.textAlign = "center";
        ctx.fillText("WEAK KINASE", x, membraneY + 78);
      }

      ctx.restore();
    };

    const renderFrame = (now: number) => {
      isScheduled = false;
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      const shouldAdvance =
        isPlaying && !reducedMotion && inViewRef.current && !tabHiddenRef.current;
      if (shouldAdvance) {
        elapsedRef.current += dt;
        tickCounter += 1;
        if (tickCounter % 10 === 0) {
          setFrameTick((c) => c + 1);
        }
      }

      const t = reducedMotion ? 1.8 : elapsedRef.current;
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(320, rect.width || 640);
      const height = Math.max(225, rect.height || 390);
      const dpr = Math.min(window.devicePixelRatio || 1, width < 640 ? 1.5 : 2);

      if (
        canvas.width !== Math.round(width * dpr) ||
        canvas.height !== Math.round(height * dpr)
      ) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.scale(width / 640, height / 400);

      // 1. Distinct Two-Compartment Background (Extracellular Upper vs. Cytoplasm Lower)
      const memBaseY = 208;
      const extGrad = ctx.createLinearGradient(0, 0, 0, memBaseY);
      extGrad.addColorStop(0, "#0A1320");
      extGrad.addColorStop(1, "#0E1B2A");
      ctx.fillStyle = extGrad;
      ctx.fillRect(0, 0, 640, memBaseY);

      const cytoGrad = ctx.createLinearGradient(0, memBaseY, 0, 400);
      cytoGrad.addColorStop(0, "#091318");
      cytoGrad.addColorStop(1, "#06090E");
      ctx.fillStyle = cytoGrad;
      ctx.fillRect(0, memBaseY, 640, 400 - memBaseY);

      // Subtle intracellular cortical actin lattice below the membrane
      ctx.strokeStyle = "rgba(46, 196, 182, 0.08)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        const cy = 276 + i * 26;
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.bezierCurveTo(210, cy + 12, 430, cy - 12, 640, cy + 4);
        ctx.stroke();
      }

      // 2. Dynamic Phospholipid Bilayer (Hydrophilic Heads + Hydrophobic Tails)
      const lipidSpacing = 13.5;
      const cols = Math.ceil(640 / lipidSpacing) + 1;
      const topHeads: Array<[number, number]> = [];
      const botHeads: Array<[number, number]> = [];

      for (let c = 0; c < cols; c++) {
        const lx = c * lipidSpacing;
        const ripple = reducedMotion ? 0 : Math.sin(t * 1.4 + c * 0.38) * 2.2;
        const ty = memBaseY + ripple;
        const by = memBaseY + 32 + ripple;
        topHeads.push([lx, ty]);
        botHeads.push([lx, by]);

        // Hydrophobic fatty-acyl tails pointing inward
        ctx.strokeStyle = "rgba(167, 180, 196, 0.25)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(lx - 2, ty + 4);
        ctx.lineTo(lx - 2.6, ty + 14);
        ctx.moveTo(lx + 2, ty + 4);
        ctx.lineTo(lx + 2.6, ty + 14);
        ctx.moveTo(lx - 2, by - 4);
        ctx.lineTo(lx - 2.6, by - 14);
        ctx.moveTo(lx + 2, by - 4);
        ctx.lineTo(lx + 2.6, by - 14);
        ctx.stroke();
      }

      // Hydrophilic polar headgroups
      for (const [hx, hy] of topHeads) {
        ctx.fillStyle = "rgba(46, 196, 182, 0.58)";
        ctx.beginPath();
        ctx.arc(hx, hy, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const [hx, hy] of botHeads) {
        ctx.fillStyle = "rgba(46, 196, 182, 0.42)";
        ctx.beginPath();
        ctx.arc(hx, hy, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. VEGFR-2 (KDR) Monomers & VEGFR-1 (Flt-1) Modulator
      const kdrSway1 = reducedMotion ? -2 : Math.sin(t * 1.2) * 4.5;
      const kdrSway2 = reducedMotion ? 2 : Math.cos(t * 1.1 + 1.1) * 4.5;
      const fltSway = reducedMotion ? 0 : Math.sin(t * 0.9 + 2.2) * 3;

      drawReceptorMonomer(
        152,
        memBaseY,
        "vegfr2",
        kdrSway1,
        selectedReceptor === "vegfr2",
        selectedReceptor === "vegfr1"
      );
      drawReceptorMonomer(
        292,
        memBaseY,
        "vegfr2",
        kdrSway2,
        selectedReceptor === "vegfr2",
        selectedReceptor === "vegfr1"
      );
      drawReceptorMonomer(
        502,
        memBaseY,
        "vegfr1",
        fltSway,
        selectedReceptor === "vegfr1",
        selectedReceptor === "vegfr2"
      );

      // Soluble decoy receptor splice form (sFlt-1) floating subtly near VEGFR-1
      ctx.save();
      ctx.globalAlpha = selectedReceptor === "vegfr2" ? 0.25 : 0.72;
      ctx.strokeStyle = "#94A3B8";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.roundRect(558, 92 + (reducedMotion ? 0 : Math.sin(t) * 3), 24, 34, 8);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#94A3B8";
      ctx.font = "8.5px monospace";
      ctx.textAlign = "center";
      ctx.fillText("sFlt-1", 570, 84 + (reducedMotion ? 0 : Math.sin(t) * 3));
      ctx.restore();

      // 4. Meaningful Individual Ligand Recognition Events (NOT a particle cloud)
      // (a) One VEGF-A scout captured calmly by high-affinity VEGFR-1 (decoy modulation)
      const fltDockX = 502 + fltSway;
      const fltDockY = memBaseY - 76;
      drawVegfaScout(fltDockX, fltDockY, 0.08, 0.92);

      // (b) One approaching VEGF-A dimer hovering near VEGFR-2 D2-D3 region without yet bridging
      const hoverPhase = reducedMotion ? 0.5 : (Math.sin(t * 0.85) + 1) * 0.5;
      const scoutX = 222 + (hoverPhase - 0.5) * 38;
      const scoutY = 82 + Math.sin(t * 1.4) * 8;
      drawVegfaScout(scoutX, scoutY, Math.sin(t * 0.7) * 0.14, 0.95);

      // Subtle dashed recognition guide toward D2-D3 pocket of left VEGFR-2
      ctx.save();
      ctx.strokeStyle = "rgba(229, 159, 60, 0.4)";
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(scoutX - 10, scoutY + 8);
      ctx.lineTo(152 + kdrSway1, memBaseY - 74);
      ctx.stroke();
      ctx.restore();

      // 5. Anatomical & Scale Callouts
      ctx.font = "10px monospace";
      ctx.textAlign = "left";
      ctx.fillStyle = "#4CC9F0";
      ctx.fillText("EXTRACELLULAR FLUID · LIGAND RECOGNITION ZONE", 18, 24);
      ctx.fillStyle = "#A7B4C4";
      ctx.fillText("INTRACELLULAR CYTOPLASM (QUIESCENT)", 18, 356);

      ctx.textAlign = "center";
      ctx.fillStyle = selectedReceptor === "vegfr2" ? "#F4F1EA" : "#2EC4B6";
      ctx.fillText("VEGFR-2 (KDR) MONOMERS", 222, 46);
      ctx.fillStyle = selectedReceptor === "vegfr1" ? "#F4F1EA" : "#CBD5E1";
      ctx.fillText("VEGFR-1 (Flt-1) DECOY SINK", 502, 46);

      ctx.fillStyle = "#2EC4B6";
      ctx.textAlign = "right";
      ctx.fillText("PHOSPHOLIPID BILAYER", 622, memBaseY - 12);

      // Bottom Status Strip
      ctx.fillStyle = "rgba(8,11,16,0.85)";
      ctx.fillRect(0, 374, 640, 26);
      ctx.fillStyle = "#A7B4C4";
      ctx.textAlign = "left";
      ctx.fillText("SCHEMATIC MEMBRANE TOPOLOGY (NO ATOMIC DIMENSIONS CLAIMED)", 16, 391);
      ctx.textAlign = "right";
      ctx.fillStyle = "#4CC9F0";
      ctx.fillText("BEVACIZUMAB BINDS VEGF-A, NOT VEGFR", 624, 391);

      ctx.restore();

      if (shouldAdvance) {
        scheduleNextFrame();
      }
    };

    renderFrame(performance.now());
    scheduleNextFrame();

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibility);
      observer?.disconnect();
    };
  }, [isPlaying, replayNonce, reducedMotion, selectedReceptor]);

  const note = RECEPTOR_NOTES[selectedReceptor];
  const isActivelyAnimating = isPlaying && !reducedMotion;

  return (
    <div className="space-y-2.5">
      <div
        data-animating={isActivelyAnimating ? "true" : "false"}
        data-frame-ticks={frameTick}
        className="relative overflow-hidden rounded-lg border border-[var(--bg-hairline-dark)] bg-[#070B10]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,#0C1622_0%,#0E1B2A_52%,#070D14_55%,#06090E_100%)]"
        />
        <canvas
          ref={canvasRef}
          aria-label="Cellular cutaway of an endothelial phospholipid bilayer separating extracellular fluid from intracellular cytoplasm, comparing VEGFR-2 (KDR) and VEGFR-1 (Flt-1) transmembrane receptors"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = (e.clientX - rect.left) / (rect.width || 1);
            onSelectReceptor(relX > 0.62 ? "vegfr1" : "vegfr2");
          }}
          className="relative block h-[225px] w-full cursor-pointer sm:h-[330px] lg:h-[365px]"
        />
      </div>

      {/* Receptor Selection Controls with Arrow-Key Support */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-specimen text-[10px] uppercase tracking-[0.08em] text-[var(--text-mist)]">
          Inspect Membrane Receptor:
        </span>
        <div
          role="group"
          aria-label="Select endothelial membrane receptor"
          onKeyDown={(e) => {
            const order: MembraneReceptorSelection[] = ["all", "vegfr2", "vegfr1"];
            const idx = order.indexOf(selectedReceptor);
            if (e.key === "ArrowRight") {
              e.preventDefault();
              onSelectReceptor(order[(idx + 1) % order.length]!);
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              onSelectReceptor(order[(idx + order.length - 1) % order.length]!);
            }
          }}
          className="flex flex-wrap gap-1.5"
        >
          {(
            [
              ["all", "Both Receptors"],
              ["vegfr2", "VEGFR-2 (KDR)"],
              ["vegfr1", "VEGFR-1 (Flt-1)"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={selectedReceptor === id}
              onClick={() => onSelectReceptor(id)}
              className={`font-mono-specimen min-h-[28px] rounded border px-2.5 text-[10px] transition ${
                selectedReceptor === id
                  ? "border-[var(--bio-endothelial)] bg-[rgba(46,196,182,0.14)] text-[var(--text-ivory)]"
                  : "border-[var(--bg-hairline-dark)] text-[var(--text-mist)] hover:text-[var(--text-ivory)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Scientifically Grounded Receptor Topology Annotation */}
      <div
        aria-live="polite"
        className="rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)]/80 p-2.5 text-[11px]"
      >
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="font-semibold text-[var(--text-ivory)]">{note.title}</span>
          <span className="font-mono-specimen text-[10px] text-[var(--bio-endothelial)]">
            {note.subtitle}
          </span>
        </div>
        <p className="mt-1 leading-snug text-[var(--text-mist)]">{note.body}</p>
        <p className="mt-1.5 border-t border-[var(--bg-hairline-dark)] pt-1.5 text-[10.5px] leading-snug text-[var(--bio-mab-cdr)]">
          {note.nuance}
        </p>
      </div>
    </div>
  );
}
