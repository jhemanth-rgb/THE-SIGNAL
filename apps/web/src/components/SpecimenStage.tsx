"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import {
  BiologicalActorSelection,
  LivingBiologicalCanvas,
} from "@/components/LivingBiologicalCanvas";
import { Molecular1BJ1Fallback } from "@/components/Molecular1BJ1Fallback";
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

interface SpecimenStageProps {
  activeChapter: ChapterRecord;
  mechanismSteps: MechanismStepRecord[];
  scrollProgress?: number;
  forceReducedMotion?: boolean;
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
  compact = false,
}: SpecimenStageProps) {
  const pdbDataset = STATIC_PDB_1BJ1;

  const [isPlaying, setIsPlaying] = useState(true);
  const [replayNonce, setReplayNonce] = useState(0);
  const [osReducedMotion, setOsReducedMotion] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(true);

  const reducedMotion = osReducedMotion || forceReducedMotion;

  // Living environment controls
  const [isoformMode, setIsoformMode] = useState<"VEGF165" | "VEGF121">("VEGF165");
  const [cascadePhase, setCascadePhase] = useState<1 | 2 | 3>(2);
  const [bioActor, setBioActor] = useState<BiologicalActorSelection>("none");

  // Chapter 04 3D PDB 1BJ1 controls
  const [ch4Mode, setCh4Mode] = useState<"3d" | "live">("3d");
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
      setIsPlaying(false);
    }
    const onChange = (e: MediaQueryListEvent) => {
      setOsReducedMotion(e.matches);
      if (e.matches) setIsPlaying(false);
    };
    mq.addEventListener("change", onChange);
    setWebglAvailable(detectWebGLSupport());
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const handleResetScene = () => {
    setIsPlaying(!reducedMotion);
    setIsoformMode("VEGF165");
    setCascadePhase(2);
    setBioActor("none");
    setCh4Mode("3d");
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
  const isCh4Molecular3D = chapterId === "chapter-04" && ch4Mode === "3d";
  const use2DMolFallback = !webglAvailable || reducedMotion || force2DFallback;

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
      className={`relative rounded-xl border border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] ${
        compact ? "p-4" : "p-5 sm:p-6"
      }`}
    >
      {/* Top Instrument Header & Playback Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--bg-hairline-dark)] pb-3">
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
            onClick={() => setIsPlaying((p) => !p)}
            aria-pressed={!isPlaying}
            className="font-mono-specimen min-h-[30px] rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)] px-2.5 py-1 text-[10px] uppercase tracking-[0.08em] text-[var(--text-ivory)] transition hover:border-[var(--bio-mab-cdr)]"
          >
            {isPlaying && !reducedMotion ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            onClick={() => setReplayNonce((n) => n + 1)}
            className="font-mono-specimen min-h-[30px] rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)] px-2.5 py-1 text-[10px] uppercase tracking-[0.08em] text-[var(--text-mist)] transition hover:border-[var(--bio-mab-cdr)] hover:text-[var(--text-ivory)]"
          >
            Replay
          </button>
          <button
            type="button"
            onClick={handleResetScene}
            className="font-mono-specimen min-h-[30px] rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)] px-2.5 py-1 text-[10px] uppercase tracking-[0.08em] text-[var(--text-mist)] transition hover:border-[var(--bio-mab-cdr)] hover:text-[var(--text-ivory)]"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Chapter 04 Mode Selector (3D PDB 1BJ1 vs Live Fluid Intercept) */}
      {chapterId === "chapter-04" && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Chapter 4 visualization mode"
            className="inline-flex rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)] p-0.5"
          >
            <button
              type="button"
              aria-pressed={ch4Mode === "3d"}
              onClick={() => setCh4Mode("3d")}
              className={`min-h-[32px] rounded-sm px-2.5 text-xs font-medium transition ${
                ch4Mode === "3d"
                  ? "bg-[var(--bio-mab-cdr)] text-[var(--bg-obsidian)]"
                  : "text-[var(--text-mist)] hover:text-[var(--text-ivory)]"
              }`}
            >
              PDB 1BJ1 Crystal Structure
            </button>
            <button
              type="button"
              aria-pressed={ch4Mode === "live"}
              onClick={() => setCh4Mode("live")}
              className={`min-h-[32px] rounded-sm px-2.5 text-xs font-medium transition ${
                ch4Mode === "live"
                  ? "bg-[var(--text-ivory)] text-[var(--bg-obsidian)]"
                  : "text-[var(--text-mist)] hover:text-[var(--text-ivory)]"
              }`}
            >
              Live Vessel Intercept
            </button>
          </div>

          {ch4Mode === "3d" && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setForce2DFallback((v) => !v)}
                aria-pressed={force2DFallback}
                className="font-mono-specimen min-h-[30px] rounded border border-[var(--bg-hairline-dark)] px-2 py-1 text-[10px] uppercase tracking-[0.06em] text-[var(--text-mist)] hover:border-[var(--bio-mab-cdr)]"
              >
                {use2DMolFallback ? "2D Projection" : "Switch to 2D"}
              </button>
              {!use2DMolFallback && (
                <>
                  <button
                    type="button"
                    aria-label="Rotate 3D structure left 30 degrees"
                    onClick={() => setManualYawOffsetRad((r) => r - Math.PI / 6)}
                    className="font-mono-specimen min-h-[30px] rounded border border-[var(--bg-hairline-dark)] px-2 py-1 text-[10px] text-[var(--text-mist)] hover:border-[var(--bio-mab-cdr)] hover:text-[var(--text-ivory)]"
                  >
                    ⟲ 30°
                  </button>
                  <button
                    type="button"
                    aria-label="Rotate 3D structure right 30 degrees"
                    onClick={() => setManualYawOffsetRad((r) => r + Math.PI / 6)}
                    className="font-mono-specimen min-h-[30px] rounded border border-[var(--bg-hairline-dark)] px-2 py-1 text-[10px] text-[var(--text-mist)] hover:border-[var(--bio-mab-cdr)] hover:text-[var(--text-ivory)]"
                  >
                    ⟳ 30°
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setManualYawOffsetRad(0);
                      setCameraResetNonce((n) => n + 1);
                    }}
                    className="font-mono-specimen min-h-[30px] rounded border border-[var(--bg-hairline-dark)] px-2 py-1 text-[10px] uppercase tracking-[0.06em] text-[var(--bio-mab-cdr)] hover:border-[var(--bio-mab-cdr)]"
                  >
                    Reset Camera
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Primary Living Stage or Experimental PDB 1BJ1 Viewer */}
      <div className="mt-3">
        {isCh4Molecular3D ? (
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
        <div className="mt-4 space-y-3 border-t border-[var(--bg-hairline-dark)] pt-3">
          {/* Representation & Actor Selection */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div role="group" aria-label="Molecular representation" className="flex flex-wrap gap-1">
              {(
                [
                  ["ribbon", "Ribbon"],
                  ["surface", "Molecular Surface"],
                  ["both", "Ribbon + Surface"],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={representation === mode}
                  onClick={() => setRepresentation(mode)}
                  className={`min-h-[30px] rounded border px-2.5 text-[11px] transition ${
                    representation === mode
                      ? "border-[var(--bio-mab-cdr)] bg-[rgba(76,201,240,0.14)] text-[var(--text-ivory)]"
                      : "border-[var(--bg-hairline-dark)] text-[var(--text-mist)] hover:text-[var(--text-ivory)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div role="group" aria-label="Schematic structural context" className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={showStericZone}
                onClick={() => setShowStericZone((v) => !v)}
                className={`min-h-[30px] rounded border px-2.5 text-[11px] transition ${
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
                className={`min-h-[30px] rounded border px-2.5 text-[11px] transition ${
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
          <div role="group" aria-label="Select PDB 1BJ1 actor" className="flex flex-wrap gap-1.5">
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
                className={`font-mono-specimen min-h-[30px] rounded border px-2 py-1 text-[10px] uppercase tracking-[0.06em] transition ${
                  selectedMolActor === actorId
                    ? "border-[var(--bio-vegfa)] bg-[rgba(229,159,60,0.14)] text-[var(--text-ivory)]"
                    : "border-[var(--bg-hairline-dark)] text-[var(--text-mist)] hover:text-[var(--text-ivory)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Live Actor Annotation & Missing Context Guardrail */}
          <div
            aria-live="polite"
            className="rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)]/80 p-3 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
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
            <p className="mt-1.5 leading-relaxed text-[var(--text-mist)]">
              {activeActorMeta.summary}
            </p>
            {selectedMolActor === "interface" && (
              <p className="font-mono-specimen mt-1.5 text-[10px] text-[var(--text-mist)]">
                Sample contacts: {pdbDataset.interfaceSummary.vegfaSampleResidues.slice(0, 5).join(", ")} ↔{" "}
                {pdbDataset.interfaceSummary.fabSampleResidues.slice(0, 4).join(", ")}
              </p>
            )}
            <p className="mt-2 border-t border-[var(--bg-hairline-dark)] pt-2 text-[11px] text-[var(--text-mist)]/90">
              <strong className="font-medium text-[var(--text-ivory)]">
                Structural Scope:
              </strong>{" "}
              {pdbDataset.missingContextNote}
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

          {/* Chapter 02 Receptor Actor Selector */}
          {chapterId === "chapter-02" && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-specimen text-[10px] uppercase tracking-[0.08em] text-[var(--text-mist)]">
                Inspect Receptor:
              </span>
              <div role="group" aria-label="Select endothelial receptor" className="flex gap-1.5">
                {(
                  [
                    ["vegfr2", "VEGFR-2 (Primary Engine)"],
                    ["vegfr1", "VEGFR-1 (Decoy Modulator)"],
                  ] as const
                ).map(([actor, label]) => (
                  <button
                    key={actor}
                    type="button"
                    aria-pressed={bioActor === actor}
                    onClick={() => setBioActor(actor)}
                    className={`min-h-[30px] rounded border px-2.5 text-[11px] transition ${
                      bioActor === actor
                        ? "border-[var(--bio-endothelial)] bg-[rgba(46,196,182,0.14)] text-[var(--text-ivory)]"
                        : "border-[var(--bg-hairline-dark)] text-[var(--text-mist)]"
                    }`}
                  >
                    {label}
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
                    [2, "2. Phosphorylate"],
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
                  Bevacizumab Intercept Saturation:{" "}
                  <span className="font-mono-specimen text-[var(--bio-mab-cdr)]">
                    {bevacizumabPct}%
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
                  [0, "Untreated (0%)"],
                  [50, "Normalization Window (50%)"],
                  [90, "High Intercept (90%)"],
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

              {/* Educational Telemetry Meters */}
              <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] sm:grid-cols-4">
                {[
                  ["Free VEGF-A", balance.freeVegfaPct, "#E59F3C"],
                  ["VEGFR-2 Signal", balance.vegfr2Pct, "#F4A261"],
                  ["Sprouting Drive", balance.sproutingPct, "#D95D39"],
                  ["Vessel Leakiness", balance.permeabilityPct, "#2EC4B6"],
                ].map(([name, val, color]) => (
                  <div key={String(name)} className="rounded bg-[var(--bg-slate-glass)] p-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-[var(--text-mist)]">{name}</span>
                      <span className="font-mono-specimen text-[10px] text-[var(--text-ivory)]">
                        {val}%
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
                Educational illustration only (not clinical dosing or guaranteed tumour starvation).
              </p>
            </div>
          )}

          {/* Contextual Actor Note + Epistemic Footer */}
          <div className="space-y-1.5 text-xs">
            <p className="text-[var(--text-ivory)]">{BIO_ACTOR_NOTES[bioActor]}</p>
            {currentStep && (
              <p className="text-[11px] text-[var(--text-mist)]">
                <strong className="font-medium text-[var(--bio-vegfa)]">
                  Boundary:
                </strong>{" "}
                {currentStep.guardrail_disclaimer}
              </p>
            )}
            <p className="font-mono-specimen text-[10px] uppercase tracking-[0.08em] text-[var(--text-mist)]/75">
              Conceptual biological illustration · {activeChapter.visual_direction.scale_disclosure}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
