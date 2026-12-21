# THE SIGNAL — Stage 5D Phase 3 Test & Verification Report

**Execution Date:** 2026-12-21  
**Build Verified:** `Next.js 15.5.31` production server (`http://127.0.0.1:3100/`) + `apps/api/` (`Python 3.14.2`)

---

## 1. Automated Verification Results (Post-Final-Edit)

| Check | Exact Command | Result |
|---|---|---|
| Backend `pytest` | `apps/api/.venv/bin/pytest -v` | **25 PASSED, 0 FAILED** (`0.27s`) |
| Snapshot verification | `python -m app.services.snapshot --verify` | **PASSED** (`exit 0`) |
| Frontend Vitest | `apps/web`: `npm test -- --run` | **4 files / 27 TESTS PASSED, 0 FAILED** (`2.22s`) |
| TypeScript strict | `apps/web`: `npx tsc --noEmit` | **0 errors** |
| ESLint | `apps/web`: `npm run lint` | **No ESLint warnings or errors** |
| Production build | `apps/web`: `npm run build` | **PASSED** (`/` `57.4 kB`, First Load JS `160 kB`, `5m` ISR static) |

---

## 2. Live Browser Acceptance Across 5 Viewports (`http://127.0.0.1:3100/`)

Executed against the production Next.js server with zero backend needed (Stage 1/4 snapshot fallback active):

- **Console Errors:** `0`
- **Failed HTTP Requests:** `0` (`16/16` captured requests succeeded)
- **Horizontal Overflow (`scrollWidth <= width`, `overflowPx: 0`):** Verified `0` overflow on **`1440×900`**, **`1280×800`**, **`768×1024`**, **`390×844`**, and **`360×800`**.

### Verified Section Coverage
1. **Chapters 01–04 Preservation Check (`1440×900`):**
   - Prologue (`PrologueTissueEnvironment` auto-playing), Ch. 01 (`VegfaMolecularPortrait`), Ch. 02 (`EndothelialMembraneScene`), Ch. 03 (`IntracellularCascadeScene`), and Protected Ch. 04 (`PDB 1BJ1 · 2.40 Å X-RAY` 3D WebGL viewer + Ribbon/Surface + all 5 actor controls) all verified intact.
2. **Chapter 05 Comparative Capstone (`BeforeAfterComparison`):**
   - Verified `State A · VEGF-A Available` vs. `State B · Bound by Bevacizumab` side-by-side (`551×476px` each at `1440×900`) on a shared endothelial lumen baseline with `data-animating="true"`, `"Pause Motion"` ↔ `"Resume Motion"` flips (`true ↔ false`), `"Side-by-Side"` / `"State A: Available"` / `"State B: Intercepted"` view switches, and zero fabricated clinical percentages.
3. **Chapter 06 Archival Clinical Editorial (`ClinicalRealitySection`):**
   - Verified `Perspective Shift · Biological Mechanism → Clinical Application & Regulatory Proof`, `Biological Mechanism` vs. `Clinical Reality` distinction, `Step 01..03` IV schedule (`90 → 60 → 30 min`), `BLA 125085 >=28-day` perioperative surgical hold timeline SVG, Misconception Guardrails, Regulatory filters (`9 / 7 / 1`), and FDA Boxed Warnings.
4. **Epilogue ("What Remains") & `KnowledgeCheck`:**
   - Verified `Perspective Shift · Clinical Application → Scientific Reflection & Provenance`, symmetric dimer-cap SVG motif + monumental thesis statement + 3 scientific boundary columns (visually confirmed in host-verified screenshot `browser_evidence/22396642-254b-4119-9eed-e099514bebcb/final_step_30.png`), `"In 30 Seconds · Core Synthesis"`, 3-question `KnowledgeCheck` feedback & retry reset, and Provenance Ledger filters (`3/14`, `11/14`, `14/14`).
5. **Reduced Motion Parity:**
   - Footer `"Motion: Auto"` → `"Motion: Reduced"` switched `BeforeAfterComparison` to `"Reduced Motion"` (`data-animating="false"`) and Ch. 04 to static 2D `PDB 1BJ1` projection, restoring cleanly on `"Motion: Auto"`.

---

## 3. Known Limitations

- Automated Lighthouse scores and VoiceOver/NVDA assistive technology readouts were not collected inside the headless webview runner.
- Live Vercel ↔ Railway CORS hydration will be verified after final release commit & platform deployment.
