"use client";

import { useMemo } from "react";
import {
  MolecularActorId,
  MolecularRepresentation,
  Pdb1BJ1Dataset,
} from "@/lib/pdb1bj1";

interface Molecular1BJ1FallbackProps {
  dataset: Pdb1BJ1Dataset;
  selectedActor: MolecularActorId;
  representation: MolecularRepresentation;
  showStericZone: boolean;
  showSchematicIgG: boolean;
  onSelectActor: (actor: MolecularActorId) => void;
  fallbackReason?: string;
}

/**
 * 2D Orthographic Structural Projection derived directly from the verified
 * PDB 1BJ1 CA coordinates. Renders cleanly without WebGL or when reduced-motion is preferred.
 */
export function Molecular1BJ1Fallback({
  dataset,
  selectedActor,
  representation,
  showStericZone,
  showSchematicIgG,
  onSelectActor,
  fallbackReason,
}: Molecular1BJ1FallbackProps) {
  const projected = useMemo(() => {
    // Project 3D (x, y, z) using a clean orthographic rotation so both Fabs and central VEGF-A separate cleanly
    const yaw = 0.45;
    const pitch = 0.25;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    const projectPt = (x: number, y: number, z: number) => {
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      const y1 = y * cosP - z1 * sinP;
      return {
        px: 280 + x1 * 2.55,
        py: 175 - y1 * 2.55,
      };
    };

    const chains = dataset.chains.map((chain) => {
      const points = chain.residues.map((res) => {
        const pt = projectPt(res.x, res.y, res.z);
        return {
          ...pt,
          isInterface: res.isInterface,
        };
      });
      const pathD = points
        .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.px.toFixed(1)} ${p.py.toFixed(1)}`)
        .join(" ");
      return {
        chainId: chain.chainId,
        actorId: chain.actorId,
        points,
        pathD,
      };
    });

    const pole1 = projectPt(...dataset.interfaceSummary.pole1Center);
    const pole2 = projectPt(...dataset.interfaceSummary.pole2Center);
    return { chains, pole1, pole2 };
  }, [dataset]);

  return (
    <div className="relative overflow-hidden rounded-lg border border-[var(--bg-hairline-dark)] bg-[#0A0E14] p-3">
      {fallbackReason && (
        <div className="mb-2 rounded border border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] px-3 py-1.5 text-[11px] text-[var(--text-mist)]">
          <span className="font-mono-specimen text-[var(--bio-mab-cdr)]">
            2D STRUCTURAL PROJECTION:
          </span>{" "}
          {fallbackReason}
        </div>
      )}

      <svg
        viewBox="0 0 560 350"
        className="h-auto w-full"
        role="img"
        aria-label="2D projection of experimental PDB 1BJ1 coordinates showing VEGF-A homodimer bound by two Fab-12 fragments"
      >
        {/* Schematic Full IgG1 Context (explicitly dashed & labeled) */}
        {showSchematicIgG && (
          <g
            stroke="rgba(203,213,225,0.35)"
            strokeWidth="2"
            strokeDasharray="5 5"
            fill="none"
          >
            <path d={`M ${projected.pole1.px - 60} ${projected.pole1.py - 28} Q 280 28 ${projected.pole2.px + 60} ${projected.pole2.py - 28}`} />
            <line x1="280" y1="54" x2="280" y2="12" />
            <text
              x="280"
              y="22"
              textAnchor="middle"
              fill="#A7B4C4"
              stroke="none"
              fontSize="9.5"
              fontFamily="var(--font-mono)"
            >
              SCHEMATIC IgG1 HINGE / Fc (ABSENT IN PDB 1BJ1)
            </text>
          </g>
        )}

        {/* Schematic VEGFR-2 Steric Overlap Zone */}
        {showStericZone && (
          <g>
            <circle
              cx={projected.pole1.px}
              cy={projected.pole1.py}
              r="32"
              fill="rgba(46,196,182,0.1)"
              stroke="#2EC4B6"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <circle
              cx={projected.pole2.px}
              cy={projected.pole2.py}
              r="32"
              fill="rgba(46,196,182,0.1)"
              stroke="#2EC4B6"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <text
              x="280"
              y="336"
              textAnchor="middle"
              fill="#2EC4B6"
              fontSize="9.5"
              fontFamily="var(--font-mono)"
            >
              DASHED RINGS = SCHEMATIC VEGFR-2 STERIC OVERLAP ZONE (NOT IN PDB 1BJ1)
            </text>
          </g>
        )}

        {/* Render each chain from real 1BJ1 CA coordinates */}
        {projected.chains.map((chain) => {
          const isVegf = chain.actorId === "vegfa";
          const active =
            selectedActor === "all" ||
            selectedActor === chain.actorId ||
            selectedActor === "interface";
          const strokeColor = isVegf ? "#E59F3C" : "#CBD5E1";
          const opacity =
            selectedActor === "interface"
              ? 0.25
              : active
              ? 0.92
              : 0.16;

          return (
            <g
              key={chain.chainId}
              className="cursor-pointer"
              onClick={() => onSelectActor(chain.actorId)}
            >
              {(representation === "surface" || representation === "both") &&
                chain.points.map((p, idx) =>
                  idx % 2 === 0 ? (
                    <circle
                      key={idx}
                      cx={p.px}
                      cy={p.py}
                      r={isVegf ? 4.2 : 3.6}
                      fill={strokeColor}
                      fillOpacity={opacity * 0.32}
                    />
                  ) : null
                )}

              {(representation === "ribbon" || representation === "both") && (
                <path
                  d={chain.pathD}
                  fill="none"
                  stroke={strokeColor}
                  strokeOpacity={opacity}
                  strokeWidth={isVegf ? 2.6 : 1.9}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Interface residues (< 4.5 A) */}
              {chain.points.map((p, idx) =>
                p.isInterface ? (
                  <circle
                    key={`if-${idx}`}
                    cx={p.px}
                    cy={p.py}
                    r={selectedActor === "interface" ? 4.2 : 2.8}
                    fill={isVegf ? "#F4A261" : "#4CC9F0"}
                    fillOpacity={selectedActor === "all" || selectedActor === "interface" || active ? 0.95 : 0.25}
                  />
                ) : null
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
