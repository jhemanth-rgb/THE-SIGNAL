"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ReadingDepth } from "@/components/TopNavBar";
import { loadPdb1BJ1, Pdb1BJ1Dataset } from "@/lib/pdb1bj1";

export type VegfaPoleSelection = "dimer" | "pole_a" | "pole_b";

export interface VegfaMolecularPortraitProps {
  isoformMode: "VEGF165" | "VEGF121";
  isPlaying: boolean;
  replayNonce: number;
  reducedMotion: boolean;
  readingDepth?: ReadingDepth;
  selectedPole?: VegfaPoleSelection;
  onSelectPole?: (pole: VegfaPoleSelection) => void;
}

const STATIC_PDB_DATA: Pdb1BJ1Dataset = loadPdb1BJ1();

interface AlignedResidue {
  chainId: "V" | "W";
  resseq: number;
  resname: string;
  isInterface: boolean;
  ux: number; // along Pole A (-x) <-> Pole B (+x) axis
  vy: number;
  nz: number;
  poleSide: "pole_a" | "pole_b" | "core";
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function normalize(v: [number, number, number]): [number, number, number] {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function cross(
  a: [number, number, number],
  b: [number, number, number]
): [number, number, number] {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function dot(a: [number, number, number], b: [number, number, number]): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

const POLE_DESCRIPTIONS: Record<
  VegfaPoleSelection,
  {
    plainTitle: string;
    plainBadge: string;
    plainDetail: string;
    deepTitle: string;
    deepBadge: string;
    deepDetail: string;
  }
> = {
  dimer: {
    plainTitle: "VEGF-A Matched-Pair Signal (from PDB 1BJ1 Complex)",
    plainBadge: "Two-Sided Messenger · Antibody Not Shown Yet",
    plainDetail:
      "What this model shows: the two identical halves of the VEGF-A signal protein taken from the PDB 1BJ1 experimental X-ray complex (this is only the VEGF-A signal, not the full Bevacizumab antibody). Its two halves join head-to-tail so two matching docking ends—Pole A and Pole B—point outward.",
    deepTitle: "VEGF-A Antiparallel Homodimer (PDB 1BJ1 · Chains V & W)",
    deepBadge: "2.40 Å Experimental Core (Residues 14–107)",
    deepDetail:
      "Two identical monomer subunits (Chain V and Chain W) lock side-by-side head-to-tail, creating two symmetric receptor-docking ends—Pole A and Pole B—pointing outward in opposite directions.",
  },
  pole_a: {
    plainTitle: "Pole A · Left Receptor-Docking End",
    plainBadge: "Symmetric Lock Surface",
    plainDetail:
      "The exposed loops on Pole A act like a shaped key tip that docks onto blood-vessel receivers—and the exact surface covered by Bevacizumab in Chapter 04.",
    deepTitle: "Pole A · Symmetric Receptor-Binding Surface",
    deepBadge: "38 VEGF-A Interface Contacts Across Both Poles (< 4.5 Å in 1BJ1)",
    deepDetail:
      "Exposed loops at Pole A (centered near loop regions such as Gln79–Ile91) form the physical lock surface that engages extracellular VEGFR-1/VEGFR-2 domains—and the exact surface capped by Fab-12.",
  },
  pole_b: {
    plainTitle: "Pole B · Opposite Receptor-Docking End",
    plainBadge: "Allows Bridging Two Vessel Receivers",
    plainDetail:
      "Because Pole B mirrors Pole A on the far side of the signal, one VEGF-A protein can pull two separate blood-vessel receivers together at once.",
    deepTitle: "Pole B · Opposite Receptor-Binding Surface",
    deepBadge: "Enables 1:2 Receptor Bridging",
    deepDetail:
      "Because Pole B mirrors Pole A on the opposite end of the homodimer, a single VEGF-A molecule can pull two separate endothelial VEGFR-2 receivers together across the membrane.",
  },
};

/**
 * Chapter 01 Specimen — Dedicated Molecular Portrait of VEGF-A Homodimer.
 * Uses strictly the verified PDB 1BJ1 Chain V and Chain W Cα coordinates (residues 14–107)
 * oriented along the experimental Pole A <-> Pole B axis, with clearly labeled schematic
 * isoform matrix/diffusion overlays for VEGF165 vs. VEGF121.
 */
export function VegfaMolecularPortrait({
  isoformMode,
  isPlaying,
  replayNonce,
  reducedMotion,
  readingDepth = "plain",
  selectedPole: controlledPole,
  onSelectPole,
}: VegfaMolecularPortraitProps) {
  const [internalPole, setInternalPole] = useState<VegfaPoleSelection>("dimer");
  const selectedPole = controlledPole ?? internalPole;
  const setPole = (next: VegfaPoleSelection) => {
    if (onSelectPole) onSelectPole(next);
    else setInternalPole(next);
  };

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inViewRef = useRef<boolean>(true);
  const tabHiddenRef = useRef<boolean>(false);
  const elapsedRef = useRef<number>(2.2);
  const [frameTick, setFrameTick] = useState(0);

  // Align real PDB 1BJ1 Chains V & W to place Pole 1 on left (-X) and Pole 2 on right (+X)
  const alignedGeometry = useMemo(() => {
    const vegfChains = STATIC_PDB_DATA.chains.filter((c) => c.actorId === "vegfa");
    const allRes = vegfChains.flatMap((c) => c.residues);
    const centroid: [number, number, number] = [
      allRes.reduce((s, r) => s + r.x, 0) / (allRes.length || 1),
      allRes.reduce((s, r) => s + r.y, 0) / (allRes.length || 1),
      allRes.reduce((s, r) => s + r.z, 0) / (allRes.length || 1),
    ];

    const p1 = STATIC_PDB_DATA.interfaceSummary.pole1Center;
    const p2 = STATIC_PDB_DATA.interfaceSummary.pole2Center;
    const axisU = normalize([p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]]);
    const upSeed: [number, number, number] =
      Math.abs(axisU[1]) < 0.85 ? [0, 1, 0] : [1, 0, 0];
    const axisN = normalize(cross(axisU, upSeed));
    const axisV = cross(axisN, axisU);

    const alignPt = (x: number, y: number, z: number): [number, number, number] => {
      const rel: [number, number, number] = [
        x - centroid[0],
        y - centroid[1],
        z - centroid[2],
      ];
      return [dot(rel, axisU), dot(rel, axisV), dot(rel, axisN)];
    };

    const alignedP1 = alignPt(p1[0], p1[1], p1[2]);
    const alignedP2 = alignPt(p2[0], p2[1], p2[2]);

    const chains: Record<"V" | "W", AlignedResidue[]> = { V: [], W: [] };
    vegfChains.forEach((chain) => {
      const cid = chain.chainId as "V" | "W";
      chains[cid] = chain.residues.map((res) => {
        const [ux, vy, nz] = alignPt(res.x, res.y, res.z);
        const poleSide: AlignedResidue["poleSide"] = !res.isInterface
          ? "core"
          : ux < 0
          ? "pole_a"
          : "pole_b";
        return {
          chainId: cid,
          resseq: res.resseq,
          resname: res.resname,
          isInterface: res.isInterface,
          ux,
          vy,
          nz,
          poleSide,
        };
      });
    });

    return {
      chains,
      poleA: alignedP1,
      poleB: alignedP2,
    };
  }, []);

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

      const t = reducedMotion ? 0.6 : elapsedRef.current;
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(320, rect.width || 640);
      const height = Math.max(220, rect.height || 380);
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
      ctx.scale(width / 640, height / 390);

      // 1. Clean Crystallographic Specimen Stage Void (no tissue grid or capillary clutter)
      const bg = ctx.createRadialGradient(320, 185, 24, 320, 195, 340);
      bg.addColorStop(0, "#131823");
      bg.addColorStop(1, "#070A0F");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 640, 390);

      // Subtle crystallographic axis rings around specimen center
      ctx.strokeStyle = "rgba(226, 232, 240, 0.06)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(320, 185, 215, 118, 0, 0, Math.PI * 2);
      ctx.stroke();

      // 2. Clearly Labeled Schematic Isoform Context (VEGF165 Matrix Tail vs VEGF121 Diffusion)
      if (isoformMode === "VEGF165") {
        // Schematic extracellular proteoglycan fibers anchoring C-terminal heparin-binding tails
        ctx.save();
        ctx.strokeStyle = "rgba(229, 159, 60, 0.22)";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        for (let row = 0; row < 4; row++) {
          const y = 266 + row * 22;
          ctx.beginPath();
          ctx.moveTo(96, y);
          ctx.bezierCurveTo(235, y - 10, 405, y + 10, 544, y);
          ctx.stroke();
        }
        // Dashed schematic C-terminal extensions from PDB core
        ctx.strokeStyle = "rgba(244, 162, 97, 0.52)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(295, 206);
        ctx.quadraticCurveTo(270, 265, 224, 294);
        ctx.moveTo(345, 206);
        ctx.quadraticCurveTo(370, 265, 416, 294);
        ctx.stroke();
        ctx.restore();

        ctx.font = "9.5px monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#E59F3C";
        ctx.fillText(
          readingDepth === "deep"
            ? "SCHEMATIC VEGF165 HEPARIN-BINDING TAIL ON ECM (ABSENT IN 1BJ1 CRYSTAL)"
            : "ILLUSTRATIVE STICKY TAIL ANCHORS VEGF165 NEAR CELLS (NOT IN 1BJ1 MODEL)",
          320,
          342
        );
      } else {
        // Schematic freely diffusing soluble wave contours
        ctx.save();
        ctx.setLineDash([3, 5]);
        for (let ring = 0; ring < 3; ring++) {
          const phase = reducedMotion ? ring * 0.33 : ((t * 0.22 + ring * 0.33) % 1);
          const rx = 128 + phase * 155;
          const ry = 74 + phase * 95;
          ctx.strokeStyle = `rgba(229, 159, 60, ${(1 - phase) * 0.42})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(320, 185, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();

        ctx.font = "9.5px monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#A7B4C4";
        ctx.fillText(
          readingDepth === "deep"
            ? "SCHEMATIC VEGF121 FREELY DIFFUSIBLE CONTOUR (SHARES IDENTICAL 1BJ1 CORE)"
            : "ILLUSTRATIVE FREE-SPREADING VEGF121 (USES THE SAME DOCKING CORE)",
          320,
          342
        );
      }

      // 3. Controlled 3D Axial Projection of Real PDB 1BJ1 Chains V & W
      // Gentle crystallographic rotation about horizontal Pole-A<->Pole-B axis + slight yaw
      const rollX = reducedMotion ? 0.38 : Math.sin(t * 0.55) * 0.65 + t * 0.22;
      const yawY = reducedMotion ? 0.14 : Math.sin(t * 0.35) * 0.18;
      const cosX = Math.cos(rollX);
      const sinX = Math.sin(rollX);
      const cosY = Math.cos(yawY);
      const sinY = Math.sin(yawY);
      const scalePx = 5.45;
      const cx = 320;
      const cy = 182;

      const project3D = (ux: number, vy: number, nz: number) => {
        // Rotate around X axis (Pole-to-Pole axis), then gentle Y yaw
        const vy1 = vy * cosX - nz * sinX;
        const nz1 = vy * sinX + nz * cosX;
        const ux2 = ux * cosY - nz1 * sinY;
        const nz2 = ux * sinY + nz1 * cosY;
        return {
          px: cx + ux2 * scalePx,
          py: cy - vy1 * scalePx,
          depth: nz2,
        };
      };

      // Collect depth-sorted sphere atoms + ribbon segments
      type DrawAtom = {
        px: number;
        py: number;
        depth: number;
        chainId: "V" | "W";
        isInterface: boolean;
        poleSide: AlignedResidue["poleSide"];
      };
      const atoms: DrawAtom[] = [];
      const ribbons: Record<"V" | "W", Array<{ px: number; py: number }>> = {
        V: [],
        W: [],
      };

      (["V", "W"] as const).forEach((cid) => {
        alignedGeometry.chains[cid].forEach((res) => {
          const p = project3D(res.ux, res.vy, res.nz);
          ribbons[cid].push({ px: p.px, py: p.py });
          atoms.push({
            px: p.px,
            py: p.py,
            depth: p.depth,
            chainId: cid,
            isInterface: res.isInterface,
            poleSide: res.poleSide,
          });
        });
      });

      // Draw soft depth-layered residue spheres (back to front)
      atoms.sort((a, b) => a.depth - b.depth);
      for (const atom of atoms) {
        const isChainV = atom.chainId === "V";
        const poleMatch =
          selectedPole === "dimer" ||
          (selectedPole === "pole_a" && atom.poleSide === "pole_a") ||
          (selectedPole === "pole_b" && atom.poleSide === "pole_b");

        const depthFactor = clamp01((atom.depth + 20) / 40);
        const radius = atom.isInterface ? 4.4 + depthFactor * 2.1 : 3.2 + depthFactor * 1.4;
        const alpha = poleMatch
          ? atom.isInterface
            ? 0.88
            : 0.34 + depthFactor * 0.25
          : 0.14;

        ctx.fillStyle = atom.isInterface
          ? poleMatch
            ? "#4CC9F0"
            : "rgba(76, 201, 240, 0.22)"
          : isChainV
          ? `rgba(229, 159, 60, ${alpha})`
          : `rgba(244, 162, 97, ${alpha})`;

        ctx.beginPath();
        ctx.arc(atom.px, atom.py, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crisp Cα backbone ribbons for Monomer V and Monomer W
      (["V", "W"] as const).forEach((cid) => {
        const pts = ribbons[cid];
        if (pts.length === 0) return;
        ctx.strokeStyle = cid === "V" ? "#E59F3C" : "#F4A261";
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        pts.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.px, pt.py);
          else ctx.lineTo(pt.px, pt.py);
        });
        ctx.stroke();
      });

      // 4. Precision Pole A & Pole B Crystallographic Reticles
      const pA = project3D(...alignedGeometry.poleA);
      const pB = project3D(...alignedGeometry.poleB);

      const drawPoleReticle = (
        px: number,
        py: number,
        title: string,
        align: "left" | "right",
        active: boolean
      ) => {
        ctx.save();
        ctx.strokeStyle = active ? "#4CC9F0" : "rgba(76, 201, 240, 0.52)";
        ctx.lineWidth = active ? 2 : 1.2;
        ctx.beginPath();
        ctx.arc(px, py, active ? 26 : 21, 0, Math.PI * 2);
        ctx.stroke();

        // Leader callout line
        const labelX = align === "left" ? Math.max(18, px - 44) : Math.min(622, px + 44);
        const labelY = Math.max(48, py - 56);
        ctx.beginPath();
        ctx.moveTo(px, py - 24);
        ctx.lineTo(labelX, labelY);
        ctx.stroke();

        ctx.fillStyle = active ? "#F4F1EA" : "#4CC9F0";
        ctx.font = "10px monospace";
        ctx.textAlign = align;
        ctx.fillText(title, labelX, labelY - 6);
        ctx.restore();
      };

      drawPoleReticle(
        pA.px,
        pA.py,
        "POLE A · DOCKING SURFACE",
        "left",
        selectedPole === "pole_a"
      );
      drawPoleReticle(
        pB.px,
        pB.py,
        "POLE B · SYMMETRIC POLE",
        "right",
        selectedPole === "pole_b"
      );

      // Legend Bar Top
      ctx.font = "9.5px monospace";
      ctx.textAlign = "left";
      ctx.fillStyle = "#E59F3C";
      ctx.fillText(
        readingDepth === "deep" ? "● CHAIN V (RES 14–107)" : "● HALF A (PROTEIN SUBUNIT)",
        18,
        22
      );
      ctx.fillStyle = "#F4A261";
      ctx.fillText(
        readingDepth === "deep" ? "● CHAIN W (ANTIPARALLEL)" : "● HALF B (MATCHING TWIN)",
        186,
        22
      );
      ctx.fillStyle = "#4CC9F0";
      ctx.textAlign = "right";
      ctx.fillText(
        readingDepth === "deep"
          ? "● <4.5 Å RECEPTOR / FAB INTERFACE"
          : "● RECEIVER-DOCKING LOCK",
        622,
        22
      );

      // HUD Bottom Bar
      ctx.fillStyle = "rgba(8,11,16,0.82)";
      ctx.fillRect(0, 364, 640, 26);
      ctx.fillStyle = "#A7B4C4";
      ctx.textAlign = "left";
      ctx.fillText(
        readingDepth === "deep"
          ? "PDB 1BJ1 EXPERIMENTAL CORE (CHAINS V, W · 188 Cα)"
          : "VEGF-A STRUCTURE FROM PDB 1BJ1 COMPLEX (ANTIBODY NOT SHOWN)",
        16,
        381
      );
      ctx.textAlign = "right";
      ctx.fillStyle = "#E59F3C";
      ctx.fillText(
        isoformMode === "VEGF165" ? "FORM: VEGF165 (LOCAL)" : "FORM: VEGF121 (MOBILE)",
        624,
        381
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
  }, [
    alignedGeometry,
    isoformMode,
    isPlaying,
    readingDepth,
    replayNonce,
    reducedMotion,
    selectedPole,
  ]);

  const poleMeta = POLE_DESCRIPTIONS[selectedPole];
  const isActivelyAnimating = isPlaying && !reducedMotion;

  return (
    <div className="space-y-2.5">
      <div
        data-animating={isActivelyAnimating ? "true" : "false"}
        data-frame-ticks={frameTick}
        className="relative overflow-hidden rounded-lg border border-[var(--bg-hairline-dark)] bg-[#070A0F]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(229,159,60,0.14),transparent_52%),linear-gradient(to_bottom,#0E131D,#070A0F)]"
        />
        <canvas
          ref={canvasRef}
          aria-label="Molecular specimen portrait of experimental PDB 1BJ1 VEGF-A homodimer chains V and W highlighting symmetric receptor-binding Pole A and Pole B"
          onClick={() =>
            setPole(
              selectedPole === "dimer"
                ? "pole_a"
                : selectedPole === "pole_a"
                ? "pole_b"
                : "dimer"
            )
          }
          className="relative block h-[225px] w-full cursor-pointer sm:h-[325px] lg:h-[360px]"
        />
      </div>

      {/* Pole Inspection Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-specimen text-[10px] uppercase tracking-[0.08em] text-[var(--text-mist)]">
          Inspect Symmetry:
        </span>
        <div role="group" aria-label="VEGF-A dimer pole selection" className="flex flex-wrap gap-1.5">
          {(
            [
              ["dimer", "Full Dimer (V & W)"],
              ["pole_a", "Pole A"],
              ["pole_b", "Pole B"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={selectedPole === id}
              onClick={() => setPole(id)}
              className={`font-mono-specimen min-h-[28px] rounded border px-2 text-[10px] transition ${
                selectedPole === id
                  ? "border-[var(--bio-mab-cdr)] bg-[rgba(76,201,240,0.14)] text-[var(--text-ivory)]"
                  : "border-[var(--bg-hairline-dark)] text-[var(--text-mist)] hover:text-[var(--text-ivory)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Experimental vs Schematic Note Card */}
      <div
        aria-live="polite"
        className="rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-obsidian)]/80 p-2.5 text-[11px]"
      >
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="font-semibold text-[var(--text-ivory)]">
            {readingDepth === "deep" ? poleMeta.deepTitle : poleMeta.plainTitle}
          </span>
          <span className="font-mono-specimen text-[10px] text-[var(--bio-mab-cdr)]">
            {readingDepth === "deep" ? poleMeta.deepBadge : poleMeta.plainBadge}
          </span>
        </div>
        <p className="mt-1 leading-snug text-[var(--text-mist)]">
          {readingDepth === "deep" ? poleMeta.deepDetail : poleMeta.plainDetail}
        </p>
        <p className="mt-1.5 border-t border-[var(--bg-hairline-dark)] pt-1.5 text-[10.5px] leading-snug text-[var(--text-mist)]/90">
          <strong className="font-medium text-[var(--text-ivory)]">
            Shared Core, Different Reach:
          </strong>{" "}
          {readingDepth === "deep"
            ? "VEGF165 and VEGF121 are splice variants of the same gene carrying this identical receptor-binding dimer core; VEGF165 adds a schematic heparin-binding tail that slows spread near cells, whereas VEGF121 lacks that anchor and diffuses freely."
            : "VEGF165 and VEGF121 are two versions of the same signal sharing this exact core shape: VEGF165 carries an illustrative sticky tail that stays close to nearby cells, whereas VEGF121 lacks that anchor and spreads farther."}
        </p>
      </div>
    </div>
  );
}
