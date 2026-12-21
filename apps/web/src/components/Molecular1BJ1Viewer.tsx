"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  MolecularActorId,
  MolecularRepresentation,
  Pdb1BJ1Dataset,
  PdbChainData,
} from "@/lib/pdb1bj1";

const ANGSTROM_TO_WORLD = 0.032;

interface Molecular1BJ1SceneProps {
  dataset: Pdb1BJ1Dataset;
  selectedActor: MolecularActorId;
  representation: MolecularRepresentation;
  showStericZone: boolean;
  showSchematicIgG: boolean;
  isPlaying: boolean;
  reducedMotion: boolean;
  userOrbitOverride: boolean;
  cameraResetNonce: number;
  manualYawOffsetRad: number;
  onUserOrbitStart: () => void;
  onSelectActor: (actor: MolecularActorId) => void;
  onAutoPhaseLabel: (label: string) => void;
}

function ChainRibbon({
  chain,
  effectiveActor,
  onSelectActor,
}: {
  chain: PdbChainData;
  effectiveActor: MolecularActorId;
  onSelectActor: (actor: MolecularActorId) => void;
}) {
  const geometry = useMemo(() => {
    const pts = chain.residues.map(
      (r) =>
        new THREE.Vector3(
          r.x * ANGSTROM_TO_WORLD,
          r.y * ANGSTROM_TO_WORLD,
          r.z * ANGSTROM_TO_WORLD
        )
    );
    const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.5);
    const radius = chain.actorId === "vegfa" ? 0.056 : 0.038;
    return new THREE.TubeGeometry(curve, Math.min(320, pts.length * 2), radius, 8, false);
  }, [chain]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const isVegf = chain.actorId === "vegfa";
  const isHighlighted =
    effectiveActor === "all" || effectiveActor === chain.actorId;
  const opacity =
    effectiveActor === "interface"
      ? 0.25
      : isHighlighted
      ? 0.95
      : 0.16;

  return (
    <mesh
      geometry={geometry}
      onClick={(e) => {
        e.stopPropagation();
        onSelectActor(chain.actorId);
      }}
    >
      <meshStandardMaterial
        color={isVegf ? "#E59F3C" : "#CBD5E1"}
        roughness={0.36}
        metalness={0.14}
        transparent
        opacity={opacity}
      />
    </mesh>
  );
}

function ChainMolecularSurface({
  chain,
  effectiveActor,
  onSelectActor,
}: {
  chain: PdbChainData;
  effectiveActor: MolecularActorId;
  onSelectActor: (actor: MolecularActorId) => void;
}) {
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const sphereGeo = useMemo(() => new THREE.SphereGeometry(1, 12, 10), []);

  useEffect(() => () => sphereGeo.dispose(), [sphereGeo]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    chain.residues.forEach((res, idx) => {
      dummy.position.set(
        res.x * ANGSTROM_TO_WORLD,
        res.y * ANGSTROM_TO_WORLD,
        res.z * ANGSTROM_TO_WORLD
      );
      const r = res.isInterface ? 0.115 : 0.092;
      dummy.scale.setScalar(r);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [chain]);

  const isVegf = chain.actorId === "vegfa";
  const isHighlighted =
    effectiveActor === "all" || effectiveActor === chain.actorId;
  const opacity =
    effectiveActor === "interface"
      ? 0.16
      : isHighlighted
      ? 0.42
      : 0.08;

  return (
    <instancedMesh
      ref={meshRef}
      args={[sphereGeo, undefined, chain.residues.length]}
      onClick={(e) => {
        e.stopPropagation();
        onSelectActor(chain.actorId);
      }}
    >
      <meshPhysicalMaterial
        color={isVegf ? "#E59F3C" : "#94A3B8"}
        roughness={0.28}
        metalness={0.05}
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </instancedMesh>
  );
}

function InterfaceHighlights({
  dataset,
  effectiveActor,
  pulseBoost,
  onSelectActor,
}: {
  dataset: Pdb1BJ1Dataset;
  effectiveActor: MolecularActorId;
  pulseBoost: number;
  onSelectActor: (actor: MolecularActorId) => void;
}) {
  const vegfPts = useMemo(
    () =>
      dataset.chains
        .filter((c) => c.actorId === "vegfa")
        .flatMap((c) => c.residues.filter((r) => r.isInterface)),
    [dataset]
  );
  const fabPts = useMemo(
    () =>
      dataset.chains
        .filter((c) => c.actorId !== "vegfa")
        .flatMap((c) => c.residues.filter((r) => r.isInterface)),
    [dataset]
  );

  const vegfRef = useRef<THREE.InstancedMesh | null>(null);
  const fabRef = useRef<THREE.InstancedMesh | null>(null);
  const geo = useMemo(() => new THREE.SphereGeometry(1, 10, 8), []);
  useEffect(() => () => geo.dispose(), [geo]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const scale = effectiveActor === "interface" ? 0.095 : 0.068 + pulseBoost * 0.016;
    if (vegfRef.current) {
      vegfPts.forEach((res, i) => {
        dummy.position.set(
          res.x * ANGSTROM_TO_WORLD,
          res.y * ANGSTROM_TO_WORLD,
          res.z * ANGSTROM_TO_WORLD
        );
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        vegfRef.current!.setMatrixAt(i, dummy.matrix);
      });
      vegfRef.current.instanceMatrix.needsUpdate = true;
    }
    if (fabRef.current) {
      fabPts.forEach((res, i) => {
        dummy.position.set(
          res.x * ANGSTROM_TO_WORLD,
          res.y * ANGSTROM_TO_WORLD,
          res.z * ANGSTROM_TO_WORLD
        );
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        fabRef.current!.setMatrixAt(i, dummy.matrix);
      });
      fabRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [vegfPts, fabPts, effectiveActor, pulseBoost]);

  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        onSelectActor("interface");
      }}
    >
      <instancedMesh ref={vegfRef} args={[geo, undefined, vegfPts.length]}>
        <meshStandardMaterial
          color="#F4A261"
          emissive="#D95D39"
          emissiveIntensity={effectiveActor === "interface" ? 0.8 : 0.35 + pulseBoost * 0.4}
        />
      </instancedMesh>
      <instancedMesh ref={fabRef} args={[geo, undefined, fabPts.length]}>
        <meshStandardMaterial
          color="#4CC9F0"
          emissive="#4CC9F0"
          emissiveIntensity={effectiveActor === "interface" ? 0.85 : 0.4 + pulseBoost * 0.45}
        />
      </instancedMesh>
    </group>
  );
}

function Molecular1BJ1Scene({
  dataset,
  selectedActor,
  representation,
  showStericZone,
  showSchematicIgG,
  isPlaying,
  reducedMotion,
  userOrbitOverride,
  cameraResetNonce,
  manualYawOffsetRad,
  onUserOrbitStart,
  onSelectActor,
  onAutoPhaseLabel,
}: Molecular1BJ1SceneProps) {
  const groupRef = useRef<THREE.Group | null>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const clockRef = useRef<number>(0);
  const lastPhaseRef = useRef<string>("");
  const lastYawRef = useRef<number>(0);
  const [pulseBoost, setPulseBoost] = useState(0);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
    if (groupRef.current) {
      groupRef.current.rotation.set(0.08, 0.35, 0);
    }
    lastYawRef.current = 0;
  }, [cameraResetNonce]);

  useEffect(() => {
    if (groupRef.current && manualYawOffsetRad !== lastYawRef.current) {
      const deltaYaw = manualYawOffsetRad - lastYawRef.current;
      groupRef.current.rotation.y += deltaYaw;
      lastYawRef.current = manualYawOffsetRad;
    }
  }, [manualYawOffsetRad]);

  useFrame((_, delta) => {
    if (!isPlaying || reducedMotion) return;
    const step = Math.min(delta, 0.05);
    clockRef.current += step;
    const t = clockRef.current;

    if (groupRef.current && !userOrbitOverride) {
      groupRef.current.rotation.y += step * 0.24;
      groupRef.current.rotation.x = 0.08 + Math.sin(t * 0.35) * 0.06;
    }

    // Autonomous explanatory sequence when visitor is observing full complex
    if (selectedActor === "all") {
      const cycle = t % 12;
      const phaseText =
        cycle < 4
          ? "Sequence 1/3 · VEGF-A Homodimer (Chains V, W)"
          : cycle < 8
          ? "Sequence 2/3 · Two Fab-12 Arms Capping Opposite Poles"
          : "Sequence 3/3 · < 4.5 Å Steric Receptor-Blocking Interface";
      if (phaseText !== lastPhaseRef.current) {
        lastPhaseRef.current = phaseText;
        onAutoPhaseLabel(phaseText);
      }
      setPulseBoost(cycle >= 8 ? (Math.sin(t * 3.5) + 1) * 0.5 : 0);
    } else if (lastPhaseRef.current !== "") {
      lastPhaseRef.current = "";
      onAutoPhaseLabel("");
      setPulseBoost(0);
    }
  });

  const pole1 = dataset.interfaceSummary.pole1Center.map(
    (v) => v * ANGSTROM_TO_WORLD
  ) as [number, number, number];
  const pole2 = dataset.interfaceSummary.pole2Center.map(
    (v) => v * ANGSTROM_TO_WORLD
  ) as [number, number, number];

  return (
    <>
      <ambientLight intensity={0.74} />
      <directionalLight position={[6, 8, 6]} intensity={1.35} color="#F4F1EA" />
      <directionalLight position={[-6, -4, -5]} intensity={0.6} color="#4CC9F0" />

      <group ref={groupRef} rotation={[0.08, 0.35, 0]}>
        {dataset.chains.map((chain) => (
          <group key={chain.chainId}>
            {(representation === "ribbon" || representation === "both") && (
              <ChainRibbon
                chain={chain}
                effectiveActor={selectedActor}
                onSelectActor={onSelectActor}
              />
            )}
            {(representation === "surface" || representation === "both") && (
              <ChainMolecularSurface
                chain={chain}
                effectiveActor={selectedActor}
                onSelectActor={onSelectActor}
              />
            )}
          </group>
        ))}

        <InterfaceHighlights
          dataset={dataset}
          effectiveActor={selectedActor}
          pulseBoost={pulseBoost}
          onSelectActor={onSelectActor}
        />

        {/* Schematic VEGFR-2 Steric Overlap Zone */}
        {showStericZone && (
          <group>
            <mesh position={pole1}>
              <icosahedronGeometry args={[0.48, 1]} />
              <meshBasicMaterial color="#2EC4B6" wireframe transparent opacity={0.48} />
            </mesh>
            <mesh position={pole2}>
              <icosahedronGeometry args={[0.48, 1]} />
              <meshBasicMaterial color="#2EC4B6" wireframe transparent opacity={0.48} />
            </mesh>
            <Html position={[pole1[0], pole1[1] + 0.62, pole1[2]]} center>
              <div className="font-mono-specimen pointer-events-none whitespace-nowrap rounded border border-[#2EC4B6]/50 bg-[#080B10]/90 px-2 py-0.5 text-[9px] text-[#2EC4B6]">
                SCHEMATIC VEGFR-2 OVERLAP (POLE 1)
              </div>
            </Html>
          </group>
        )}

        {/* Schematic Full-Length IgG1 Context */}
        {showSchematicIgG && (
          <group>
            <mesh position={[0, 1.55, -0.65]}>
              <cylinderGeometry args={[0.2, 0.26, 0.95, 12, 1, true]} />
              <meshBasicMaterial color="#CBD5E1" wireframe transparent opacity={0.35} />
            </mesh>
            <Html position={[0, 2.25, -0.65]} center>
              <div className="font-mono-specimen pointer-events-none whitespace-nowrap rounded border border-[var(--bg-hairline-dark-strong)] bg-[#080B10]/90 px-2 py-0.5 text-[9px] text-[#CBD5E1]">
                SCHEMATIC IgG1 Fc STEM (NOT IN PDB 1BJ1)
              </div>
            </Html>
          </group>
        )}

        {selectedActor === "interface" && (
          <Html position={[pole1[0], pole1[1] - 0.56, pole1[2]]} center>
            <div className="font-mono-specimen pointer-events-none whitespace-nowrap rounded border border-[#4CC9F0]/60 bg-[#080B10]/95 px-2.5 py-1 text-[10px] text-[#F4F1EA]">
              4.5 Å INTERFACE · VEGF 80s LOOP ↔ FAB CDRs
            </div>
          </Html>
        )}
      </group>

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.08}
        minDistance={4.4}
        maxDistance={18}
        onStart={onUserOrbitStart}
      />
    </>
  );
}

export interface Molecular1BJ1ViewerProps {
  dataset: Pdb1BJ1Dataset;
  selectedActor: MolecularActorId;
  representation: MolecularRepresentation;
  showStericZone: boolean;
  showSchematicIgG: boolean;
  isPlaying: boolean;
  reducedMotion: boolean;
  cameraResetNonce: number;
  manualYawOffsetRad?: number;
  onKeyboardRotate?: (deltaRad: number) => void;
  onSelectActor: (actor: MolecularActorId) => void;
}

export default function Molecular1BJ1Viewer(props: Molecular1BJ1ViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [dpr, setDpr] = useState<number>(1.5);
  const [inView, setInView] = useState<boolean>(true);
  const [tabHidden, setTabHidden] = useState<boolean>(false);
  const [userOrbitOverride, setUserOrbitOverride] = useState<boolean>(false);
  const [canvasReady, setCanvasReady] = useState<boolean>(false);
  const [autoPhaseLabel, setAutoPhaseLabel] = useState<string>(
    "Sequence 1/3 · VEGF-A Homodimer (Chains V, W)"
  );

  useEffect(() => {
    setDpr(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2));
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);

    const el = containerRef.current;
    const obs =
      el && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => setInView(entries[0]?.isIntersecting ?? true),
            { threshold: 0.05 }
          )
        : null;
    if (el && obs) obs.observe(el);

    return () => {
      document.removeEventListener("visibilitychange", onVis);
      obs?.disconnect();
    };
  }, []);

  // Reset manual orbit override when visitor clicks Reset Camera or toggles Play
  useEffect(() => {
    setUserOrbitOverride(false);
  }, [props.cameraResetNonce, props.isPlaying]);

  const activeLoop =
    props.isPlaying && !props.reducedMotion && inView && !tabHidden;

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      role="region"
      aria-label="Interactive 3D molecular viewer of PDB 1BJ1. Use ArrowLeft and ArrowRight keys to rotate, or use the toolbar controls."
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          props.onKeyboardRotate?.(-Math.PI / 6);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          props.onKeyboardRotate?.(Math.PI / 6);
        }
      }}
      data-animating={activeLoop ? "true" : "false"}
      className="relative h-[285px] w-full overflow-hidden rounded-lg border border-[var(--bg-hairline-dark)] bg-[#090D13] sm:h-[310px] lg:h-[280px] xl:h-[295px] 2xl:h-[330px]"
    >
      {!canvasReady && (
        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_50%_48%,rgba(76,201,240,0.12),rgba(9,13,19,0.96)_68%)] p-4 text-center"
        >
          <div className="h-24 w-40 animate-pulse rounded-full border border-[var(--bio-mab-cdr)]/35 bg-[rgba(229,159,60,0.08)]" />
          <p className="font-mono-specimen text-[11px] uppercase tracking-[0.1em] text-[var(--bio-mab-cdr)]">
            Initializing PDB 1BJ1 3D WebGL View…
          </p>
          <p className="text-xs text-[var(--text-mist)]">
            Loading 1,050 experimental Cα coordinates (2.40 Å X-ray crystal)
          </p>
        </div>
      )}

      <Canvas
        dpr={dpr}
        camera={{ position: [0, 0.7, 10.6], fov: 42 }}
        frameloop={activeLoop ? "always" : "demand"}
        onCreated={() => setCanvasReady(true)}
        onPointerMissed={() => props.onSelectActor("all")}
      >
        <Molecular1BJ1Scene
          {...props}
          manualYawOffsetRad={props.manualYawOffsetRad ?? 0}
          isPlaying={activeLoop}
          userOrbitOverride={userOrbitOverride}
          onUserOrbitStart={() => setUserOrbitOverride(true)}
          onAutoPhaseLabel={setAutoPhaseLabel}
        />
      </Canvas>

      {/* Top Autonomous Sequence Status Pill */}
      {autoPhaseLabel && props.selectedActor === "all" && (
        <div className="pointer-events-none absolute left-2.5 right-2.5 top-2.5 sm:right-auto">
          <span className="font-mono-specimen inline-block max-w-full truncate rounded border border-[var(--bg-hairline-dark)] bg-[#080B10]/85 px-2.5 py-1 text-[10px] text-[var(--bio-mab-cdr)]">
            {autoPhaseLabel}
          </span>
        </div>
      )}

      <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-specimen rounded bg-[#080B10]/85 px-2 py-0.5 text-[10px] text-[var(--text-mist)]">
          Drag: Rotate · Scroll: Zoom · Right-drag: Pan · Click chain to inspect
        </span>
        <span className="font-mono-specimen rounded bg-[#080B10]/85 px-2 py-0.5 text-[10px] text-[var(--bio-mab-cdr)]">
          PDB 1BJ1 · 2.40 Å X-RAY
        </span>
      </div>
    </div>
  );
}
