# THE SIGNAL — Stage 5D Phase 2 Test & Verification Report

**Execution Date:** 2026-12-21  
**Build Verified:** `Next.js 15.5.31` production server (`http://127.0.0.1:3100/`) + `apps/api/` (`Python 3.14.2`)

---

## 1. Automated Verification Results (Post-Final-Edit)

| Check | Command | Exact Result |
|---|---|---|
| Backend `pytest` | `apps/api/.venv/bin/pytest -v` | **25 PASSED, 0 FAILED** (`0.32s`) |
| Snapshot verify | `python -m app.services.snapshot --verify` | **PASSED** (`exit 0`) |
| Frontend Vitest | `apps/web`: `npm test -- --run` | **4 files / 26 TESTS PASSED, 0 FAILED** (`2.15s`, incl. Ch. 02 & Ch. 03 suites) |
| TypeScript check | `apps/web`: `npx tsc --noEmit` | **0 errors** |
| ESLint | `apps/web`: `npm run lint` | **No ESLint warnings or errors** |
| Production build | `apps/web`: `npm run build` | **PASSED** (`/` `54.8 kB`, First Load JS `158 kB`, `5m` ISR static) |

---

## 2. Live Browser Acceptance Across 5 Viewports (`http://127.0.0.1:3100/`)

- **Console Errors:** `0` across all inspected viewports (`16/16` requests succeeded with `0` failed requests).
- **Horizontal Overflow (`scrollWidth <= width`):** `0` across `1440×900`, `1280×800`, `768×1024`, `390×844`, and `360×800`.

### Verified Functional & Visual Checks
1. **Chapter 02 (`EndothelialMembraneScene`, `#chapter-02`):**
   - Verified `Scale Switch → Endothelial Surface Cutaway (Apical Membrane)`, phospholipid bilayer separation (`EXTRACELLULAR FLUID`, `PHOSPHOLIPID BILAYER`, `INTRACELLULAR CYTOPLASM`), separated `VEGFR-2 (KDR)` and `VEGFR-1 (Flt-1)` (`WEAK KINASE` / `sFlt-1`), clicking `"Both Receptors"` / `"VEGFR-2 (KDR)"` / `"VEGFR-1 (Flt-1)"`, `ArrowRight` keyboard cycling, `Pause`/`Play`/`Replay` (`data-animating` `true ↔ false`), and `"Motion: Reduced"` pause behavior.
2. **Chapter 03 (`IntracellularCascadeScene`, `#chapter-03`):**
   - Verified `Scale Switch → Intracellular Cytoplasm (Downstream Circuitry)`, widened `VEGFR-2 KINASE DIMER` box cleanly enclosing separated `P-Tyr1175`, `P-Tyr1054/59`, and `P-Tyr951` nodes (`final_step_10.png`, zero border/text overlap), three parallel branches (`PLCγ–ERK`, `PI3K–Akt`, `Src / eNOS`), `"1. Bridge"` / `"2. Phosphorylate"` / `"3. Sprout & Leak"`, `"Deep Science"` progressive `Tyr951`/`TSAd`/`Src`/`VE-cadherin` detail reveal, and `"Motion: Reduced"` pause parity.
3. **Phase 1 & Protected Chapter 04 Recheck (`1440×900`):**
   - Confirmed Prologue `PrologueTissueEnvironment` (`data-animating="true"`), Chapter 01 `VegfaMolecularPortrait` (`PDB 1BJ1` V/W), and Chapter 04 `PDB 1BJ1 · 2.40 Å X-RAY` 3D viewer (`Ribbon` / `Surface` / `Ribbon + Surface` + all 5 actor controls) operate intact.
4. **Responsive Layout & Keyboard Accessibility (`1280×800`, `768×1024`, `390×844`, `360×800`):**
   - `1280×800`: `0` overflow, Chapters 02 & 03 actively animated (`data-animating="true"`).
   - `768×1024`: `0` overflow, visible `:focus-visible` keyboard focus rings on `Tab`.
   - `390×844` & `360×800`: `0` overflow (`328×225px` / `298×225px` Chapter 02, `328×230px` / `298×230px` Chapter 03); verified host screenshot `browser_evidence/35d13ef7-ec31-4f39-bb96-41ff6220b4ae/final_step_10.png`.

---

## 3. Known Limitations

- Phase 3 of `STAGE5D_CINEMATIC_VISUAL_BLUEPRINT.md` (elevating Ch. 05 inline visual stage separation and Ch. 06 horizontal IV/surgical hold timeline ruler) remains scoped for the next phase if desired.
- Automated Lighthouse scoring and VoiceOver/NVDA walkthroughs were not run inside the headless browser sandbox.
