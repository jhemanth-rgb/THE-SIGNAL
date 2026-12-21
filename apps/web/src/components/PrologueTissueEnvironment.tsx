"use client";

import { useEffect, useRef, useState } from "react";

export type PrologueFocusMode = "auto" | "oxygenated" | "hypoxic";

export interface PrologueTissueEnvironmentProps {
  isPlaying: boolean;
  replayNonce: number;
  reducedMotion: boolean;
  focusMode?: PrologueFocusMode;
  onSelectFocusMode?: (mode: PrologueFocusMode) => void;
}

interface TissueCell {
  x: number;
  y: number;
  r: number;
  distFromCore: number;
  phase: number;
  activationThreshold: number;
}

interface MarginErythrocyte {
  t: number;
  speed: number;
  offset: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

/**
 * Prologue Environment — Layered Histological Tissue Cross-Section.
 * Visually isolates tissue crowding and oxygen diffusion gradients (~1–2 mm contextual illustration)
 * leading to HIF-1alpha stabilization and VEGFA transcription before introducing receptors or antibodies.
 */
export function PrologueTissueEnvironment({
  isPlaying,
  replayNonce,
  reducedMotion,
  focusMode = "auto",
  onSelectFocusMode,
}: PrologueTissueEnvironmentProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inViewRef = useRef<boolean>(true);
  const tabHiddenRef = useRef<boolean>(false);
  // Start composed past early crowding (3.8s) so initial load frame already shows oxygen gradient + core warmth
  const elapsedRef = useRef<number>(3.8);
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

    // Deterministic layered tissue parenchymal sheet centered in the upper-right focal zone
    // leaving left/lower tissue bed oxygenated by the curved host microvessel
    const coreX = 368;
    const coreY = 176;
    const cells: TissueCell[] = [];
    const rings = [
      { count: 1, rad: 0, cellR: 13 },
      { count: 6, rad: 27, cellR: 12 },
      { count: 12, rad: 54, cellR: 11.5 },
      { count: 16, rad: 82, cellR: 11 },
      { count: 18, rad: 112, cellR: 10.5 },
    ];
    rings.forEach((ring, rIdx) => {
      for (let i = 0; i < ring.count; i++) {
        const theta =
          (i / ring.count) * Math.PI * 2 + rIdx * 0.41 + (i % 2) * 0.08;
        const jitterR = ring.rad === 0 ? 0 : Math.sin(i * 2.7 + rIdx) * 4.5;
        const x = coreX + Math.cos(theta) * (ring.rad + jitterR);
        const y = coreY + Math.sin(theta) * (ring.rad * 0.84 + jitterR * 0.7);
        const dist = Math.hypot(x - coreX, (y - coreY) * 1.12);
        cells.push({
          x,
          y,
          r: ring.cellR + (i % 3) * 0.6,
          distFromCore: dist,
          phase: i * 0.9 + rIdx * 1.3,
          activationThreshold: clamp01(1 - dist / 120),
        });
      }
    });

    const bloodCells: MarginErythrocyte[] = Array.from({ length: 12 }, (_, i) => ({
      t: i / 12,
      speed: 0.075 + (i % 3) * 0.012,
      offset: ((i % 3) - 1) * 4.2,
    }));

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

    // Helper along curved host capillary on lower-left periphery
    const capillaryPoint = (u: number): [number, number] => {
      const p0x = -20,
        p0y = 335;
      const p1x = 135,
        p1y = 265;
      const p2x = 340,
        p2y = 352;
      const p3x = 665,
        p3y = 336;
      const inv = 1 - u;
      const x =
        inv * inv * inv * p0x +
        3 * inv * inv * u * p1x +
        3 * inv * u * u * p2x +
        u * u * u * p3x;
      const y =
        inv * inv * inv * p0y +
        3 * inv * inv * u * p1y +
        3 * inv * u * u * p2y +
        u * u * u * p3y;
      return [x, y];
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

      const t = reducedMotion ? 4.2 : elapsedRef.current;
      // Gradual environmental progression between early oxygenated margin & expanded hypoxic core
      const autoCycle = 0.52 + 0.38 * Math.sin(t * 0.42);
      const stressProgress =
        focusMode === "oxygenated"
          ? 0.16
          : focusMode === "hypoxic"
          ? 0.94
          : reducedMotion
          ? 0.78
          : autoCycle;

      const rect = canvas.getBoundingClientRect();
      const width = Math.max(320, rect.width || 640);
      const height = Math.max(220, rect.height || 395);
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

      // 1. Stratified Tissue Cross-Section Backdrop (cool peripheral O2 bed -> warm hypoxic interior)
      const baseGrad = ctx.createLinearGradient(70, 355, 420, 80);
      baseGrad.addColorStop(0, "#0A1C26");
      baseGrad.addColorStop(0.45, "#0D151F");
      baseGrad.addColorStop(1, "#090B10");
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, 640, 400);

      // Subtle stromal extracellular fibers curving parallel to tissue planes
      ctx.strokeStyle = "rgba(167,180,196,0.07)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        const dy = 48 + i * 52;
        const drift = reducedMotion ? 0 : Math.sin(t * 0.35 + i) * 3;
        ctx.beginPath();
        ctx.moveTo(0, dy + drift);
        ctx.bezierCurveTo(210, dy - 18 - drift, 430, dy + 22 + drift, 640, dy - 10);
        ctx.stroke();
      }

      // 2. Spatial Oxygen (O2) Diffusion Field
      // Oxygenated glow radiating from the host capillary up into the surrounding tissue margin
      const o2Reach = ctx.createRadialGradient(170, 305, 18, 220, 260, 250);
      o2Reach.addColorStop(0, "rgba(46, 196, 182, 0.22)");
      o2Reach.addColorStop(0.55, "rgba(46, 196, 182, 0.08)");
      o2Reach.addColorStop(1, "rgba(8, 11, 16, 0)");
      ctx.fillStyle = o2Reach;
      ctx.fillRect(0, 0, 640, 400);

      // Hypoxic core warmth developing as interior thickness grows past diffusion reach
      const coreRadius = lerp(58, 114, stressProgress);
      const hypField = ctx.createRadialGradient(
        coreX,
        coreY,
        8,
        coreX,
        coreY,
        coreRadius * 1.45
      );
      hypField.addColorStop(0, `rgba(217, 93, 57, ${lerp(0.18, 0.56, stressProgress)})`);
      hypField.addColorStop(0.55, `rgba(229, 159, 60, ${lerp(0.08, 0.22, stressProgress)})`);
      hypField.addColorStop(1, "rgba(8, 11, 16, 0)");
      ctx.fillStyle = hypField;
      ctx.beginPath();
      ctx.arc(coreX, coreY, coreRadius * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // Gradual O2 isoline contour rings around the tissue core
      const contourRadii = [54, 86, 118];
      contourRadii.forEach((cr, idx) => {
        const pulse = reducedMotion ? 0 : Math.sin(t * 0.7 - idx * 0.8) * 2.5;
        const isThreshold = idx === 1;
        ctx.save();
        ctx.strokeStyle = isThreshold
          ? `rgba(229, 159, 60, ${lerp(0.28, 0.65, stressProgress)})`
          : "rgba(167, 180, 196, 0.16)";
        ctx.lineWidth = isThreshold ? 1.5 : 1;
        if (isThreshold) ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.ellipse(
          coreX,
          coreY,
          cr + pulse,
          (cr + pulse) * 0.84,
          -0.12,
          0,
          Math.PI * 2
        );
        ctx.stroke();
        ctx.restore();
      });

      // 3. Multi-layered Parenchymal Tissue Cells
      for (const cell of cells) {
        const scaleGrow = lerp(0.86, 1.04, stressProgress);
        const cx = coreX + (cell.x - coreX) * scaleGrow;
        const cy = coreY + (cell.y - coreY) * scaleGrow;
        const breathe = reducedMotion ? 0 : Math.sin(t * 1.1 + cell.phase) * 0.55;
        const r = cell.r + breathe;

        // Hypoxia severity rises smoothly with proximity to core and overall expansion state
        const localHypoxia = clamp01((stressProgress - (1 - cell.activationThreshold) * 0.65) * 1.65);

        // Cytoplasm envelope
        ctx.fillStyle = `rgba(${Math.round(lerp(24, 217, localHypoxia))}, ${Math.round(
          lerp(64, 93, localHypoxia)
        )}, ${Math.round(lerp(78, 57, localHypoxia))}, ${lerp(0.24, 0.42, localHypoxia)})`;
        ctx.strokeStyle =
          localHypoxia > 0.35
            ? `rgba(229, 159, 60, ${0.35 + localHypoxia * 0.45})`
            : "rgba(46, 196, 182, 0.42)";
        ctx.lineWidth = localHypoxia > 0.5 ? 1.35 : 1;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Nucleus: stabilizes HIF-1alpha (warm amber glow) only inside oxygen-depleted interior cells
        const hifActive = localHypoxia > 0.48;
        ctx.fillStyle = hifActive
          ? `rgba(244, 162, 97, ${lerp(0.3, 0.85, localHypoxia)})`
          : "rgba(167, 180, 196, 0.25)";
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.34, 0, Math.PI * 2);
        ctx.fill();

        // Gentle transcriptional ripple inside core HIF-1alpha cells (no exported ligands yet)
        if (hifActive && !reducedMotion && stressProgress > 0.5) {
          const wave = ((t * 0.45 + cell.phase * 0.2) % 1);
          ctx.strokeStyle = `rgba(244, 162, 97, ${(1 - wave) * 0.45 * localHypoxia})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(cx, cy, r * (0.4 + wave * 0.55), 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // 4. Feeding Peripheral Host Capillary (Histological Supply Margin — no receptor closeups)
      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(46, 196, 182, 0.28)";
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(-20, 335);
      ctx.bezierCurveTo(135, 265, 340, 352, 665, 336);
      ctx.stroke();

      ctx.strokeStyle = "#2EC4B6";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      for (const bc of bloodCells) {
        if (shouldAdvance) {
          bc.t = (bc.t + bc.speed * dt) % 1;
        }
        const [bx, by] = capillaryPoint(bc.t);
        ctx.fillStyle = "rgba(217, 93, 57, 0.55)";
        ctx.strokeStyle = "rgba(229, 159, 60, 0.55)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.ellipse(bx, by + bc.offset, 6.2, 3.6, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      // 5. Histological Instrument Callouts & Contextual Labels
      ctx.font = "10px monospace";
      ctx.textAlign = "left";
      ctx.fillStyle = "#2EC4B6";
      ctx.fillText("OXYGENATED PERIVASCULAR MARGIN", 22, 248);
      ctx.fillStyle = "#A7B4C4";
      ctx.fillText("Perfused host capillary supply", 22, 263);

      // Contextual Diffusion Reach Marker Bracket
      ctx.strokeStyle = "rgba(229,159,60,0.72)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(278, 56);
      ctx.lineTo(458, 56);
      ctx.moveTo(278, 51);
      ctx.lineTo(278, 61);
      ctx.moveTo(458, 51);
      ctx.lineTo(458, 61);
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "#E59F3C";
      ctx.fillText("~1–2 MM CONTEXTUAL DIFFUSION ILLUSTRATION", coreX, 46);

      ctx.fillStyle = stressProgress > 0.42 ? "#F4A261" : "#A7B4C4";
      ctx.fillText(
        stressProgress > 0.42
          ? "HYPOXIC CORE · HIF-1α STABILIZED → VEGFA GENE INDUCTION"
          : "EARLY CLUSTER · PASSIVE OXYGEN REACH SUFFICIENT",
        coreX,
        304
      );

      // HUD Footer Strip
      ctx.fillStyle = "rgba(8,11,16,0.82)";
      ctx.fillRect(0, 374, 640, 26);
      ctx.fillStyle = "#A7B4C4";
      ctx.textAlign = "left";
      ctx.fillText("TISSUE CROSS-SECTION · QUALITATIVE OXYGEN GRADIENT", 16, 391);
      ctx.textAlign = "right";
      ctx.fillStyle = stressProgress > 0.42 ? "#E59F3C" : "#2EC4B6";
      ctx.fillText(
        stressProgress > 0.42 ? "ANGIOGENIC ALARM ON" : "NORMOXIC BASELINE",
        624,
        391
      );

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
  }, [isPlaying, replayNonce, reducedMotion, focusMode]);

  const isActivelyAnimating = isPlaying && !reducedMotion;

  return (
    <div className="space-y-2">
      <div
        data-animating={isActivelyAnimating ? "true" : "false"}
        data-frame-ticks={frameTick}
        className="relative overflow-hidden rounded-lg border border-[var(--bg-hairline-dark)] bg-[#070B11]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_58%_44%,rgba(217,93,57,0.22),transparent_48%),linear-gradient(135deg,#0B1A24,#070A0F)]"
        />
        <canvas
          ref={canvasRef}
          aria-label="Tissue-level cross-section illustrating spatial oxygen diffusion gradient from a feeding host capillary into an expanding hypoxic cellular core triggering HIF-1alpha stabilization"
          onClick={() => {
            if (!onSelectFocusMode) return;
            onSelectFocusMode(
              focusMode === "auto"
                ? "hypoxic"
                : focusMode === "hypoxic"
                ? "oxygenated"
                : "auto"
            );
          }}
          className="relative block h-[225px] w-full cursor-pointer sm:h-[340px] lg:h-[395px]"
        />
      </div>

      {onSelectFocusMode && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-specimen text-[10px] uppercase tracking-[0.08em] text-[var(--text-mist)]">
            Tissue Oxygen State:
          </span>
          <div role="group" aria-label="Prologue tissue hypoxia inspection" className="flex flex-wrap gap-1.5">
            {(
              [
                ["auto", "Auto-Evolve Gradient"],
                ["oxygenated", "< ~1 mm (Oxygenated)"],
                ["hypoxic", "> ~1–2 mm (Hypoxic Core)"],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                aria-pressed={focusMode === mode}
                onClick={() => onSelectFocusMode(mode)}
                className={`font-mono-specimen min-h-[28px] rounded border px-2 text-[10px] transition ${
                  focusMode === mode
                    ? "border-[var(--bio-vegfa)] bg-[rgba(229,159,60,0.14)] text-[var(--text-ivory)]"
                    : "border-[var(--bg-hairline-dark)] text-[var(--text-mist)] hover:text-[var(--text-ivory)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
