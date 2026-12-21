# THE SIGNAL — Stage 3 Verification & Creative Upgrade Report

**Execution Date:** 2026-12-21  
**Workspace:** `apps/web/` (Next.js 15.3.4, React 19.1.0, Three.js 0.175.0, `@react-three/fiber` 9.1.2, `@react-three/drei` 10.1.0, Vitest 3.1.2)

---

## 1. Automated Verification Summary

| Check | Command | Result | Details |
|---|---|---|---|
| **Vitest Suite** | `npm test` | **15 PASSED / 0 FAILED** (`4 files`) | `pdb1bj1.test.ts` (2 tests: 6 chains `V,W,L,H,J,K`, `1,050` CA residues, `38` VEGF-A & `46` Fab `<4.5 Å` contacts, missing-context disclosures) + `SpecimenStage.test.tsx` (3 tests: automatic 2D PDB `1BJ1` fallback, schematic overlay labels, Ch. 05 Signal Balance presets/reset, bounded formula) + Stage 2 `content.test.ts` (5) + `EditorialShell.test.tsx` (5). |
| **TypeScript Strict** | `npm run typecheck` | **PASSED** | `0` errors (`strict: true`, `noUncheckedIndexedAccess: true`). |
| **ESLint** | `npm run lint` | **PASSED** | `No ESLint warnings or errors`. |
| **Production Build** | `npm run build` | **PASSED** | Route `/` `34.4 kB`, First Load JS **`136 kB`** (Three.js/R3F cleanly dynamically split via `next/dynamic`, `ssr: false`). |

---

## 2. Live Browser & WebGL Inspection (`http://localhost:3000`)

Executed via the Antigravity browser inspector against `next start` with Railway offline:

- **Console Health:** **0 console errors** across Prologue, Chapters 01–06, Epilogue, 3D WebGL mount/toggle, and mobile resize.
- **Living Biological Canvas:** Verified smooth animation + `Play` / `Pause` / `Replay` / `Reset` controls across Prologue (`681.3 × 410 px`), Chapter 03 (`1. Bridge`, `2. Phosphorylate`, `3. Sprout & Leak`), and Chapter 05 (`0%`, `50%`, `90%` Signal Balance telemetry + educational disclaimer).
- **Experimental 3D PDB `1BJ1` Viewer (Chapter 04):**
  - Verified WebGL canvas rendered cleanly (`633.1 × 418 px` initial split-stage) showing the VEGF-A homodimer capped by both Fab-12 fragments.
  - Verified `Ribbon`, `Molecular Surface`, `Ribbon + Surface`, `Interface (<4.5 Å)`, `VEGFR-2 Overlap (Schematic)`, `Full IgG1 Fc (Schematic)`, `Reset Camera`, and `Switch to 2D` projection fallback.
  - Verified visible disclosure distinguishing experimentally determined `1BJ1` coordinates from schematic VEGFR-2 overlap and IgG1 Fc overlays.
- **Epilogue & Responsive Mobile (`390x844`):**
  - Verified `Discovery Chronology (1971–2020)` citation buttons open `CitationDrawer` (`REF-FOLKMAN-1971`, `PMID: 4938153`).
  - Verified `0` horizontal overflow on `390x844` mobile and clean inline stacking of Chapter 04/05 stages.

---

## 3. Known Limitations & Next Stage Scope

- **Next.js Advisory:** `next@15.3.4` (`CVE-2025-66478` npm warning) should be bumped to the latest patched `15.5.x` before Stage 5 public Vercel deployment.
- **Stage 4 Focus:** Comprehensive WCAG 2.1 AA contrast/keyboard audit, Playwright/automated cross-viewport QA, and final copy/provenance polish ahead of Stage 5 Railway + Vercel deployment.
