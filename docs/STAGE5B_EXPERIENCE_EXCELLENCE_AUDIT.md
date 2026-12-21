# THE SIGNAL — Stage 5B: Experience Excellence Audit

**Audit Date:** 2026-12-21  
**Audited Baseline:** Git commit `97538de19823fb1a756ed55a5515d840123bd878` (`main`, 97 files, clean working tree)  
**Creative Direction Preserved:** *The Architectural Intercept* (Biophysics Light-Table)  
**Audit Nature:** Strictly read-only, evidence-grounded quality evaluation across source code, scientific datasets, automated tests, production build, and live headless Chromium inspection (`http://127.0.0.1:3100/`).

---

## 1. Executive Assessment

**Candid Overall Verdict:** **7.9 / 10 — Scientifically Rigorous, Visually Credible Foundation with Clear Polish Gaps Before "Unforgettable"**

**THE SIGNAL** already surpasses typical educational medical web apps in scientific discipline, epistemic transparency, and visual restraint. The dark obsidian light-table (`#080B10`) paired with Instrument Serif typography, custom double-encoded molecular silhouettes, live autonomous biological canvas (`LivingBiologicalCanvas.tsx`), genuine 2.40 Å X-ray coordinates (`PDB 1BJ1`), and archival stone clinical plate (`#F3EFE6`) gives the site genuine museum-grade character. Most importantly, it refuses to simplify science into misleading metaphors: non-cytotoxicity, lack of guaranteed tumour starvation, transient vascular normalization, FDA Boxed Warnings, and the 2011 breast cancer indication withdrawal are communicated clearly and traced back to `REF-*` sources.

However, **an honest excellence audit reveals real structural and experiential gaps** preventing the current build from feeling truly *unforgettable* or effortless for a first-time non-scientist:

1. **Stage 04 3D Spatial & Viewport Friction:** On desktop (`1440×900`), the Chapter 04 sticky panel (`SpecimenStage.tsx`) is taller than the `835px` area below the `65px` header, clipping bottom controls such as `Interface (<4.5 Å)` off-screen. Simultaneously, the default `PDB 1BJ1` 3D camera (`z = 7.6`, `ANGSTROM_TO_WORLD = 0.068`, verified in live screenshot `final_step_53.png`) sits too close, clipping one rotating Fab-12 arm against the right edge of the canvas and presenting a ~1–1.5s dark empty box while the dynamic WebGL chunk initializes.
2. **Dormant Verified Data (`glossary.json`) & Unimplemented Spec Controls:** Twelve bilingual scientific terms (`VEGF-A`, `Homodimer`, `Steric Occlusion`, `Vascular Normalization`, `Interstitial Fluid Pressure`, etc.) are fetched, schema-validated, and bundled in `bundle.glossary`, yet **zero UI components render them**. Likewise, documented controls in `chapters.json` (`93% Human / 7% Murine` region toggle, `Docked vs. Unbound` comparison, Epilogue citation-type filtering & copy button, and `1/2/3` keyboard shortcuts) remain unimplemented in the UI.
3. **Scroll-Linked Story Discontinuity:** Although `scrollProgress` is computed in `EditorialShell.tsx`, `LivingBiologicalCanvas.tsx` only maps it to tiny camera pan/zoom (`±2.5%` scale, `14px` Y shift) rather than smoothly interpolating VEGF-A density, receptor docking, or vessel state between chapters. Chapters 01 and 02 share nearly identical default visual states, and `PrologueSection.tsx` maintains an independent `isPlaying` state disconnected from Chapters 01–05.
4. **Heavy Mobile Vertical Footprint (`21,929px`) & Above-the-Fold Push:** On `390×844` mobile, the `116px` header plus intro copy pushes the Prologue live canvas just past the bottom fold (`y = 846px`), and rendering 5 full inline `SpecimenStage` blocks mounts **7 simultaneous canvases** (`6` 2D biological + `1` WebGL), stretching total scroll height to `21,929px` and squeezing the Chapter 04 3D viewport to `272px` wide.
5. **Missed Pedagogical Synthesis Loops:** The narrative explains *before vs. after* sequentially, but lacks an immediate side-by-side **Signal On vs. Signal Intercepted** visual comparison lens, an interactive **3-question myth-busting check**, and a crisp **30-second closing synthesis** at the end of the Epilogue.

---

## 2. Three-Perspective Evaluation

### A. Non-Science Employee Perspective (Comprehension in ~2–3 Minutes)

| Core Question | Verdict | Evidence & Friction Notes |
|---|---|---|
| **What does VEGF-A do?** | **Clear** | "Two Millimetres" sesame-seed analogy (`prologue`) and "two-sided chemical beacon / twin-halved messenger" (`chapter-01`) land cleanly in Plain English. |
| **Why do tumours use angiogenesis?** | **Clear** | Diffusion limit (~1–2 mm³) is visually reinforced by concentric amber diffusion rings and hypoxic cluster warming in `LivingBiologicalCanvas.tsx`. |
| **What does Bevacizumab bind?** | **Mostly Clear (visual gap in Ch. 04)** | Text explicitly states it binds free VEGF-A outside cells (`chapter-04`, `PrologueMotif.tsx`). However, in Chapter 04's default 3D view (`Molecular1BJ1Viewer.tsx`), both Fab chains look monochrome grey-slate (`#CBD5E1`) without a clear `93% Human / 7% Murine CDR` split toggle, and an unengaged VEGFR-2 comparison is only wireframe circles. |
| **How does blocking VEGF-A change signalling?** | **Clear, could be punchier** | Chapter 05 slider cleanly demonstrates `Free VEGF-A`, `VEGFR-2 Signal`, `Sprouting Drive`, and `Vessel Leakiness` dropping—especially vessel tightening—yet a single-click **Before / After comparison** would crystallize the cause-and-effect in 5 seconds. |
| **What does Bevacizumab NOT do?** | **Exceptionally Clear** | Stated on the first screen (`PrologueSection.tsx`), reinforced in stage footers (`Not direct tumour-cell killing`), and anchored by 3 dedicated *Misconception Guardrails* cards in Chapter 06. |
| **Jargon barrier & reading time (~2–3 min)?** | **Moderate Friction** | Full scroll + interactive exploration realistically takes ~5–7 minutes, and `Verified Scientific Claims` cards visible inside every chapter expose technical terms (`mitogen`, `trans-autophosphorylation`, `PLCgamma/ERK`, `E. coli-expressed`, `interstitial fluid pressure`) even when `"Plain English"` is active, without clickable glossary help. |

### B. Scientific Reviewer Perspective

| Scientific Criterion | Status | Observed Verification |
|---|---|---|
| **Mechanism-of-action accuracy** | **Verified Sound** | Accurately models: hypoxia → HIF-1α → VEGF-A homodimer (`VEGF165` vs `VEGF121`) → VEGFR-2 dimerization (Tyr1175/951 → PLCγ/ERK, PI3K/Akt, Src/eNOS) + VEGFR-1 decoy modulation → extracellular Fab sequestration of VEGF-A poles → steric receptor blockade & transient normalization. |
| **PDB `1BJ1` integrity & chain assignment** | **Verified Sound** | Correctly identifies X-ray diffraction (`2.40 Å`, Muller et al. 1998, PMID `9753694`), `V/W` VEGF-A chains (residues `14–107`), `L/H` & `J/K` Fab-12 arms (`1,050` CA points, `0` insertion codes), and `≤ 4.5 Å` heavy-atom contact set (`38` VEGF-A / `46` Fab residues, including the 80s loop). |
| **Experimental vs. schematic boundary** | **Verified Sound** | `pdb1bj1.ts` clarifies *E. coli* Fab/VEGF crystallization vs. CHO-expressed IgG1; `VEGFR-2 Overlap` and `Full IgG1 Fc` overlays are wireframe/dashed and explicitly labeled `NOT IN PDB 1BJ1`; `LivingBiologicalCanvas.tsx` labels itself `CONCEPTUAL MICROENVIRONMENT`. |
| **Clinical & regulatory wording** | **Verified Sound** | Anchored to `BLA 125085 (DailyMed Rev. 10/2026; Sec. 1.1 rev. 09/2022)`: 7 approved adult indications separated from adjuvant colon limitation of use, Boxed Warnings (GI perforation `0.3%–3%`, `≥28-day` surgery hold, severe hemorrhage), IV infusion (`90→60→30 min`, `~20-day` half-life), and November 2011 MBC revocation (`REF-FDA-MBC-2011`). |
| **Citation traceability & epistemic tiers** | **Verified Sound** | Every claim maps to `REF-*` entries via Pydantic + automated overclaim linter (`provenance.py`, 0 failures) and client-side Zod validation (`content.ts`). |
| **Simulation honesty** | **Verified Sound** | Chapter 05 Signal Balance is bounded (`≥5–8%`, never implying 100% shutdown) and labeled *"Educational illustration only (not clinical dosing or guaranteed tumour starvation)"*. Minor technical note: frontend calculates `computeSignalBalance()` locally (`SpecimenStage.tsx`) rather than calling `POST /api/v1/simulation/signal-balance` (`v1.py`); numeric parity holds today but represents two copies of the formula. |

### C. Premium Design & Engineering Reviewer Perspective

| Design / Engineering Area | Assessment | Specific Evidence |
|---|---|---|
| **Typography & Palette Consistency** | **Strong** | Instrument Serif headlines, Plus Jakarta Sans body, and IBM Plex Mono metadata create high-craft editorial rhythm; double-encoding (amber two-lobed capsule, cyan/slate Y-clamp, jade solid vs. dashed receptors) ensures non-color comprehension. |
| **Initial Load & Autonomous Motion** | **Verified Alive** | On fresh `1440×900` load with zero interaction, Prologue canvas animates immediately (`data-animating="true"`, `+10` ticks in `1.6s`) over a pre-hydration radial gradient. |
| **Molecular 3D Composition** | **Needs Refinement** | Live `390×844` screenshot (`final_step_53.png`) confirms the `1BJ1` 3D complex sits slightly too close to the camera (`fov=42`, `z=7.6`), clipping the right Fab-12 arm at edges, and the `next/dynamic` fallback briefly shows a dark blank region (~1–1.5s) before WebGL mounts. Also, `"Switch to 2D"` turns into `"2D Projection"` instead of `"Switch to 3D"`, and 3D-only representation/overlay toggles stay visible while in 2D mode (though `Molecular1BJ1Fallback` does honor them!). |
| **Desktop Split-Stage Ergonomics** | **Needs Refinement** | Stage 04 sticky height exceeds desktop `900px` viewport below the `65px` header; clicking `Interface (<4.5 Å)` risks scrolling past `rootMargin: "-20% 0px -55% 0px"` into Chapter 05. Also, chapter `#anchor` landings sit tight under the sticky top bar (`scroll-mt-24` is `96px` vs `64px` header, yet scroll-into-view edge clipping was observed). |
| **Mobile (`390px`) & Tablet (`768px`)** | **Functional but Heavy** | Zero horizontal overflow across `390px`, `768px`, and `1440px`, and clean 2-row mobile header (`116px`) + Chapters drawer. However, `21,929px` mobile page height, `7` mounted canvases (`272px` nested 3D width on mobile), and wrapped `Sequence 1/3` pill reduce mobile polish. |
| **Accessibility & Keyboard Support** | **Good Foundations, Small Gaps** | Skip link, focus restoration on `CitationDrawer` `Escape`/close, `ArrowLeft`/`ArrowRight` + `30°` buttons on 3D viewer, and `"Motion: Auto / Reduced"` footer toggle all work. Gap: `chapters.json` advertises `1/2/3` keys in Ch. 03 and Arrow keys on Ch. 02 receptor tabs that are not wired up. |

---

## 3. Chapter-by-Chapter Audit

| Chapter | Main Visual & Interaction | What Works Well | Friction / Opportunity |
|---|---|---|---|
| **Prologue:** *Two Millimetres* | Full-width split opening (`PrologueSection.tsx`) with `LivingBiologicalCanvas` + `PrologueMotif` SVG switcher. | Hooks visitor immediately above the fold on desktop; autonomous motion without clicking Play; clear guardrail statement in lead paragraph. | On `390px` mobile, `116px` header + copy pushes canvas below initial fold (`y=846px`). Play/Pause state is separate from Chapters 01–05. |
| **Ch. 01:** *The Distress Signal: VEGF-A* | `LivingBiologicalCanvas` (`VEGF165` vs `VEGF121`) + left editorial rail. | Toggling `VEGF165` vs `VEGF121` visibly changes particle diffusion speed and ECM anchoring intensity. | Visually shares the exact same multi-cell + vessel framing as Prologue/Ch. 02 rather than offering a close-up inspection of Pole A / Pole B homodimer geometry (specified in `chapters.json`). |
| **Ch. 02:** *The Vessel Wall & Its Receivers* | `LivingBiologicalCanvas` + `VEGFR-2` / `VEGFR-1` selector buttons. | Cleanly highlights solid `VEGFR-2` vs dashed `VEGFR-1` decoy with crisp educational notes. | Default canvas renders almost identically to Ch. 01 unless user selects a receptor button; arrow-key roving focus documented in `chapters.json` is missing. |
| **Ch. 03:** *The Switch Flips* | `LivingBiologicalCanvas` + `1. Bridge`, `2. Phosphorylate`, `3. Sprout & Leak`. | Phase buttons meaningfully widen endothelial junction gaps, spawn filopodia sprouts, and show intracellular phosphorylation sparks. | Switching chapters resets attention cleanly, yet the left rail's `PLCγ/MAPK-ERK/PI3K-Akt` claim card sits exposed in Plain English mode; `1/2/3` keyboard shortcuts aren't wired. |
| **Ch. 04:** *Enter the Intercept: Bevacizumab* | Lazy-loaded `Molecular1BJ1Viewer` (3D R3F) + `Molecular1BJ1Fallback` (2D SVG) + `Live Vessel Intercept` tab. | Authentic `1,050` CA PDB `1BJ1` coordinates; clean `≤ 4.5 Å` interface highlighting; honest schematic wireframes (`NOT IN PDB 1BJ1`). | **P0/P1 Hotspot:** Sticky panel overflows `1440×900` height; camera `z=7.6` clips Fab-12 arm on rotation (`final_step_53.png`); ~1–1.5s dark load delay; missing `93% Human / 7% Mouse` highlight and `Docked vs. Unbound` comparison. |
| **Ch. 05:** *The Signal Never Lands* | Interactive `Signal Balance Lab` (`0–100%` slider + 3 presets + `Tumour Excess / Normal` toggle). | Real-time junction tightening, laminar flow smoothing, and lateral ligand drift visually demonstrate transient vascular normalization honestly. | Lacks an instant side-by-side **Before (0%) vs. After Intercept** snapshot comparison toggle to cement comprehension in seconds. |
| **Ch. 06:** *Not a Silver Bullet* | Warm archival stone `#F3EFE6` editorial surface (`ClinicalRealitySection.tsx`). | Contrast shift clearly signals transition from mechanism to clinical evidence; 3-card *Misconception Guardrails* + 9 filterable regulatory cards + Boxed Warnings are superb. | Very high card density (`3` guardrails + `IV` box + `9` indications + `3` warnings) feels slightly encyclopedic on mobile; could benefit from tighter progressive collapse or visual IV infusion step-down bar. |
| **Epilogue:** *From an Unlikely Idea to Two Worlds of Medicine* | `1971–2020` chronology + 14-source *Scientific Provenance Ledger* + `CitationDrawer`. | Inspiring historical arc (including retinal angiogenesis insight) + traceable click-to-inspect `PMID`/`DOI`/`PDB`/`BLA` drawer with proper focus return. | Ends on a long list of 14 clickable citations without a memorable closing 30-second summary card, knowledge check, source-type filter, or glossary access. |

---

## 4. Measured Quality Verification (Current Stage 5B Run)

All checks below were executed cleanly against the unmodified commit `97538de` baseline (`2026-12-21`):

### A. Verified Automated Test Suites, Typecheck, Lint & Build

| Check | Command | Exact Result |
|---|---|---|
| **Backend Unit & Security Suite** | `apps/api/.venv/bin/pytest -v` | **25 passed, 0 failed** (`1` Starlette `httpx` deprecation warning) in `0.35s` |
| **Snapshot Hash Verification** | `apps/api/.venv/bin/python -m app.services.snapshot --verify` | **PASSED** (`exit 0`, matches `apps/api/app/data/snapshot.v1.json`) |
| **Frontend Component & Data Tests** | `apps/web`: `npm test -- --run` (Vitest `v3.2.7`) | **4 files / 17 tests passed, 0 failed** in `1.30s` |
| **Strict TypeScript Check** | `apps/web`: `npx tsc --noEmit` | **PASSED** (`0` errors) |
| **ESLint / Next Lint** | `apps/web`: `npm run lint` | **PASSED** (`No ESLint warnings or errors`; Next 15 deprecation note for `next lint`) |
| **Production Build** | `apps/web`: `npm run build` | **PASSED** (`/` `36.5 kB`, First Load JS `139 kB`, `5m` ISR static prerender) |
| **Production Dependency Audit** | `apps/web`: `npm audit --omit=dev --json` | **0 critical, 2 high, 1 moderate (`total: 3`)** |

### B. Verified Live Browser Observations (`http://127.0.0.1:3100/`)

- **Initial Load (0 clicks, 1.6s observe, `1440×900`):** HTTP `200`, `0` console errors, `0` failed requests across `50` requests; Prologue `LivingBiologicalCanvas` actively animated (`data-animating="true"`, `data-frame-ticks`: `1 → 11`).
- **Interactive Controls:** Tested View switcher, Play/Pause/Replay, Plain English/Deep Science, Ch. 01 Isoforms, Ch. 02 Receptors, Ch. 03 Phases, Ch. 04 3D (`Ribbon`, `Molecular Surface`, `Ribbon + Surface`, 5 actor filters, 2 schematic overlays, `⟲ 30°`/`⟳ 30°`/`Reset Camera`, `Switch to 2D`, `Live Vessel Intercept`), Ch. 05 Slider/Presets/Baseline, Ch. 06 Filters (`9 / 7 / 1 / 1`), Epilogue `REF-FDA-PI` drawer + `Escape`, and `"Motion: Auto / Reduced"` footer toggle (verified static canvas + automatic 2D PDB `1BJ1` projection).
- **Responsive Reflow:** Zero horizontal overflow verified at `1440×900`, `768×1024`, and `390×844` (with `7` mounted canvases and `21,929px` document height observed on mobile).

### C. Explicit Distinction: Unverified Assumptions & Tool Boundaries

1. **Live Frontend → FastAPI Network Hydration in Browser:** Live browser inspection ran in the default offline/snapshot-resilient production configuration (`NEXT_PUBLIC_API_BASE_URL` unset). Live API fetching + Zod schema rejection paths are covered by Vitest (`content.test.ts`), not tested end-to-end across Vercel↔Railway CORS origins yet.
2. **OS-Level Media Query & Physical Device GPUs:** `"Motion: Reduced"` toggle verified runtime reduced-motion parity in Chromium; OS `prefers-reduced-motion: reduce` is verified via Vitest, and physical iOS Safari / Android mobile GPUs (memory limits across 7 canvases) were not tested on device hardware.
3. **Lighthouse Scores & Assistive Screen Readers:** Formal Lighthouse performance scores and VoiceOver/NVDA screen-reader audits were not executed in this headless inspection.
4. **External Human Comprehension Study:** Non-scientist comprehension was evaluated heuristically against clarity/cognitive-load criteria, not with external human participants.
