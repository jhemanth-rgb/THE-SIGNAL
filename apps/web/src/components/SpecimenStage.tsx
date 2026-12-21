"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import {
  EndothelialMembraneScene,
  MembraneReceptorSelection,
} from "@/components/EndothelialMembraneScene";
import { IntracellularCascadeScene } from "@/components/IntracellularCascadeScene";
import {
  BiologicalActorSelection,
  LivingBiologicalCanvas,
} from "@/components/LivingBiologicalCanvas";
import { Molecular1BJ1Fallback } from "@/components/Molecular1BJ1Fallback";
import { ReadingDepth } from "@/components/TopNavBar";
import {
  VegfaMolecularPortrait,
  VegfaPoleSelection,
} from "@/components/VegfaMolecularPortrait";
import {
  loadPdb1BJ1,
  MolecularActorId,
  MolecularRepresentation,
  PDB_ACTOR_DESCRIPTIONS,
} from "@/lib/pdb1bj1";
import { ChapterRecord, MechanismStepRecord } from "@/lib/schemas";

const STATIC_PDB_1BJ1 = loadPdb1BJ1();

const LazyMolecular1BJ1Viewer = dynamic(
  () => import("@/components/Molecular1BJ1Viewer"),
  {
    ssr: false,
    loading: () => (
      <Molecular1BJ1Fallback
        dataset={STATIC_PDB_1BJ1}
        selectedActor="all"
        representation="both"
        showStericZone={false}
        showSchematicIgG={false}
        onSelectActor={() => {}}
        fallbackReason="Preparing interactive 3D WebGL microscope from experimental PDB 1BJ1 coordinates…"
      />
    ),
  }
);

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export function computeSignalBalance(
  bevacizumabPct: number,
  hypoxiaMode: "tumour_excess" | "normal"
) {
  const bevFraction = bevacizumabPct / 100;
  const baselineDrive = hypoxiaMode === "tumour_excess" ? 1.0 : 0.35;
  const neutralizationFactor = 1.0 - 0.85 * Math.pow(bevFraction, 0.85);
  const freeVegfa = Math.max(0.05, Math.min(1.0, baselineDrive * neutralizationFactor));
  const vegfr2Activation = Math.max(0.06, Math.min(1.0, Math.pow(freeVegfa, 1.1)));
  const sproutingDrive = Math.max(0.05, Math.min(1.0, 0.92 * vegfr2Activation + 0.04));
  const permeability = Math.max(0.08, Math.min(1.0, 0.88 * vegfr2Activation + 0.07));

  let stateLabel = "Unchecked Tumour VEGF-A Excess";
  if (hypoxiaMode === "normal") {
    stateLabel = "Physiological Baseline";
  } else if (bevacizumabPct >= 20 && bevacizumabPct <= 70) {
    stateLabel = "Transient Normalization Window (Illustrative)";
  } else if (bevacizumabPct > 70) {
    stateLabel = "High VEGF-A Intercept";
  }

  return {
    freeVegfaPct: Math.round(freeVegfa * 100),
    vegfr2Pct: Math.round(vegfr2Activation * 100),
    sproutingPct: Math.round(sproutingDrive * 100),
    permeabilityPct: Math.round(permeability * 100),
    stateLabel,
  };
}

const STAGE_SCALE_LABELS_PLAIN: Record<string, string> = {
  "chapter-01": "Scale: Single Signal Molecule (~10 nm Context)",
  "chapter-02": "Scale Switch → Inner Wall of a Blood Vessel",
  "chapter-03": "Scale Switch → Inside the Blood Vessel Cell",
  "chapter-04": "Scale Switch → Experimental Complex (PDB 1BJ1)",
  "chapter-05": "Scale Switch → Antibody Level vs. Vessel Signalling",
};

const STAGE_SCALE_LABELS_DEEP: Record<string, string> = {
  "chapter-01": "Scale: Single-Molecule Specimen (~10 nm Context)",
  "chapter-02": "Scale Switch → Endothelial Surface Cutaway (Apical Membrane)",
  "chapter-03": "Scale Switch → Intracellular Cytoplasm (Downstream Circuitry)",
  "chapter-04": "Scale Switch → 2.40 Å Crystal Complex (PDB 1BJ1)",
  "chapter-05": "Scale Switch → Extravascular Dose-Response Consequence",
};

interface SpecimenStageProps {
  activeChapter: ChapterRecord;
  mechanismSteps: MechanismStepRecord[];
  scrollProgress?: number;
  forceReducedMotion?: boolean;
  readingDepth?: ReadingDepth;
  isPlaying?: boolean;
  onTogglePlay?: () => void;
  compact?: boolean;
}

const BIO_ACTOR_NOTES: Record<BiologicalActorSelection, string> = {
  none: "Click any biological structure or choose a control below to inspect its role.",
  tumour_core:
    "Hypoxic Tissue Core: Oxygen-short cells stabilize HIF-1α and increase VEGF-A transcription.",
  vegfa:
    "VEGF-A Homodimer: Secreted two-lobed protein carrying two symmetric receptor-binding poles.",
  vegfr2:
    "VEGFR-2 (KDR): Primary endothelial receiver driving proliferation, survival, and vessel permeability.",
  vegfr1:
    "VEGFR-1 (Flt-1): High-affinity weak-kinase companion acting mainly as a VEGF-A modulator/decoy.",
  bevacizumab:
    "Bevacizumab (~149 kDa IgG1): Binds free VEGF-A outside cells—never attaches to cancer cells or VEGFR-2.",
};

export function SpecimenStage({
  activeChapter,
  mechanismSteps,
  scrollProgress,
  forceReducedMotion = false,
  readingDepth = "plain",
  isPlaying: controlledIsPlaying,
  onTogglePlay,
  compact = false,
}: SpecimenStageProps) {
  const pdbDataset = STATIC_PDB_1BJ1;

  const [internalIsPlaying, setInternalIsPlaying] = useState(true);
  const [replayNonce, setReplayNonce] = useState(0);
  const [osReducedMotion, setOsReducedMotion] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const stageRootRef = useRef<HTMLDivElement | null>(null);
  const [compactVisible, setCompactVisible] = useState(!compact);

  const isPlaying = controlledIsPlaying ?? internalIsPlaying;
  const reducedMotion = osReducedMotion || forceReducedMotion;

  const handleTogglePlay = () => {
    if (onTogglePlay) {
      onTogglePlay();
    } else {
      setInternalIsPlaying((p) => !p);
    }
  };

  // Living environment & Phase 1/2 scene controls
  const [isoformMode, setIsoformMode] = useState<"VEGF165" | "VEGF121">("VEGF165");
  const [vegfaPole, setVegfaPole] = useState<VegfaPoleSelection>("dimer");
  const [membraneReceptor, setMembraneReceptor] =
    useState<MembraneReceptorSelection>("all");
  const [cascadePhase, setCascadePhase] = useState<1 | 2 | 3>(2);
  const [bioActor, setBioActor] = useState<BiologicalActorSelection>("none");

  // Chapter 04 3D PDB 1BJ1 controls
  const [force2DFallback, setForce2DFallback] = useState(false);
  const [representation, setRepresentation] =
    useState<MolecularRepresentation>("both");
  const [selectedMolActor, setSelectedMolActor] =
    useState<MolecularActorId>("all");
  const [showStericZone, setShowStericZone] = useState(false);
  const [showSchematicIgG, setShowSchematicIgG] = useState(false);
  const [cameraResetNonce, setCameraResetNonce] = useState(0);
  const [manualYawOffsetRad, setManualYawOffsetRad] = useState(0);

  // Chapter 05 Signal Balance Explorer controls
  const [bevacizumabPct, setBevacizumabPct] = useState(50);
  const [hypoxiaMode, setHypoxiaMode] = useState<"tumour_excess" | "normal">(
    "tumour_excess"
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setOsReducedMotion(mq.matches);
    if (mq.matches) {
      setInternalIsPlaying(false);
    }
    const onChange = (e: MediaQueryListEvent) => {
      setOsReducedMotion(e.matches);
      if (e.matches) setInternalIsPlaying(false);
    };
    mq.addEventListener("change", onChange);
    setWebglAvailable(detectWebGLSupport());
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Priority 3: On mobile inline stages, only mount active canvas/WebGL when scrolled near viewport
  useEffect(() => {
    if (!compact) {
      setCompactVisible(true);
      return;
    }
    const el = stageRootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setCompactVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const isNear = Boolean(entries[0]?.isIntersecting);
        setCompactVisible(isNear);
      },
      { rootMargin: "320px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [compact]);

  const handleResetScene = () => {
    if (!controlledIsPlaying) {
      setInternalIsPlaying(!reducedMotion);
    }
    setIsoformMode("VEGF165");
    setVegfaPole("dimer");
    setMembraneReceptor("all");
    setCascadePhase(2);
    setBioActor("none");
    setForce2DFallback(false);
    setRepresentation("both");
    setSelectedMolActor("all");
    setShowStericZone(false);
    setShowSchematicIgG(false);
    setBevacizumabPct(50);
    setHypoxiaMode("tumour_excess");
    setManualYawOffsetRad(0);
    setCameraResetNonce((n) => n + 1);
    setReplayNonce((n) => n + 1);
  };

  const chapterId = activeChapter.chapter_id;
  const isCh4Molecular3D = chapterId === "chapter-04";
  const use2DMolFallback = !webglAvailable || reducedMotion || force2DFallback;
  const scaleLabel =
    readingDepth === "deep"
      ? STAGE_SCALE_LABELS_DEEP[chapterId]
      : STAGE_SCALE_LABELS_PLAIN[chapterId];

  const stepIndex = Math.max(0, Math.min(5, activeChapter.order - 1));
  const currentStep = mechanismSteps[stepIndex];
  const balance = computeSignalBalance(bevacizumabPct, hypoxiaMode);
  const activeActorMeta = PDB_ACTOR_DESCRIPTIONS[selectedMolActor];

  const plateLabel =
    activeChapter.order === 0
      ? "STAGE 00"
      : activeChapter.chapter_id === "epilogue"
      ? "EPILOGUE"
      : `STAGE 0${activeChapter.order}`;

  return (
    <div
      ref={stageRootRef}
      onKeyDown={(e) => {
        if (activeChapter.chapter_id === "chapter-03") {
          if (e.key === "1") setCascadePhase(1);
          if (e.key === "2") setCascadePhase(2);
          if (e.key === "3") setCascadePhase(3);
        }
      }}
      className={`relative rounded-xl border border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] ${
        compact ? "p-2 sm:p-4" : "p-3.5 sm:p-4"
      }`}
    >
      {/* Top Instrument Header & Playback Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--bg-hairline-dark)] pb-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="font-mono-specimen text-[11px] uppercase tracking-[0.12em] text-[var(--bio-mab-cdr)]">
            {plateLabel}
          </span>
          <span aria-hidden="true" className="text-[var(--text-mist)]/40">
            ·
          </span>
          <span className="truncate text-xs font-medium text-[var(--text-ivory)]">
            {activeChapter.chapter_title}
          </span>
        </div>

        <div
          role="group"
          aria-label="Scene playback controls"
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-pressed={!isPlaying}
            className="font-mono-specimen min-h-[28px] rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)] px-2.5 py-0.5 text-[10px] uppercase tracking-[0.08em] text-[var(--text-ivory)] transition hover:border-[var(--bio-mab-cdr)]"
          >
            {isPlaying && !reducedMotion ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            onClick={() => setReplayNonce((n) => n + 1)}
            className="font-mono-specimen min-h-[28px] rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)] px-2.5 py-0.5 text-[10px] uppercase tracking-[0.08em] text-[var(--text-mist)] transition hover:border-[var(--bio-mab-cdr)] hover:text-[var(--text-ivory)]"
          >
            Replay
          </button>
          <button
            type="button"
            onClick={handleResetScene}
            className="font-mono-specimen min-h-[28px] rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)] px-2.5 py-0.5 text-[10px] uppercase tracking-[0.08em] text-[var(--text-mist)] transition hover:border-[var(--bio-mab-cdr)] hover:text-[var(--text-ivory)]"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Subtle Non-Blocking Scale Transition Indicator (Ch. 01 -> Ch. 02 -> Ch. 03 -> Ch. 04 -> Ch. 05) */}
      {scaleLabel && (
        <div
          key={`scale-${chapterId}`}
          className="mt-2 flex items-center justify-between gap-2 rounded bg-[var(--bg-obsidian)]/65 px-2.5 py-1 text-[10px] transition-opacity duration-300"
        >
          <span className="font-mono-specimen uppercase tracking-[0.07em] text-[var(--bio-endothelial)]">
            {scaleLabel}
          </span>
        </div>
      )}

      {/* Chapter 04 Experimental Structural Controls (PDB 1BJ1 Dedicated View) */}
      {chapterId === "chapter-04" && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-specimen rounded border border-[var(--bio-mab-cdr)]/40 bg-[rgba(76,201,240,0.08)] px-2.5 py-1 text-[10px] uppercase tracking-[0.08em] text-[var(--bio-mab-cdr)]">
            PDB 1BJ1 Crystal Structure
          </span>

          <div className="flex flex-wrap items-center gap-1.5">
              {webglAvailable && !reducedMotion ? (
                <button
                  type="button"
                  onClick={() => setForce2DFallback((v) => !v)}
                  aria-pressed={force2DFallback}
                  className="font-mono-specimen min-h-[28px] rounded border border-[var(--bg-hairline-dark)] px-2 py-0.5 text-[10px] uppercase tracking-[0.06em] text-[var(--text-ivory)] hover:border-[var(--bio-mab-cdr)]"
                >
                  {use2DMolFallback ? "Switch to 3D" : "Switch to 2D"}
                </button>
              ) : (
                <span className="font-mono-specimen rounded border border-[var(--bg-hairline-dark)] px-2 py-0.5 text-[10px] uppercase tracking-[0.06em] text-[var(--bio-mab-cdr)]">
                  2D Structural Projection
                </span>
              )}
              {!use2DMolFallback && (
                <>
                  <button
                    type="button"
                    aria-label="Rotate 3D structure left 30 degrees"
                    onClick={() => setManualYawOffsetRad((r) => r - Math.PI / 6)}
                    className="font-mono-specimen min-h-[28px] rounded border border-[var(--bg-hairline-dark)] px-2 py-0.5 text-[10px] text-[var(--text-mist)] hover:border-[var(--bio-mab-cdr)] hover:text-[var(--text-ivory)]"
                  >
                    ⟲ 30°
                  </button>
                  <button
                    type="button"
                    aria-label="Rotate 3D structure right 30 degrees"
                    onClick={() => setManualYawOffsetRad((r) => r + Math.PI / 6)}
                    className="font-mono-specimen min-h-[28px] rounded border border-[var(--bg-hairline-dark)] px-2 py-0.5 text-[10px] text-[var(--text-mist)] hover:border-[var(--bio-mab-cdr)] hover:text-[var(--text-ivory)]"
                  >
                    ⟳ 30°
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setManualYawOffsetRad(0);
                      setCameraResetNonce((n) => n + 1);
                    }}
                    className="font-mono-specimen min-h-[28px] rounded border border-[var(--bg-hairline-dark)] px-2 py-0.5 text-[10px] uppercase tracking-[0.06em] text-[var(--bio-mab-cdr)] hover:border-[var(--bio-mab-cdr)]"
                  >
                    Reset Camera
                  </button>
                </>
              )}
            </div>
        </div>
      )}

      {/* Primary Living Stage or Experimental PDB 1BJ1 Viewer */}
      <div className="mt-2.5">
        {compact && !compactVisible ? (
          <div
            aria-hidden="true"
            className="flex h-[225px] w-full flex-col items-center justify-center rounded-lg border border-[var(--bg-hairline-dark)] bg-[#090D13] p-4 text-center sm:h-[340px]"
          >
            <p className="font-mono-specimen text-[10px] uppercase tracking-[0.12em] text-[var(--bio-mab-cdr)]">
              {plateLabel} · Optical Stage Standby
            </p>
            <p className="mt-1 text-xs text-[var(--text-mist)]">
              Activates automatically when scrolled into view
            </p>
          </div>
        ) : isCh4Molecular3D ? (
          <ErrorBoundary>
            {use2DMolFallback ? (
              <Molecular1BJ1Fallback
                dataset={pdbDataset}
                selectedActor={selectedMolActor}
                representation={representation}
                showStericZone={showStericZone}
                showSchematicIgG={showSchematicIgG}
                onSelectActor={setSelectedMolActor}
                fallbackReason={
                  reducedMotion
                    ? "Reduced-motion preference active — rendering static 2D projection from PDB 1BJ1 coordinates."
                    : !webglAvailable
                    ? "WebGL unavailable — rendering 2D structural projection from PDB 1BJ1 coordinates."
                    : "Visitor selected 2D coordinate projection."
                }
              />
            ) : (
              <LazyMolecular1BJ1Viewer
                dataset={pdbDataset}
                selectedActor={selectedMolActor}
                representation={representation}
                showStericZone={showStericZone}
                showSchematicIgG={showSchematicIgG}
                isPlaying={isPlaying}
                reducedMotion={reducedMotion}
                cameraResetNonce={cameraResetNonce}
                manualYawOffsetRad={manualYawOffsetRad}
                onKeyboardRotate={(delta) => setManualYawOffsetRad((r) => r + delta)}
                onSelectActor={setSelectedMolActor}
              />
            )}
          </ErrorBoundary>
        ) : chapterId === "chapter-01" ? (
          <VegfaMolecularPortrait
            isoformMode={isoformMode}
            isPlaying={isPlaying}
            replayNonce={replayNonce}
            reducedMotion={reducedMotion}
            readingDepth={readingDepth}
            selectedPole={vegfaPole}
            onSelectPole={setVegfaPole}
          />
        ) : chapterId === "chapter-02" ? (
          <EndothelialMembraneScene
            isPlaying={isPlaying}
            replayNonce={replayNonce}
            reducedMotion={reducedMotion}
            selectedReceptor={membraneReceptor}
            onSelectReceptor={setMembraneReceptor}
          />
        ) : chapterId === "chapter-03" ? (
          <IntracellularCascadeScene
            isPlaying={isPlaying}
            replayNonce={replayNonce}
            reducedMotion={reducedMotion}
            cascadePhase={cascadePhase}
            readingDepth={readingDepth}
          />
        ) : (
          <LivingBiologicalCanvas
            chapterId={chapterId}
            scrollProgress={scrollProgress}
            isPlaying={isPlaying}
            replayNonce={replayNonce}
            isoformMode={isoformMode}
            cascadePhase={cascadePhase}
            bevacizumabPct={bevacizumabPct}
            hypoxiaMode={hypoxiaMode}
            selectedActor={bioActor}
            onSelectActor={setBioActor}
            reducedMotion={reducedMotion}
          />
        )}
      </div>

      {/* Interactive Chapter-Specific Controls */}
      {isCh4Molecular3D ? (
        <div className="mt-2.5 space-y-2 border-t border-[var(--bg-hairline-dark)] pt-2.5">
          {/* Representation & Schematic Context */}
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div role="group" aria-label="Molecular representation" className="flex flex-wrap gap-1">
              {(
                [
                  ["ribbon", "Ribbon"],
                  ["surface", "Surface"],
                  ["both", "Ribbon + Surface"],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={representation === mode}
                  onClick={() => setRepresentation(mode)}
                  className={`min-h-[28px] rounded border px-2 text-[11px] transition ${
                    representation === mode
                      ? "border-[var(--bio-mab-cdr)] bg-[rgba(76,201,240,0.14)] text-[var(--text-ivory)]"
                      : "border-[var(--bg-hairline-dark)] text-[var(--text-mist)] hover:text-[var(--text-ivory)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div role="group" aria-label="Schematic structural context" className="flex flex-wrap gap-1">
              <button
                type="button"
                aria-pressed={showStericZone}
                onClick={() => setShowStericZone((v) => !v)}
                className={`min-h-[28px] rounded border px-2 text-[11px] transition ${
                  showStericZone
                    ? "border-[var(--bio-endothelial)] bg-[rgba(46,196,182,0.14)] text-[var(--bio-endothelial)]"
                    : "border-[var(--bg-hairline-dark)] text-[var(--text-mist)] hover:text-[var(--text-ivory)]"
                }`}
              >
                VEGFR-2 Overlap (Schematic)
              </button>
              <button
                type="button"
                aria-pressed={showSchematicIgG}
                onClick={() => setShowSchematicIgG((v) => !v)}
                className={`min-h-[28px] rounded border px-2 text-[11px] transition ${
                  showSchematicIgG
                    ? "border-[var(--bio-mab-frame)] bg-white/10 text-[var(--text-ivory)]"
                    : "border-[var(--bg-hairline-dark)] text-[var(--text-mist)] hover:text-[var(--text-ivory)]"
                }`}
              >
                Full IgG1 Fc (Schematic)
              </button>
            </div>
          </div>

          {/* Selectable Molecular Actors */}
          <div role="group" aria-label="Select PDB 1BJ1 actor" className="flex flex-wrap gap-1">
            {(
              [
                ["all", "All Chains"],
                ["vegfa", "VEGF-A (V/W)"],
                ["fab_1", "Fab-12 #1 (L/H)"],
                ["fab_2", "Fab-12 #2 (J/K)"],
                ["interface", "Interface (<4.5 Å)"],
              ] as const
            ).map(([actorId, label]) => (
              <button
                key={actorId}
                type="button"
                aria-pressed={selectedMolActor === actorId}
                onClick={() => setSelectedMolActor(actorId)}
                className={`font-mono-specimen min-h-[28px] rounded border px-2 py-0.5 text-[10px] uppercase tracking-[0.05em] transition ${
                  selectedMolActor === actorId
                    ? "border-[var(--bio-vegfa)] bg-[rgba(229,159,60,0.14)] text-[var(--text-ivory)]"
                    : "border-[var(--bg-hairline-dark)] text-[var(--text-mist)] hover:text-[var(--text-ivory)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Live Actor Annotation & Experimental vs Full IgG1 / Sequence Scope */}
          <div
            aria-live="polite"
            className="rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)]/80 p-2 text-[11px]"
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="font-semibold text-[var(--text-ivory)]">
                {activeActorMeta.name}
              </span>
              <span className="font-mono-specimen text-[10px] text-[var(--bio-mab-cdr)]">
                {activeActorMeta.epistemicTag}
              </span>
            </div>
            <p className="font-mono-specimen mt-0.5 text-[10px] text-[var(--bio-vegfa)]">
              {activeActorMeta.chains}
            </p>
            <p className="mt-1 leading-snug text-[var(--text-mist)]">
              {activeActorMeta.summary}
            </p>
            {selectedMolActor === "interface" && (
              <p className="font-mono-specimen mt-1 text-[10px] text-[var(--text-mist)]">
                In plain terms: two Fab-12 arms cap both opposite ends of VEGF-A like key-covers hiding the receptor-docking surface. Sample contacts:{" "}
                {pdbDataset.interfaceSummary.vegfaSampleResidues.slice(0, 5).join(", ")} ↔{" "}
                {pdbDataset.interfaceSummary.fabSampleResidues.slice(0, 4).join(", ")}
              </p>
            )}
            <p className="mt-1.5 border-t border-[var(--bg-hairline-dark)] pt-1.5 text-[10.5px] leading-snug text-[var(--text-mist)]/90">
              <strong className="font-medium text-[var(--text-ivory)]">
                Fab-12 vs. Full IgG1 & Sequence Composition:
              </strong>{" "}
              {pdbDataset.missingContextNote} Bevacizumab’s ~93% human / ~7% murine figure describes amino-acid sequence composition across the full IgG1 (Presta et al., 1997)—not a 93%/7% spatial split inside PDB 1BJ1.
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3 border-t border-[var(--bg-hairline-dark)] pt-3">
          {/* Chapter 01 Isoform Control */}
          {chapterId === "chapter-01" && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-specimen text-[10px] uppercase tracking-[0.08em] text-[var(--text-mist)]">
                VEGF-A Isoform Diffusion:
              </span>
              <div role="group" aria-label="VEGF-A isoform" className="flex gap-1.5">
                {(["VEGF165", "VEGF121"] as const).map((iso) => (
                  <button
                    key={iso}
                    type="button"
                    aria-pressed={isoformMode === iso}
                    onClick={() => setIsoformMode(iso)}
                    className={`font-mono-specimen min-h-[30px] rounded border px-2.5 text-[10px] transition ${
                      isoformMode === iso
                        ? "border-[var(--bio-vegfa)] bg-[rgba(229,159,60,0.14)] text-[var(--text-ivory)]"
                        : "border-[var(--bg-hairline-dark)] text-[var(--text-mist)]"
                    }`}
                  >
                    {iso === "VEGF165"
                      ? "VEGF165 (Matrix-Anchored)"
                      : "VEGF121 (Freely Diffusible)"}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Chapter 03 3-Step Cascade Sub-Phase */}
          {chapterId === "chapter-03" && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-specimen text-[10px] uppercase tracking-[0.08em] text-[var(--text-mist)]">
                Activation Phase:
              </span>
              <div role="group" aria-label="Receptor activation phases" className="flex flex-wrap gap-1.5">
                {(
                  [
                    [1, "1. Bridge"],
                    [2, readingDepth === "deep" ? "2. Phosphorylate" : "2. Switch ON (Tag)"],
                    [3, "3. Sprout & Leak"],
                  ] as const
                ).map(([phase, label]) => (
                  <button
                    key={phase}
                    type="button"
                    aria-pressed={cascadePhase === phase}
                    onClick={() => setCascadePhase(phase)}
                    className={`min-h-[30px] rounded border px-2.5 text-[11px] transition ${
                      cascadePhase === phase
                        ? "border-[var(--bio-signal-on)] bg-[rgba(244,162,97,0.16)] text-[var(--text-ivory)]"
                        : "border-[var(--bg-hairline-dark)] text-[var(--text-mist)]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Chapter 05 Interactive Educational Signal Balance Lab */}
          {chapterId === "chapter-05" && (
            <div className="space-y-3 rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)]/80 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor={`bev-slider-${compact ? "mobile" : "desktop"}`}
                  className="text-xs font-medium text-[var(--text-ivory)]"
                >
                  Illustrative Antibody Model Input:{" "}
                  <span className="font-mono-specimen text-[var(--bio-mab-cdr)]">
                    {bevacizumabPct} / 100
                  </span>
                </label>

                <div role="group" aria-label="Tissue hypoxia baseline" className="flex gap-1">
                  {(
                    [
                      ["tumour_excess", "Tumour Excess"],
                      ["normal", "Normal Tissue"],
                    ] as const
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={hypoxiaMode === mode}
                      onClick={() => setHypoxiaMode(mode)}
                      className={`font-mono-specimen min-h-[28px] rounded border px-2 text-[10px] transition ${
                        hypoxiaMode === mode
                          ? "border-[var(--bio-vegfa)] bg-[rgba(229,159,60,0.14)] text-[var(--text-ivory)]"
                          : "border-[var(--bg-hairline-dark)] text-[var(--text-mist)]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <input
                id={`bev-slider-${compact ? "mobile" : "desktop"}`}
                type="range"
                min={0}
                max={100}
                step={5}
                value={bevacizumabPct}
                onChange={(e) => setBevacizumabPct(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-[#4CC9F0]"
              />

              <div className="flex flex-wrap gap-1.5">
                {[
                  [0, "No Antibody (0)"],
                  [50, "Moderate Input (50)"],
                  [90, "High Intercept Input (90)"],
                ].map(([pct, label]) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setBevacizumabPct(pct as number)}
                    className="font-mono-specimen min-h-[28px] rounded border border-[var(--bg-hairline-dark)] px-2 py-0.5 text-[10px] text-[var(--text-mist)] hover:border-[var(--bio-mab-cdr)] hover:text-[var(--text-ivory)]"
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Educational Conceptual Indices */}
              <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] sm:grid-cols-4">
                {[
                  ["Free VEGF-A Index", balance.freeVegfaPct, "#E59F3C"],
                  ["VEGFR-2 Index", balance.vegfr2Pct, "#F4A261"],
                  ["Sprouting Drive", balance.sproutingPct, "#D95D39"],
                  ["Vessel Leakiness", balance.permeabilityPct, "#2EC4B6"],
                ].map(([name, val, color]) => (
                  <div key={String(name)} className="rounded bg-[var(--bg-slate-glass)] p-2">
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate text-[10px] text-[var(--text-mist)]">{name}</span>
                      <span className="font-mono-specimen text-[10px] text-[var(--text-ivory)]">
                        {val}/100
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full transition-all"
                        style={{ width: `${val}%`, backgroundColor: String(color) }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <p aria-live="polite" className="text-[11px] text-[var(--text-mist)]">
                <strong className="text-[var(--bio-mab-cdr)]">{balance.stateLabel}:</strong>{" "}
                Educational illustration only (not clinical dosing or guaranteed tumour starvation). This simplified model does not measure clinical efficacy, receptor occupancy, or tumour response.
              </p>
            </div>
          )}

          {/* Contextual Actor Note + Epistemic Footer */}
          <div className="space-y-1.5 text-xs">
            {chapterId !== "chapter-01" &&
              chapterId !== "chapter-02" &&
              chapterId !== "chapter-03" && (
                <p className="text-[var(--text-ivory)]">{BIO_ACTOR_NOTES[bioActor]}</p>
              )}
            {currentStep && (
              <p className="text-[11px] text-[var(--text-mist)]">
                <strong className="font-medium text-[var(--bio-vegfa)]">
                  Boundary:
                </strong>{" "}
                {currentStep.guardrail_disclaimer}
              </p>
            )}
            <p className="font-mono-specimen text-[10px] uppercase tracking-[0.08em] text-[var(--text-mist)]/75">
              {chapterId === "chapter-01"
                ? readingDepth === "deep"
                  ? "PDB 1BJ1 V/W Experimental Core + Schematic Isoform Context"
                  : "VEGF-A structure from PDB 1BJ1 complex + illustrative form comparison"
                : `Conceptual biological illustration · ${activeChapter.visual_direction.scale_disclosure}`}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
