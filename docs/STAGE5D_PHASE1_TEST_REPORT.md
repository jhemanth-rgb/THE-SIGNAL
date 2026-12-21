# THE SIGNAL — Stage 5D Phase 1 Test & Verification Report

**Execution Date:** 2026-12-21  
**Build Verified:** `Next.js 15.5.31` production server (`http://127.0.0.1:3100/`) + `apps/api/` `pytest` (`Python 3.14.2`)

---

## 1. Automated Suite, Typecheck, Lint & Build Results

| Check | Exact Command | Result |
|---|---|---|
| Backend tests | `apps/api/.venv/bin/pytest -v` | **25 PASSED, 0 FAILED** (`0.33s`) |
| Snapshot integrity | `python -m app.services.snapshot --verify` | **PASSED** (`exit 0`) |
| Frontend Vitest | `apps/web`: `npm test -- --run` | **4 files / 24 TESTS PASSED, 0 FAILED** (`2.20s`, incl. 2 new Phase 1 component tests) |
| TypeScript | `apps/web`: `npx tsc --noEmit` | **0 errors** |
| ESLint | `apps/web`: `npm run lint` | **No ESLint warnings or errors** |
| Production build | `apps/web`: `npm run build` | **PASSED** (`/` `49.3 kB`, First Load JS `152 kB`, `5m` ISR static) |

---

## 2. Live Browser Inspection Across Viewports (`http://127.0.0.1:3100/`)

Executed in headless Chromium against the production Next.js server:

- **Console Errors:** `0`
- **Failed HTTP Requests:** `0` (`49` captured requests)
- **Horizontal Overflow (`scrollWidth <= width`):** `0` across `1440×900`, `1280×800`, `390×844`, and `360×800`.

### Verified Visual & Interactive Evidence
1. **Desktop `1440×900` — Prologue (`y=0`, fresh load, zero interaction):**
   - `PrologueTissueEnvironment` renders automatically (`data-animating="true"`), advancing capillary perfusion and core hypoxia transitions without clicking Play.
   - Displays layered tissue cross-section, oxygenated feeding host capillary (`OXYGENATED PERIVASCULAR MARGIN`), gradient contours, and `HYPOXIC CORE · HIF-1α STABILIZED → VEGFA GENE INDUCTION`.
   - Verified `Auto-Evolve Gradient`, `< ~1 mm (Oxygenated)` (`NORMOXIC BASELINE`), `> ~1–2 mm (Hypoxic Core)`, `Pause` (`data-animating="false"`), `Play` (`data-animating="true"`), and `Replay`.
2. **Desktop `1440×900` — Chapter 01 (`#chapter-01`):**
   - Renders `VegfaMolecularPortrait` (`PDB 1BJ1 EXPERIMENTAL CORE (CHAINS V, W · 188 Cα)`, `CHAIN V (RES 14–107)`, `CHAIN W (ANTIPARALLEL)`, symmetric `POLE A · DOCKING SURFACE` and `POLE B · SYMMETRIC POLE` reticles, `data-animating="true"`).
   - Verified `Pole A`, `Pole B`, `Full Dimer (V & W)`, and `VEGF165 (Matrix-Anchored)` ↔ `VEGF121 (Freely Diffusible)` state updates.
3. **Desktop `1440×900` — Protected Chapter 04 & `Motion: Reduced`:**
   - `#chapter-04` renders existing `PDB 1BJ1 · 2.40 Å X-RAY` 3D viewer and `Ribbon` / `Surface` / `Ribbon + Surface` + actor buttons intact.
   - Footer `"Motion: Reduced"` toggles both Prologue and Chapter 01 to static reduced-motion frames (`data-animating="false"`), restoring cleanly on `"Motion: Auto"`.
4. **Desktop `1280×800` & Mobile `390×844` / `360×800`:**
   - `1280×800`: Clean fit and `0` horizontal overflow on Prologue and Chapter 01.
   - `390×844` fresh `y=0`: Prologue tissue canvas visible above the fold (`y=636.68px`, `346×225px`, `data-animating="true"`); Chapter 01 `VegfaMolecularPortrait` renders cleanly (`328×225px`, `0` overflow).
   - `360×800` fresh `y=0`: Prologue tissue canvas visible above the fold (`y=670.94px`, `316×225px`, `data-animating="true"`, `0` overflow); host-verified mobile screenshot saved at `browser_evidence/373797de-11cd-451b-a787-5baed1b8f51b/final_step_22.png`.
