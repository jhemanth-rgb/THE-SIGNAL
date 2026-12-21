"use client";

import { useEffect, useRef, useState } from "react";
import { ReadingDepth } from "@/components/TopNavBar";

export type CascadePathwayId = "all" | "erk" | "akt" | "src_enos";

export interface IntracellularCascadeSceneProps {
  isPlaying: boolean;
  replayNonce: number;
  reducedMotion: boolean;
  cascadePhase: 1 | 2 | 3;
  readingDepth?: ReadingDepth;
}

const PATHWAY_NOTES: Record<
  CascadePathwayId,
  {
    plainName: string;
    deepName: string;
    plainMechanismTag: string;
    deepPhosphoSite: string;
    plainSummary: string;
    deepScience: string;
    plainOutcome: string;
    deepOutcome: string;
    colorClass: string;
  }
> = {
  all: {
    plainName: "Three Parallel Instructions Inside the Vessel Cell",
    deepName: "Parallel VEGFR-2 Intracellular Signalling Network",
    plainMechanismTag: "Protein phosphorylation turns the receiver switch on",
    deepPhosphoSite: "Tyr951 · Tyr1175 · Tyr1054/1059",
    plainSummary:
      "Receptor activation: the cell receives the growth instruction. Small chemical 'on' tags (protein phosphorylation) switch the inner ends of paired VEGFR-2 receivers on—sending three separate orders at once rather than one single line.",
    deepScience:
      "VEGF-A-induced VEGFR-2 dimerization triggers trans-autophosphorylation at distinct intracellular tyrosines (including Tyr1175, Tyr951, and activation-loop Tyr1054/1059), recruiting context-dependent adaptors in parallel.",
    plainOutcome: "Cells divide, stay alive, and loosen vessel seams",
    deepOutcome: "Endothelial proliferation, survival, and junctional permeability",
    colorClass: "text-[var(--bio-mab-cdr)]",
  },
  erk: {
    plainName: "Cell Growth Pathway",
    deepName: "Cell Growth Pathway · PLCγ → PKC → MAPK/ERK",
    plainMechanismTag: "Protein phosphorylation (Growth tag)",
    deepPhosphoSite: "Primarily Phospho-Tyr1175",
    plainSummary:
      "A chain of messages inside the blood-vessel cell that encourages cells to divide and multiply so existing vessels can supply cells for new sprouts.",
    deepScience:
      "Phosphorylation at Tyr1175 recruits PLCγ, generating IP3/DAG to activate PKC and drive the Raf–MEK–MAPK/ERK transcriptional cascade supporting endothelial mitogenesis.",
    plainOutcome: "Vessel-lining cells divide and multiply",
    deepOutcome: "Cell Proliferation (Vessel Sprouting Division)",
    colorClass: "text-[var(--bio-signal-on)]",
  },
  akt: {
    plainName: "Cell Survival Pathway",
    deepName: "Cell Survival Pathway · PI3K → Akt",
    plainMechanismTag: "Stay-alive switch",
    deepPhosphoSite: "Adaptors Downstream of Activated VEGFR-2",
    plainSummary:
      "Signals that help stressed or moving blood-vessel cells resist natural breakdown and stay alive while new capillary branches form.",
    deepScience:
      "PI3K lipid kinase activation generates PIP3 to phosphorylate Akt (PKB), upregulating anti-apoptotic survival factors (such as Bcl-2/survivin) and supporting endothelial persistence.",
    plainOutcome: "Blood-vessel cells stay alive during remodeling",
    deepOutcome: "Endothelial Cell Survival",
    colorClass: "text-[var(--bio-endothelial)]",
  },
  src_enos: {
    plainName: "Vessel Response & Leak Pathway",
    deepName: "Vessel Response Pathway · TSAd / Src & eNOS / NO / Ca²⁺",
    plainMechanismTag: "Protein phosphorylation (Seam-loosening tag)",
    deepPhosphoSite: "Primarily Phospho-Tyr951 (+ Tyr1175 Ca²⁺ input)",
    plainSummary:
      "Signals that influence how blood vessels grow and behave by relaxing tight seams between vessel cells—allowing fluid and tip cells to push outward. When tumours over-send VEGF-A, vessels become leaky and tangled.",
    deepScience:
      "Phospho-Tyr951 recruits TSAd to activate Src family kinases, modulating VE-cadherin adherens junctions alongside eNOS/nitric oxide (NO) and Ca²⁺ fluxes that elevate microvascular permeability and interstitial fluid pressure.",
    plainOutcome: "Vessel seams loosen, fluid leaks, and sprouts push outward",
    deepOutcome: "Junctional Disassembly & Vascular Permeability",
    colorClass: "text-[var(--bio-hypoxia)]",
  },
};

/**
 * Chapter 03 Environment — Intracellular Biochemical Signalling Network.
 * Places the visitor inside the endothelial cytoplasm beneath an activated VEGFR-2 dimer,
 * visually separating phosphorylation at Tyr951 / Tyr1175 / Tyr1054-1059 into three distinct
 * branching downstream pathways without fabricating quantitative kinetic strengths.
 */
export function IntracellularCascadeScene({
  isPlaying,
  replayNonce,
  reducedMotion,
  cascadePhase,
  readingDepth = "plain",
}: IntracellularCascadeSceneProps) {
  const [selectedPathway, setSelectedPathway] = useState<CascadePathwayId>("all");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inViewRef = useRef<boolean>(true);
  const tabHiddenRef = useRef<boolean>(false);
  const elapsedRef = useRef<number>(2.8);
  const [frameTick, setFrameTick] = useState(0);

  useEffect(() => {
    if (replayNonce > 0) {
      elapsedRef.current = 0.15;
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

    const drawNodeBox = (
      x: number,
      y: number,
      w: number,
      h: number,
      label: string,
      color: string,
      active: boolean,
      dimmed: boolean
    ) => {
      ctx.save();
      ctx.globalAlpha = dimmed ? 0.25 : 1;
      ctx.fillStyle = active ? "rgba(17, 24, 34, 0.94)" : "rgba(11, 15, 22, 0.85)";
      ctx.strokeStyle = active ? color : "rgba(167, 180, 196, 0.35)";
      ctx.lineWidth = active ? 1.8 : 1;
      ctx.beginPath();
      ctx.roundRect(x - w / 2, y - h / 2, w, h, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = active ? "#F4F1EA" : "#A7B4C4";
      ctx.font = "9.5px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, x, y);
      ctx.restore();
    };

    const drawBranchConduit = (
      pts: Array<[number, number]>,
      color: string,
      active: boolean,
      dimmed: boolean,
      t: number,
      speed: number,
      phaseOffset: number
    ) => {
      ctx.save();
      ctx.globalAlpha = dimmed ? 0.22 : active ? 0.92 : 0.4;
      ctx.strokeStyle = color;
      ctx.lineWidth = active ? 2.2 : 1.4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.beginPath();
      pts.forEach(([x, y], i) => {
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Sequential information pulse packet along distinct conduit
      if (active && !reducedMotion) {
        const u = ((t * speed + phaseOffset) % 1);
        const segIdx = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1)));
        const localU = u * (pts.length - 1) - segIdx;
        const p0 = pts[segIdx]!;
        const p1 = pts[segIdx + 1]!;
        const px = p0[0] + (p1[0] - p0[0]) * localU;
        const py = p0[1] + (p1[1] - p0[1]) * localU;

        ctx.fillStyle = "#F4F1EA";
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(px, py, 3.6, 0, Math.PI * 2);
        ctx.fill();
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

      const t = reducedMotion ? 2.0 : elapsedRef.current;
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(320, rect.width || 640);
      const height = Math.max(225, rect.height || 400);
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
      ctx.scale(width / 640, height / 410);

      // 1. Cytoplasmic Circuit Backdrop (strictly inside endothelial cell)
      const bg = ctx.createRadialGradient(320, 120, 20, 320, 220, 380);
      bg.addColorStop(0, "#0F1A24");
      bg.addColorStop(1, "#06090F");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 640, 410);

      // Top Phospholipid Bilayer Anchor Strip (Separating Extracellular Trigger from Cytoplasm)
      ctx.fillStyle = "rgba(10, 18, 28, 0.9)";
      ctx.fillRect(0, 0, 640, 56);
      ctx.strokeStyle = "rgba(46, 196, 182, 0.52)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 56);
      ctx.lineTo(640, 56);
      ctx.moveTo(0, 66);
      ctx.lineTo(640, 66);
      ctx.stroke();

      const isDeep = readingDepth === "deep";

      ctx.font = "9px monospace";
      ctx.textAlign = "left";
      ctx.fillStyle = "#E59F3C";
      ctx.fillText(
        isDeep
          ? "OUTSIDE: 1 VEGF-A BRIDGES 2 VEGFR-2"
          : "OUTSIDE CELL: 1 SIGNAL BRIDGES 2 RECEIVERS",
        16,
        20
      );
      ctx.fillStyle = "#2EC4B6";
      ctx.textAlign = "right";
      ctx.fillText(
        isDeep
          ? "INSIDE CYTOPLASM: BRANCHING CASCADE"
          : "INSIDE VESSEL CELL: 3 SEPARATE PATHWAYS",
        624,
        20
      );

      // 2. Bridged VEGF-A / VEGFR-2 Dimer Anchor at Top Center (x=320)
      const isPhosphoActive = cascadePhase >= 2;
      const isOutcomeActive = cascadePhase >= 3;
      const stalkGap = cascadePhase === 1 && !reducedMotion ? 16 - Math.min(5, (t % 3) * 2) : 11;

      // VEGF-A homodimer bridging extracellular tops
      ctx.fillStyle = "rgba(229, 159, 60, 0.92)";
      ctx.strokeStyle = "#F4F1EA";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(302, 22, 17, 11, 5.5);
      ctx.roundRect(321, 22, 17, 11, 5.5);
      ctx.fill();
      ctx.stroke();

      // Two VEGFR-2 stalks pulled together through top lipid membrane into kinase lobes
      ctx.strokeStyle = "#2EC4B6";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(320 - stalkGap, 32);
      ctx.lineTo(320 - stalkGap, 84);
      ctx.moveTo(320 + stalkGap, 32);
      ctx.lineTo(320 + stalkGap, 84);
      ctx.stroke();

      // Paired Kinase Domains with Trans-Autophosphorylation Nodes
      ctx.fillStyle = isPhosphoActive ? "rgba(244, 162, 97, 0.2)" : "rgba(46, 196, 182, 0.14)";
      ctx.strokeStyle = isPhosphoActive ? "#F4A261" : "#2EC4B6";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(206, 84, 228, 64, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#F4F1EA";
      ctx.font = "9.5px monospace";
      ctx.textAlign = "center";
      ctx.fillText(
        isDeep ? "VEGFR-2 KINASE DIMER" : "RECEPTOR SWITCH (PHOSPHORYLATED)",
        320,
        99
      );

      // Explicit Phosphorylation / Chemical Switch Sites spaced cleanly inside the dimer box
      const pSites: Array<{ x: number; y: number; label: string; color: string }> = [
        { x: 242, y: 118, label: isDeep ? "P-Tyr1175" : "Growth tag", color: "#F4A261" },
        { x: 320, y: 118, label: isDeep ? "P-Tyr1054/59" : "Switch ON", color: "#2EC4B6" },
        { x: 398, y: 118, label: isDeep ? "P-Tyr951" : "Vessel tag", color: "#D95D39" },
      ];
      for (const site of pSites) {
        ctx.fillStyle = isPhosphoActive ? site.color : "#4A5565";
        ctx.beginPath();
        ctx.arc(site.x, site.y, isPhosphoActive ? 5.2 : 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isPhosphoActive ? "#F4F1EA" : "#A7B4C4";
        ctx.font = "8.5px monospace";
        ctx.fillText(site.label, site.x, site.y + 17);
      }

      // 3. Three Distinct Non-Linear Branching Pathways
      const dimErk = selectedPathway !== "all" && selectedPathway !== "erk";
      const dimAkt = selectedPathway !== "all" && selectedPathway !== "akt";
      const dimSrc = selectedPathway !== "all" && selectedPathway !== "src_enos";

      // Branch 1: Cell Growth
      const erkPts: Array<[number, number]> = [
        [242, 148],
        [172, 178],
        [114, 212],
        [114, 276],
        [114, 336],
      ];
      drawBranchConduit(erkPts, "#F4A261", isPhosphoActive, dimErk, t, 0.58, 0.0);
      drawNodeBox(
        114,
        212,
        134,
        26,
        isDeep ? "PLCγ → DAG / PKC" : "Chemical tag relay",
        "#F4A261",
        isPhosphoActive,
        dimErk
      );
      drawNodeBox(
        114,
        276,
        134,
        26,
        isDeep ? "MAPK / ERK" : "Growth signal chain",
        "#F4A261",
        isOutcomeActive,
        dimErk
      );
      drawNodeBox(
        114,
        342,
        148,
        30,
        isDeep ? "CELL PROLIFERATION" : "CELLS MULTIPLY",
        "#F4A261",
        isOutcomeActive,
        dimErk
      );

      // Branch 2: Cell Survival
      const aktPts: Array<[number, number]> = [
        [320, 148],
        [320, 212],
        [320, 276],
        [320, 336],
      ];
      drawBranchConduit(aktPts, "#2EC4B6", isPhosphoActive, dimAkt, t, 0.46, 0.35);
      drawNodeBox(
        320,
        212,
        122,
        26,
        isDeep ? "PI3K / PIP3" : "Protect relay",
        "#2EC4B6",
        isPhosphoActive,
        dimAkt
      );
      drawNodeBox(
        320,
        276,
        122,
        26,
        isDeep ? "Akt (PKB)" : "Stay-alive signal",
        "#2EC4B6",
        isOutcomeActive,
        dimAkt
      );
      drawNodeBox(
        320,
        342,
        136,
        30,
        isDeep ? "CELL SURVIVAL" : "CELLS STAY ALIVE",
        "#2EC4B6",
        isOutcomeActive,
        dimAkt
      );

      // Branch 3: Vessel Response & Permeability
      const srcPts: Array<[number, number]> = [
        [398, 148],
        [468, 178],
        [526, 212],
        [526, 276],
        [526, 336],
      ];
      drawBranchConduit(srcPts, "#D95D39", isPhosphoActive, dimSrc, t, 0.64, 0.68);
      drawNodeBox(
        526,
        212,
        134,
        26,
        isDeep ? "TSAd / Src" : "Seam-loosen relay",
        "#D95D39",
        isPhosphoActive,
        dimSrc
      );
      drawNodeBox(
        526,
        276,
        134,
        26,
        isDeep ? "eNOS / NO · Ca²⁺" : "Vessel-gap signal",
        "#D95D39",
        isOutcomeActive,
        dimSrc
      );
      drawNodeBox(
        526,
        342,
        152,
        30,
        isDeep ? "PERMEABILITY & SPROUT" : "SPROUT & LEAK FLUID",
        "#D95D39",
        isOutcomeActive,
        dimSrc
      );

      // VE-cadherin junction loosening indicator under Branch 3 when Phase 3 is active
      if (isOutcomeActive && !dimSrc) {
        ctx.save();
        ctx.strokeStyle = "rgba(217, 93, 57, 0.65)";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(444, 323, 164, 38);
        ctx.restore();
      }

      // Bottom Educational Framing Strip
      ctx.fillStyle = "rgba(8,11,16,0.86)";
      ctx.fillRect(0, 384, 640, 26);
      ctx.fillStyle = "#A7B4C4";
      ctx.font = "9.5px monospace";
      ctx.textAlign = "left";
      ctx.fillText("SIMPLIFIED EDUCATIONAL PATHWAY NETWORK (CONTEXT-DEPENDENT)", 16, 401);
      ctx.textAlign = "right";
      ctx.fillStyle = "#F4A261";
      ctx.fillText("NO QUANTITATIVE SIGNAL AMPLITUDES CLAIMED", 624, 401);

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
  }, [isPlaying, replayNonce, reducedMotion, cascadePhase, selectedPathway, readingDepth]);

  const activeNote = PATHWAY_NOTES[selectedPathway];
  const isDeep = readingDepth === "deep";
  const isActivelyAnimating = isPlaying && !reducedMotion;

  const branchButtons = isDeep
    ? ([
        ["all", "All 3 Branches"],
        ["erk", "PLCγ–ERK (Multiply)"],
        ["akt", "PI3K–Akt (Survive)"],
        ["src_enos", "Src / eNOS (Leak)"],
      ] as const)
    : ([
        ["all", "All 3 Pathways"],
        ["erk", "Cell Growth (Multiply)"],
        ["akt", "Cell Survival (Stay Alive)"],
        ["src_enos", "Vessel Response (Leak)"],
      ] as const);

  return (
    <div className="space-y-2.5">
      <div
        data-animating={isActivelyAnimating ? "true" : "false"}
        data-frame-ticks={frameTick}
        className="relative overflow-hidden rounded-lg border border-[var(--bg-hairline-dark)] bg-[#06090F]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(244,162,97,0.12),transparent_55%),linear-gradient(to_bottom,#0C1520,#06090F)]"
        />
        <canvas
          ref={canvasRef}
          aria-label="Intracellular VEGFR-2 biochemical signalling cascade splitting phosphorylation at Tyr1175 and Tyr951 into three distinct branches: PLCgamma-ERK proliferation, PI3K-Akt survival, and TSAd/Src plus eNOS permeability"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = (e.clientX - rect.left) / (rect.width || 1);
            if (relX < 0.34) setSelectedPathway("erk");
            else if (relX < 0.66) setSelectedPathway("akt");
            else setSelectedPathway("src_enos");
          }}
          className="relative block h-[230px] w-full cursor-pointer sm:h-[335px] lg:h-[370px]"
        />
      </div>

      {/* Individual Downstream Pathway Selection Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-specimen text-[10px] uppercase tracking-[0.08em] text-[var(--text-mist)]">
          Focus Branch:
        </span>
        <div role="group" aria-label="Select downstream signalling branch" className="flex flex-wrap gap-1.5">
          {branchButtons.map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={selectedPathway === id}
              onClick={() => setSelectedPathway(id)}
              className={`font-mono-specimen min-h-[28px] rounded border px-2 text-[10px] transition ${
                selectedPathway === id
                  ? "border-[var(--bio-signal-on)] bg-[rgba(244,162,97,0.16)] text-[var(--text-ivory)]"
                  : "border-[var(--bg-hairline-dark)] text-[var(--text-mist)] hover:text-[var(--text-ivory)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Progressive Plain English / Deep Science Pathway Card */}
      <div
        aria-live="polite"
        className="rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)]/80 p-2.5 text-[11px]"
      >
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="font-semibold text-[var(--text-ivory)]">
            {isDeep ? activeNote.deepName : activeNote.plainName}
          </span>
          <span className={`font-mono-specimen text-[10px] ${activeNote.colorClass}`}>
            {isDeep ? activeNote.deepPhosphoSite : activeNote.plainMechanismTag}
          </span>
        </div>
        <p className="mt-1 leading-snug text-[var(--text-mist)]">
          {isDeep ? activeNote.deepScience : activeNote.plainSummary}
        </p>
        <p className="mt-1.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--bg-hairline-dark)] pt-1.5 text-[10.5px] text-[var(--text-mist)]/90">
          <span>
            <strong className="font-medium text-[var(--text-ivory)]">Outcome:</strong>{" "}
            {isDeep ? activeNote.deepOutcome : activeNote.plainOutcome}
          </span>
          <span className="font-mono-specimen text-[9.5px] text-[var(--text-mist)]">
            Pathways are context-dependent, not identical linear switches
          </span>
        </p>
      </div>
    </div>
  );
}
