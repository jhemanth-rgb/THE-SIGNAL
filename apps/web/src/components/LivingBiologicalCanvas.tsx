"use client";

import { useEffect, useRef, useState } from "react";

export type BiologicalActorSelection =
  | "none"
  | "tumour_core"
  | "vegfa"
  | "vegfr2"
  | "vegfr1"
  | "bevacizumab";

export interface LivingCanvasProps {
  chapterId: string;
  /** Continuous scroll progress across Prologue (0) .. Chapter 05 (5) for smooth transitions */
  scrollProgress?: number;
  isPlaying: boolean;
  replayNonce: number;
  isoformMode: "VEGF165" | "VEGF121";
  cascadePhase: 1 | 2 | 3;
  bevacizumabPct: number;
  hypoxiaMode: "tumour_excess" | "normal";
  selectedActor: BiologicalActorSelection;
  onSelectActor: (actor: BiologicalActorSelection) => void;
  reducedMotion: boolean;
}

interface LigandParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  depth: number; // 0.65 (far) .. 1.15 (near) for atmospheric parallax
  capped: boolean;
  capProgress: number;
}

interface BloodCell {
  t: number; // normalized path position 0..1
  laneOffset: number;
  speed: number;
  rx: number;
  ry: number;
}

interface AntibodyScout {
  x: number;
  y: number;
  angle: number;
  phase: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function drawVegfaDimer(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  scale: number,
  capped: boolean,
  capProgress: number,
  highlighted: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(angle);

  // Subtle atmospheric halo on free active VEGF-A
  if (!capped) {
    ctx.fillStyle = "rgba(229,159,60,0.14)";
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();
  }

  // Two-lobed symmetric homodimer
  ctx.fillStyle = capped
    ? `rgba(229,159,60,${lerp(0.92, 0.45, capProgress)})`
    : "rgba(229,159,60,0.92)";
  ctx.strokeStyle = highlighted ? "#F4F1EA" : "#E59F3C";
  ctx.lineWidth = highlighted ? 2 : 1.1;

  ctx.beginPath();
  ctx.roundRect(-13, -5.5, 11.5, 11, 5.5);
  ctx.roundRect(1.5, -5.5, 11.5, 11, 5.5);
  ctx.fill();
  ctx.stroke();

  if (!capped || capProgress < 0.4) {
    ctx.fillStyle = "#F4F1EA";
    ctx.beginPath();
    ctx.arc(-11.5, 0, 1.8, 0, Math.PI * 2);
    ctx.arc(11.5, 0, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  if (capped) {
    const armAlpha = Math.min(1, capProgress * 1.25);
    const armLift = (1 - capProgress) * 10;
    ctx.globalAlpha = armAlpha;
    ctx.strokeStyle = highlighted ? "#FFFFFF" : "#CBD5E1";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -25 - armLift);
    ctx.lineTo(0, -13 - armLift * 0.5);
    ctx.lineTo(-11.5, -5 - armLift * 0.2);
    ctx.moveTo(0, -13 - armLift * 0.5);
    ctx.lineTo(11.5, -5 - armLift * 0.2);
    ctx.stroke();

    ctx.fillStyle = "#4CC9F0";
    ctx.beginPath();
    ctx.arc(-12, -3.5 - armLift * 0.2, 3.4, 0, Math.PI * 2);
    ctx.arc(12, -3.5 - armLift * 0.2, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawFreeAntibody(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  highlighted: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = highlighted ? "#FFFFFF" : "rgba(203,213,225,0.78)";
  ctx.lineWidth = 2.3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.lineTo(0, -1);
  ctx.lineTo(-9, -9);
  ctx.moveTo(0, -1);
  ctx.lineTo(9, -9);
  ctx.stroke();

  ctx.fillStyle = "#4CC9F0";
  ctx.beginPath();
  ctx.arc(-9.5, -9.5, 2.8, 0, Math.PI * 2);
  ctx.arc(9.5, -9.5, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function LivingBiologicalCanvas({
  chapterId,
  scrollProgress,
  isPlaying,
  replayNonce,
  isoformMode,
  cascadePhase,
  bevacizumabPct,
  hypoxiaMode,
  selectedActor,
  onSelectActor,
  reducedMotion,
}: LivingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inViewRef = useRef<boolean>(true);
  const tabHiddenRef = useRef<boolean>(false);
  // Start mid-composition (t = 3.4s) so the very first visible frame is already rich & alive
  const elapsedRef = useRef<number>(3.4);
  const [frameTick, setFrameTick] = useState(0);

  // Smoothly interpolated scene state for seamless scroll transitions
  const scrollProgressRef = useRef<number | undefined>(scrollProgress);
  const smoothScrollRef = useRef<number>(scrollProgress ?? 0);

  useEffect(() => {
    scrollProgressRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    // Only reset timeline on explicit Replay button click
    if (replayNonce > 0) {
      elapsedRef.current = 0.25;
    }
  }, [replayNonce]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Golden-ratio distributed ligands with depth layers for non-repetitive organic flow
    const ligands: LigandParticle[] = Array.from({ length: 24 }, (_, i) => {
      const golden = (i * 0.6180339887) % 1;
      return {
        x: 90 + golden * 460,
        y: 86 + ((i * 41) % 175),
        vx: Math.sin(i * 2.1) * 0.24,
        vy: 0.28 + ((i * 13) % 10) * 0.045,
        phase: i * 1.13,
        depth: 0.72 + (i % 4) * 0.13,
        capped: false,
        capProgress: 0,
      };
    });

    const bloodCells: BloodCell[] = Array.from({ length: 16 }, (_, i) => ({
      t: i / 16,
      laneOffset: ((i % 5) - 2) * 5.2,
      speed: 0.068 + (i % 3) * 0.015,
      rx: 7.2 + (i % 2) * 1.8,
      ry: 4.4 + (i % 2) * 0.9,
    }));

    const antibodyScouts: AntibodyScout[] = Array.from({ length: 7 }, (_, i) => ({
      x: 85 + i * 78,
      y: 235 + ((i % 3) - 1) * 26,
      angle: Math.sin(i) * 0.4,
      phase: i * 0.9,
    }));

    let rafId = 0;
    let isScheduled = false;
    let lastTs = performance.now();
    let tickCounter = 0;

    const chapterIndexFallback =
      chapterId === "prologue"
        ? 0
        : chapterId === "chapter-01"
        ? 1
        : chapterId === "chapter-02"
        ? 2
        : chapterId === "chapter-03"
        ? 3
        : chapterId === "chapter-04"
        ? 4
        : 5;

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
      if (!document.hidden) {
        scheduleNextFrame();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries[0]?.isIntersecting ?? true;
              inViewRef.current = visible;
              if (visible) {
                scheduleNextFrame();
              }
            },
            { threshold: 0.01 }
          )
        : null;
    observer?.observe(canvas);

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

      const currentScroll = scrollProgressRef.current;
      const targetProgress =
        typeof currentScroll === "number" ? currentScroll : chapterIndexFallback;
      smoothScrollRef.current = lerp(
        smoothScrollRef.current,
        targetProgress,
        reducedMotion ? 1 : 0.08
      );
      const sp = smoothScrollRef.current;
      const t = reducedMotion ? 3.4 : elapsedRef.current;

      const rect = canvas.getBoundingClientRect();
      const width = Math.max(320, rect.width || 640);
      const height = Math.max(260, rect.height || 400);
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

      const scaleX = width / 640;
      const scaleY = height / 400;
      ctx.scale(scaleX, scaleY);

      // Subtle restrained autonomous camera breathing & scroll-linked pan
      const camZoom =
        1 +
        (reducedMotion ? 0 : Math.sin(t * 0.28) * 0.014) +
        Math.sin(Math.min(Math.PI, sp * 0.55)) * 0.025;
      const camPanX = reducedMotion ? 0 : Math.sin(t * 0.22) * 7;
      const camPanY =
        (reducedMotion ? 0 : Math.cos(t * 0.19) * 4) -
        Math.min(1, sp / 2.5) * 14;

      // 1. Deep optical atmosphere
      const bgGrad = ctx.createRadialGradient(320, 180, 40, 320, 200, 420);
      bgGrad.addColorStop(0, "#0F1622");
      bgGrad.addColorStop(1, "#070A0F");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 640, 400);

      ctx.save();
      ctx.translate(320 + camPanX, 200 + camPanY);
      ctx.scale(camZoom, camZoom);
      ctx.translate(-320, -200);

      // Subtle light-table grid (parallaxed)
      ctx.strokeStyle = "rgba(226,232,240,0.045)";
      ctx.lineWidth = 1;
      for (let gx = 40; gx < 640; gx += 60) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, 400);
        ctx.stroke();
      }
      for (let gy = 40; gy < 400; gy += 60) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(640, gy);
        ctx.stroke();
      }

      // Compute continuous physiological parameters
      const isPrologue = chapterId === "prologue";
      const isCh1 = chapterId === "chapter-01";
      const isCh2 = chapterId === "chapter-02";
      const isCh3 = chapterId === "chapter-03";
      const isCh4 = chapterId === "chapter-04";
      const isCh5 = chapterId === "chapter-05";

      const effectiveBevPct = isCh5
        ? bevacizumabPct
        : isCh4
        ? 82
        : isPrologue
        ? 22 // subtle opening intercept demonstration on the right branch
        : 0;
      const bevFraction = effectiveBevPct / 100;

      const hypoxiaIntensity =
        isCh5 && hypoxiaMode === "normal"
          ? 0.28
          : isPrologue
          ? 0.72 + Math.sin(t * 0.65) * 0.12
          : 0.96;

      const receptorActivation = isCh3
        ? cascadePhase === 1
          ? 0.58
          : 0.96
        : isCh5
        ? Math.max(0.08, hypoxiaIntensity * (1 - 0.82 * Math.pow(bevFraction, 0.85)))
        : isCh4
        ? 0.22
        : isPrologue
        ? 0.48
        : 0.28;

      const junctionGap =
        isCh3 && cascadePhase === 3
          ? 12
          : isCh5
          ? 2 + receptorActivation * 11
          : isPrologue
          ? 4.2
          : 2.5;

      // 2. Extracellular Matrix collagen/proteoglycan curves (depth background)
      ctx.strokeStyle =
        isCh1 && isoformMode === "VEGF165"
          ? "rgba(229,159,60,0.18)"
          : "rgba(167,180,196,0.08)";
      ctx.lineWidth = 1;
      for (let row = 0; row < 5; row++) {
        const wave = reducedMotion ? 0 : Math.sin(t * 0.5 + row) * 4;
        ctx.beginPath();
        ctx.moveTo(20, 125 + row * 32 + wave);
        ctx.bezierCurveTo(
          210,
          112 + row * 32 - wave,
          430,
          140 + row * 32 + wave,
          620,
          122 + row * 32 - wave
        );
        ctx.stroke();
      }

      // 3. Tumour Microenvironment & Hypoxic Core (Upper Region)
      const clusterX = 320;
      const clusterY = isPrologue ? 104 : 66;
      const baseR = isPrologue ? 48 + Math.sin(t * 0.7) * 3 : 50;

      const hypGrad = ctx.createRadialGradient(
        clusterX,
        clusterY,
        6,
        clusterX,
        clusterY,
        baseR * 2.2
      );
      hypGrad.addColorStop(0, `rgba(217, 93, 57, ${0.56 * hypoxiaIntensity})`);
      hypGrad.addColorStop(0.5, `rgba(229, 159, 60, ${0.2 * hypoxiaIntensity})`);
      hypGrad.addColorStop(1, "rgba(10, 14, 20, 0)");
      ctx.fillStyle = hypGrad;
      ctx.beginPath();
      ctx.arc(clusterX, clusterY, baseR * 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Multi-layered tumour cells with gentle respiration
      const cellOffsets: Array<[number, number, number]> = [
        [0, 0, 12.5],
        [-22, -9, 10.5],
        [23, -7, 10.5],
        [-17, 14, 11],
        [18, 15, 11],
        [-38, 4, 9.5],
        [38, 5, 9.5],
        [0, -21, 9.5],
      ];
      for (const [idx, [ox, oy, r]] of cellOffsets.entries()) {
        const breathe = reducedMotion ? 0 : Math.sin(t * 1.5 + idx * 0.9) * 0.8;
        const isInner = idx < 5;
        ctx.fillStyle = isInner
          ? `rgba(217,93,57,${0.34 * hypoxiaIntensity})`
          : "rgba(167,180,196,0.14)";
        ctx.strokeStyle =
          selectedActor === "tumour_core"
            ? "#F4F1EA"
            : `rgba(229,159,60,${0.35 + 0.42 * hypoxiaIntensity})`;
        ctx.lineWidth = selectedActor === "tumour_core" ? 1.8 : 1;
        ctx.beginPath();
        ctx.arc(clusterX + ox, clusterY + oy, r + breathe, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      if (isPrologue) {
        // Animated expanding diffusion threshold waves
        for (let ring = 0; ring < 2; ring++) {
          const ringPhase = ((t * 0.25 + ring * 0.5) % 1);
          const rr = 52 + ringPhase * 28;
          ctx.strokeStyle = `rgba(229,159,60,${(1 - ringPhase) * 0.45})`;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(clusterX, clusterY, rr, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.fillStyle = "#A7B4C4";
        ctx.font = "10px monospace";
        ctx.textAlign = "center";
        ctx.fillText("~1–2 MM OXYGEN DIFFUSION LIMIT", clusterX, clusterY - 64);
      }

      ctx.fillStyle = "#E59F3C";
      ctx.font = "10px monospace";
      ctx.textAlign = "center";
      ctx.fillText(
        hypoxiaMode === "normal" && isCh5
          ? "NORMOXIC BASELINE TISSUE"
          : "HYPOXIC TISSUE CORE · HIF-1α → VEGF-A",
        clusterX,
        clusterY + (isPrologue ? 74 : 42)
      );

      // 4. Living Branching Vascular Network & Endothelial Lumen
      const vesselY = 294;
      const vesselPulse = reducedMotion ? 0 : Math.sin(t * 2.2) * 1.4;

      // Secondary branching capillary network (left & right forks)
      const sproutLevel =
        isCh3 && cascadePhase >= 2
          ? cascadePhase === 3
            ? 1.0
            : 0.48
          : isCh5
          ? Math.max(0.08, (receptorActivation - 0.18) * 1.2)
          : isPrologue
          ? 0.42
          : 0.18;

      const drawBranch = (
        startX: number,
        ctrl1X: number,
        ctrl2X: number,
        endX: number,
        heightPx: number,
        active: boolean
      ) => {
        ctx.save();
        ctx.strokeStyle = active
          ? `rgba(217, 93, 57, ${0.35 + sproutLevel * 0.5})`
          : "rgba(46, 196, 182, 0.35)";
        ctx.lineWidth = active ? 3.2 : 2.2;
        ctx.beginPath();
        ctx.moveTo(startX, vesselY);
        ctx.bezierCurveTo(
          ctrl1X,
          vesselY - heightPx * 0.45,
          ctrl2X,
          vesselY - heightPx * 0.8,
          endX,
          vesselY - heightPx
        );
        ctx.stroke();

        // Delicate endothelial tip-cell filopodia probing toward VEGF-A
        if (active && heightPx > 28) {
          ctx.strokeStyle = `rgba(244, 162, 97, ${0.45 * sproutLevel})`;
          ctx.lineWidth = 1.1;
          for (let f = -1; f <= 1; f++) {
            const sway = reducedMotion ? 0 : Math.sin(t * 2.4 + f) * 4;
            ctx.beginPath();
            ctx.moveTo(endX, vesselY - heightPx);
            ctx.lineTo(endX + f * 9 + sway, vesselY - heightPx - 12);
            ctx.stroke();
          }
        }
        ctx.restore();
      };

      const leftBranchH = 38 + sproutLevel * 56;
      const rightBranchH = 32 + (isPrologue ? 14 : sproutLevel * 48);
      drawBranch(168, 152, 196, 182, leftBranchH, sproutLevel > 0.35);
      drawBranch(472, 490, 448, 460, rightBranchH, sproutLevel > 0.5);

      // Plasma leakage droplets around hyperpermeable tumour vessels
      if (sproutLevel > 0.42) {
        ctx.fillStyle = `rgba(244, 162, 97, ${0.52 * sproutLevel})`;
        for (let d = 0; d < 6; d++) {
          const dy = ((t * 16 + d * 14) % 38) * sproutLevel;
          ctx.beginPath();
          ctx.arc(210 + d * 44, vesselY - 6 - dy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Main Curved Endothelial Monolayer (segmented cells with dynamic junctions)
      const cellPositions = [42, 185, 326, 468];
      const segW = 135 - junctionGap;
      for (const sx of cellPositions) {
        const yOff = Math.sin((sx / 640) * Math.PI) * -4 + vesselPulse * 0.4;
        ctx.fillStyle = isCh2 ? "rgba(46, 196, 182, 0.2)" : "rgba(46, 196, 182, 0.14)";
        ctx.strokeStyle =
          selectedActor === "vegfr2" || isCh2
            ? "#2EC4B6"
            : "rgba(46, 196, 182, 0.85)";
        ctx.lineWidth = isCh2 ? 1.85 : 1.5;
        ctx.beginPath();
        ctx.roundRect(sx, vesselY + yOff, segW, 23, 6);
        ctx.fill();
        ctx.stroke();

        // Subtle endothelial cell nucleus
        ctx.fillStyle = "rgba(46, 196, 182, 0.25)";
        ctx.beginPath();
        ctx.ellipse(sx + segW * 0.5, vesselY + yOff + 11.5, 11, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Flowing Lumen Channel & Erythrocytes
      const lumenGrad = ctx.createLinearGradient(0, vesselY + 23, 0, vesselY + 80);
      lumenGrad.addColorStop(0, "rgba(18, 30, 42, 0.92)");
      lumenGrad.addColorStop(1, "rgba(12, 20, 30, 0.95)");
      ctx.fillStyle = lumenGrad;
      ctx.fillRect(42, vesselY + 23, 558, 56);

      ctx.strokeStyle = "rgba(46, 196, 182, 0.45)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(42, vesselY + 79 + vesselPulse * 0.3);
      ctx.lineTo(600, vesselY + 79 + vesselPulse * 0.3);
      ctx.stroke();

      for (const cell of bloodCells) {
        if (shouldAdvance) {
          cell.t = (cell.t + cell.speed * dt) % 1;
        }
        const cx = 48 + cell.t * 546;
        const turb =
          sproutLevel > 0.45 && !reducedMotion
            ? Math.sin(t * 4.5 + cell.t * 14) * sproutLevel * 4.5
            : 0;
        const cy = vesselY + 51 + cell.laneOffset + turb;
        ctx.fillStyle = "rgba(217, 93, 57, 0.46)";
        ctx.strokeStyle = "rgba(229, 159, 60, 0.52)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(cx, cy, cell.rx, cell.ry, turb * 0.04, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // 5. VEGFR-2 Receiver Pairs & VEGFR-1 Decoy
      const vegfr2Centers = [170, 320, 470];
      for (const [idx, rx] of vegfr2Centers.entries()) {
        const activeSignal =
          (isCh3 && cascadePhase >= 1) ||
          (isCh5 && receptorActivation > 0.34 && idx !== 2) ||
          (isPrologue && idx === 0);
        const spread = activeSignal ? 9 : 17;
        const sway = reducedMotion ? 0 : Math.sin(t * 1.6 + idx) * 1.2;

        ctx.strokeStyle = selectedActor === "vegfr2" ? "#F4F1EA" : "#2EC4B6";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(rx - spread, vesselY);
        ctx.lineTo(rx - spread + sway, vesselY - 28);
        ctx.moveTo(rx + spread, vesselY);
        ctx.lineTo(rx + spread + sway, vesselY - 28);
        ctx.stroke();

        ctx.fillStyle = activeSignal ? "#F4A261" : "#2EC4B6";
        ctx.beginPath();
        ctx.arc(rx - spread + sway, vesselY - 30, 3.8, 0, Math.PI * 2);
        ctx.arc(rx + spread + sway, vesselY - 30, 3.8, 0, Math.PI * 2);
        ctx.fill();

        if (activeSignal) {
          const sparkOffset = ((t * 24 + idx * 7) % 18);
          ctx.fillStyle = "#F4A261";
          ctx.beginPath();
          ctx.arc(rx, vesselY + 6 + sparkOffset, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // VEGFR-1 Decoy Modulator
      ctx.strokeStyle = selectedActor === "vegfr1" ? "#F4F1EA" : isCh2 ? "#CBD5E1" : "#94A3B8";
      ctx.lineWidth = isCh2 ? 2.4 : 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(552, vesselY);
      ctx.lineTo(552, vesselY - 24);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = isCh2 ? "rgba(148,163,184,0.65)" : "rgba(148,163,184,0.45)";
      ctx.fillRect(545, vesselY - 33, 14, 9);
      ctx.fillStyle = isCh2 ? "#F4F1EA" : "#A7B4C4";
      ctx.font = "9px monospace";
      ctx.fillText("VEGFR-1", 552, vesselY + 15);

      // Chapter-specific optical inset callouts to differentiate Ch. 01 (VEGF-A Dimer Geometry) vs. Ch. 02 (Endothelial Receivers)
      if (isCh1) {
        ctx.save();
        ctx.fillStyle = "rgba(8,11,16,0.82)";
        ctx.strokeStyle = "rgba(229,159,60,0.45)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(22, 134, 188, 92, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#E59F3C";
        ctx.font = "9px monospace";
        ctx.textAlign = "left";
        ctx.fillText("HOMODIMER GEOMETRY", 34, 152);

        drawVegfaDimer(ctx, 114, 184, Math.sin(t * 0.4) * 0.08, 1.55, false, 0, true);
        ctx.fillStyle = "#F4F1EA";
        ctx.font = "8.5px monospace";
        ctx.textAlign = "center";
        ctx.fillText("POLE A", 74, 214);
        ctx.fillText("POLE B", 154, 214);
        ctx.restore();
      } else if (isCh2) {
        ctx.save();
        ctx.fillStyle = "rgba(8,11,16,0.82)";
        ctx.strokeStyle = "rgba(46,196,182,0.5)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(22, 146, 205, 76, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#2EC4B6";
        ctx.font = "9px monospace";
        ctx.textAlign = "left";
        ctx.fillText("QUIESCENT ENDOTHELIAL LINING", 34, 165);
        ctx.fillStyle = "#A7B4C4";
        ctx.fillText("· VEGFR-2: Primary switch (unlit)", 34, 185);
        ctx.fillText("· VEGFR-1: High-affinity decoy", 34, 203);
        ctx.restore();
      }

      // 6. Free Circulating Bevacizumab Scouts (when therapeutic intercept is active)
      if (effectiveBevPct > 0) {
        const visibleScouts = Math.max(2, Math.round(antibodyScouts.length * bevFraction));
        for (let s = 0; s < visibleScouts; s++) {
          const ab = antibodyScouts[s];
          if (!ab) continue;
          const ax =
            isPrologue
              ? 430 + (s % 2) * 58 + Math.sin(t * 0.9 + ab.phase) * 10
              : (ab.x + Math.sin(t * 0.7 + ab.phase) * 18);
          const ay = ab.y + Math.cos(t * 0.8 + ab.phase) * 12;
          drawFreeAntibody(
            ctx,
            ax,
            ay,
            ab.angle + Math.sin(t + ab.phase) * 0.16,
            selectedActor === "bevacizumab"
          );
        }
      }

      // 7. Moving VEGF-A Ligands (with depth scaling & steric capping)
      const activeCount = isPrologue ? 14 : isCh1 && isoformMode === "VEGF165" ? 16 : 22;
      const cappedCount = Math.round(activeCount * bevFraction);

      for (let i = 0; i < activeCount; i++) {
        const p = ligands[i];
        if (!p) continue;
        // In Prologue, preferentially intercept ligands on the right half so both states are visibly told!
        p.capped = isPrologue ? p.x > 335 && i % 2 === 0 : i < cappedCount;
        p.capProgress = p.capped ? Math.min(1, p.capProgress + (shouldAdvance ? dt * 1.8 : 1)) : 0;

        if (shouldAdvance) {
          const speedMult = isCh1 && isoformMode === "VEGF165" ? 0.45 : 1.0;
          p.x += (p.vx * speedMult + Math.sin(t * 1.1 + p.phase) * 0.22) * p.depth;
          p.y += p.vy * speedMult * p.depth;

          if (p.capped && p.y > vesselY - 52) {
            // Smooth curved lateral drift away from receptors along interstitial fluid flow
            const lateralSign = p.x >= 320 ? 1 : -1;
            p.vy = -Math.abs(p.vy) * 0.45;
            p.x += lateralSign * 0.55 * p.depth;
            p.y = vesselY - 52;
          } else if (p.y > vesselY - 32) {
            p.y = clusterY + 28;
            p.x = 110 + ((i * 73 + Math.round(t * 18)) % 420);
          } else if (p.y < clusterY + 20) {
            p.vy = Math.abs(p.vy);
          }

          if (p.x < 68 || p.x > 572) p.vx *= -1;
        }

        drawVegfaDimer(
          ctx,
          p.x,
          p.y,
          p.capped ? 0 : Math.sin(t * 0.9 + p.phase) * 0.22,
          p.depth,
          p.capped,
          p.capProgress,
          selectedActor === "vegfa" || (p.capped && selectedActor === "bevacizumab")
        );
      }

      ctx.restore(); // end camera transform

      // 8. Non-scaled Optical HUD Strip
      ctx.fillStyle = "rgba(8,11,16,0.72)";
      ctx.fillRect(0, 374, 640, 26);
      ctx.fillStyle = "#A7B4C4";
      ctx.font = "10px monospace";
      ctx.textAlign = "left";
      ctx.fillText(
        `CONCEPTUAL MICROENVIRONMENT · JUNCTION GAP ${junctionGap.toFixed(1)} PX`,
        16,
        391
      );
      ctx.textAlign = "right";
      ctx.fillStyle = effectiveBevPct > 0 ? "#4CC9F0" : "#E59F3C";
      ctx.fillText(
        effectiveBevPct > 0
          ? `INTERCEPT ACTIVE (${effectiveBevPct}%)`
          : `VEGFR-2 DRIVE ${Math.round(receptorActivation * 100)}%`,
        624,
        391
      );

      ctx.restore();

      if (shouldAdvance) {
        scheduleNextFrame();
      }
    };

    // Paint initial composed frame synchronously on mount before scheduling rAF
    renderFrame(performance.now());
    scheduleNextFrame();

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibility);
      observer?.disconnect();
    };
  }, [
    chapterId,
    isPlaying,
    replayNonce,
    isoformMode,
    cascadePhase,
    bevacizumabPct,
    hypoxiaMode,
    selectedActor,
    reducedMotion,
  ]);

  const isActivelyAnimating = isPlaying && !reducedMotion;

  return (
    <div
      data-animating={isActivelyAnimating ? "true" : "false"}
      data-frame-ticks={frameTick}
      className="relative overflow-hidden rounded-lg border border-[var(--bg-hairline-dark)] bg-[#070A0F]"
    >
      {/* Pre-hydration / immediate visual backdrop so no blank black frame ever appears */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_26%,rgba(217,93,57,0.22),transparent_48%),linear-gradient(to_bottom,#0B1018,#070A0F)]"
      />
      <canvas
        ref={canvasRef}
        aria-label="Autonomous animated biological microenvironment showing hypoxic tissue, VEGF-A signals, branching vessels, endothelial VEGFR-2 receptors, and Bevacizumab interception"
        onClick={() =>
          onSelectActor(
            chapterId === "chapter-04" || chapterId === "chapter-05"
              ? "bevacizumab"
              : chapterId === "chapter-02" || chapterId === "chapter-03"
              ? "vegfr2"
              : "vegfa"
          )
        }
        className="relative block h-[225px] w-full cursor-pointer sm:h-[340px] lg:h-[390px]"
      />
    </div>
  );
}
