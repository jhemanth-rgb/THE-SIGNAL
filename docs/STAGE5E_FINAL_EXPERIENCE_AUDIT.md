# THE SIGNAL — Stage 5E Final Experience Audit & Release Candidate Validation

**Project:** THE SIGNAL — Interactive Scientific Storytelling on Bevacizumab  
**Creative Direction:** *The Architectural Intercept*  
**Primary Standard:** Studio 5b Assignment Brief (Interactive Web Experience for Non-Science Employees)  
**Audit Date:** 2026-12-21  
**Audit Scope:** Strictly audit-only evaluation across automated test suites, static/build checks, live cross-viewport browser inspection (`http://127.0.0.1:3100`), repository/submission completeness, and release-readiness verification. Zero source, dataset, dependency, or Git history modifications were performed.

---

## 1. Executive Verdict

**VERDICT: `READY AFTER MINOR REFINEMENTS`**

**THE SIGNAL** succeeds at its hardest engineering and scientific communication goals: it opens publicly with zero authentication gates, begins visually alive on initial load with no click required (`LIVE · AUTO-PLAYING`), distinguishes eight genuinely distinct visual environments across biological scales, preserves a scientifically faithful protected PDB `1BJ1` 3D molecular viewer in Chapter 04 (with a seamless 2D fallback), enforces anti-misrepresentation boundaries, and operates reliably offline from a byte-for-byte verified Stage 1 scientific snapshot (`content_hash: 8368fd7608a8`).

It does **not** receive an unconditional `READY FOR FINAL SUBMISSION AND DEPLOYMENT` verdict for two specific, addressable reasons:
1. **Missing Studio 5b Non-Web Submission Artifacts:** A recursive scan confirmed zero project `.pdf`, process-note, or AI-use disclosure files. While the interactive web product is release-ready on technical grounds, the **one-page Process Note PDF** and **AI-use statement** required by Studio 5b must still be authored and included for assignment submission.
2. **Localized Plain-Language & Pacing Friction for Non-Science Employees:** Even with `Plain English` selected by default, Chapters 03 and 06 expose dense specialist labels directly on the primary stage and cards (e.g., `P-Tyr1175`, `P-Tyr1054/59`, `P-Tyr951`, `PLCγ → DAG / PKC`, `TSAd / Src`, `eNOS / NO · Ca²⁺`, `mCRC`, `NSCLC`, `mRCC`, `HCC`, `hemoptysis`, `dehiscence`), inline prose terms do not link directly to the `GlossaryDrawer`, and Chapters 04–05 plus the Epilogue repeat intercept/takeaway concepts across multiple consecutive widgets.

---

## 2. Candid Scorecard (9 Dimensions)

| # | Dimension | Score | Evidence-Grounded Assessment |
|---|---|---:|---|
| 1 | **Scientific Accuracy** | **9.5 / 10** | 14 tracked regulatory/peer-reviewed citations (`BLA 125085 DailyMed Rev. 10/2026; Sec. 1.1 rev. 09/2022`), 25/25 backend tests including 5 anti-misrepresentation overclaim checks, explicit PDB `1BJ1` Fab-12 vs. full IgG1 boundaries, 93%/7% clarified as sequence-only, and explicit educational framing on simulations. |
| 2 | **Non-Science Audience Clarity** | **7.5 / 10** | Core narrative (*distress signal → cell receiver → inside switch → Bevacizumab intercept → reduced vessel growth signals → clinical reality*) lands cleanly in `Plain English` mode, and `GlossaryDrawer` covers 12 dual-level terms; penalized for unglossed Ch. 03 phosphorylation/pathway abbreviations, Ch. 01 `Cα` / `2.40 Å`, Ch. 06 oncology acronyms, and lack of inline glossary triggers. |
| 3 | **Storytelling Flow & Pacing** | **8.0 / 10** | Clear macro-to-micro-to-clinical scale progression with `Perspective Shift` transitions (`Ch. 04→05`, `Ch. 06→Epilogue`); slightly slowed by triple intercept comparison (`Ch. 04 Live Vessel Intercept`, `Ch. 05 slider/meters`, `Ch. 05 Before & After`) and three consecutive Epilogue synthesis layers. |
| 4 | **Visual Craft & Art Direction** | **9.0 / 10** | Cohesive Obsidian (`#080B10`) and Archival Stone (`#F3EFE6`) visual system (`Instrument Serif`, `Plus Jakarta Sans`, `IBM Plex Mono`); genuinely differentiated chapter environments across tissue, homodimer, membrane bilayer, cytoplasmic network, 3D crystal, split consequence, warm-stone clinical timeline, and typographic epilogue. |
| 5 | **Interactive & 3D Quality** | **9.0 / 10** | Protected Chapter 04 PDB `1BJ1` viewer (`651.1×295` px at `1440×900`, `328×283` px at `390×844`) supports `Ribbon`, `Surface`, `Ribbon + Surface`, schematic `VEGFR-2`/`Fc` overlays, `<4.5 Å` interface highlighting (`38` VEGF-A + `46` Fab contacts), rotation/reset, and instant `Switch to 2D` projection; complemented by receptor/branch selection, `Before & After`, `GlossaryDrawer`, `CitationDrawer`, and `KnowledgeCheck`. |
| 6 | **Autonomous Animation Quality** | **8.5 / 10** | Visibly animated on initial `1440×900` load (`y=0`, zero clicks) with capillary flow and evolving oxygen gradient (`LIVE · AUTO-PLAYING`), clear `Pause`/`Replay` controls, and tab/offscreen lifecycle pause hooks; -1.5 because live browser `prefers-reduced-motion: reduce` injection was unsupported in the sandboxed webview (`page.emulateMedia()` unsupported), leaving reduced-motion reliance on unit tests (`SpecimenStage.test.tsx`, `EditorialShell.test.tsx`) and CSS/media listeners. |
| 7 | **Accessibility & Mobile Experience** | **8.5 / 10** | Zero horizontal overflow verified across `1440×900`, `1280×800`, `768×1024`, `390×844`, and `360×800`; Chapter 04 mobile canvas maintains `328px` width at `390×844` (`>=320px`); `Escape` closes drawers and restores focus to `Glossary` trigger; crisp cyan keyboard focus rings verified; arrow keys supported in Ch. 02; -1.5 pending independent WCAG/screen-reader sweep and live OS reduced-motion verification. |
| 8 | **Technical Engineering & Security** | **9.0 / 10** | Next.js `15.5.31` + React `19.1.10` (`57.4 kB` route, `160 kB` First Load JS), FastAPI `python:3.12-slim` Docker + Railway `$PORT`, deterministic `snapshot.v1.json`, `25/25` pytest, `27/27` Vitest, `0` TS/ESLint issues, `0` console/page errors, `0` failed requests offline; -1.0 for 3 transitive production npm advisories (`next`-vendored `postcss`, `sharp`: 2 high, 1 moderate, 0 critical). |
| 9 | **Studio 5b Assignment Alignment** | **8.0 / 10** | Satisfies all 5 core explanation pillars and no-sign-in public experience cleanly, but omits the required **1-page Process Note PDF** and **AI-use statement** in the workspace, alongside mild Ch. 03/06 jargon density. |

---

## 3. Non-Science Employee Comprehension Audit (Five Visitor Personas)

Evaluated on initial desktop load (`1440×900`) and full scroll walkthrough with default **`Plain English`** mode active:

### Five-Persona Stress Test Summary

| Persona | Core Questions Checked | Where Comprehension Succeeds Immediately | Where Friction Appears |
|---|---|---|---|
| **HR Employee** | *What is this medicine? How is it taken? What should employees know about risks?* | Opening headline (*"A story of the signal that helps tumours grow."*), Chapter 06 `Step 01..03` infusion duration (`90 → 60 → 30 min`), and Epilogue *In 30 Seconds* make administration and boundaries clear. | Encountering terms like `BLA 125085`, `wound dehiscence`, `hemoptysis`, and `GI perforation` in Chapter 06 without immediate lay glosses slows quick skimming. |
| **Finance Employee** | *Why is this drug selective rather than a blunt poison? Why wasn't every cancer kept approved?* | Chapter 04 key-cover/intercept metaphor, Chapter 05 `State A` vs `State B` comparison, and Chapter 06 `Withdrawn (1)` (`HER2-Negative Metastatic Breast Cancer`, 2011) explain mechanism vs. regulatory reality clearly. | In Chapter 05, seeing both a numeric `0–100` `Illustrative Antibody Model Input` with four numeric readouts (`53/100`, `50/100`) *and* `Before & After` right below makes it feel slightly like two overlapping calculators/panels before reaching Chapter 06. |
| **Marketing Employee** | *Can I explain the 60-second story accurately without misstating what the drug does?* | Visual progression from oxygen-starved tissue → distress signal → membrane lock → 3D cap → reduced signalling → guarded conclusion gives a memorable, nuanced story without "magic bullet" hype. | Chapter 03's schematic diagram forces marketing readers to stare at `P-Tyr1175`, `PLCγ → DAG / PKC`, `MAPK / ERK`, and `TSAd / Src` on every branch pill even when they did **not** switch on `Deep Science`. |
| **Operations Employee** | *What is the cause-and-effect chain from infusion to biological delay and surgical precautions?* | The visual sequence from extracellular signal → intracellular switch → IV infusion hold (`≥ 28 days` pre/post surgery + wound healed, `Mean t½ ~20 days`) is logically structured and memorable. | `~149 kDa`, `CHO-expressed`, `E. coli-expressed`, and `Gln79–Ile91` appear inside Chapter 04's actor selector notes without progressive hiding behind `Deep Science`. |
| **General Non-Bio Staff** | *Can I finish in ~2–3 minutes without clicking Deep Science or needing a biology textbook?* | Plain English prose stays readable, `Glossary 12` works smoothly once found, and the 3-question `Check Your Understanding` reinforces key takeaways effectively. | There are **no clickable inline glossary triggers** on difficult words inside chapters; readers only discover definitions if they scroll to Epilogue or notice `Glossary` in the top navigation bar. |

### Chapter-by-Chapter Comprehension Breakdown

1. **Prologue — *Two Millimetres* (`PrologueTissueEnvironment`)**
   - **What happens:** Immediately animates blood flow through a bottom capillary (`LIVE · AUTO-PLAYING`) and shows nearby tissue getting oxygen while cells farther out become hypoxic and emit the distress signal.
   - **Clarity verdict:** Very strong visual storytelling at `y=0`. The label `~1–2 MM CONTEXTUAL DIFFUSION ILLUSTRATION` appropriately prevents misreading as a universal biological constant. Minor friction: `HIF-1α STABILIZED → VEGFA GENE INDUCTION` on the canvas is technical for an opening frame, though paired cleanly with `ANGIOGENIC ALARM ON`.
2. **Chapter 01 — *The Distress Signal: VEGF-A* (`VegfaMolecularPortrait`)**
   - **What happens:** Displays the experimentally determined symmetric twin-molecule PDB `1BJ1` (`Chains V & W`) with `Pole A` / `Pole B` binding sites and a toggle between localized (`VEGF165`) and diffusible (`VEGF121`) forms.
   - **Clarity verdict:** Visually distinct and clear that VEGF-A is a paired messenger (`matched pair (a homodimer)`). Minor friction: primary specimen readouts show `PDB 1BJ1`, `188 Cα`, `2.40 Å`, and `ECM` without a lay gloss on `Cα` or `Å` in `Plain English`.
3. **Chapter 02 — *The Vessel Wall & Its Receivers* (`EndothelialMembraneScene`)**
   - **What happens:** Moves to a cell-surface membrane cross-section differentiating `VEGFR-2 (KDR)` (main growth receiver) from `VEGFR-1 (Flt-1)` (decoy/regulatory receiver), explicitly noting *"Bevacizumab binds VEGF-A, not VEGFR"*.
   - **Clarity verdict:** Excellent spatial metaphor—immediately distinguishes membrane-embedded receivers from free floating particles. `KDR` and `Flt-1` are handled cleanly as parenthetical tags.
4. **Chapter 03 — *The Switch Flips* (`IntracellularCascadeScene`)**
   - **What happens:** Moves inside the blood vessel cell to show three parallel downstream signals branching off activated `VEGFR-2`: multiplication (`Multiply`), survival (`Survive`), and leakiness (`Leak`).
   - **Clarity verdict:** Conceptually helpful because it avoids falsely flattening pathways into one straight line. **Highest jargon density on screen in `Plain English` mode:** primary diagram nodes display `P-Tyr1175`, `P-Tyr1054/59`, `P-Tyr951`, `PLCγ → DAG / PKC`, `MAPK / ERK`, `PI3K / PIP3`, `Akt (PKB)`, `TSAd / Src`, and `eNOS / NO · Ca²⁺`. Level-1 plain labels (*"Multiply signal"*, *"Stay-alive signal"*, *"Vessel-gap signal"*) should lead visually, with biochemical codes shifted to `Deep Science`.
5. **Chapter 04 — *Enter the Intercept: Bevacizumab* (`Molecular1BJ1Viewer` + `Molecular1BJ1Fallback`)**
   - **What happens:** Interactive 3D PDB `1BJ1` complex (VEGF-A + two Fab-12 arms) with `Ribbon`, `Surface`, `Ribbon + Surface`, actor isolation (`Interface (<4.5 Å)` highlighting `38` VEGF-A + `46` Fab contacts), schematic `VEGFR-2 Overlap` and `Full IgG1 Fc` context, and `Switch to 2D` / `Switch to 3D` parity.
   - **Clarity verdict:** Benchmark visual centerpiece; clearly explains *how* Bevacizumab acts like two physical caps blocking receptor docking rather than killing cancer cells. Actor description box exposes minor specialist tags (`~149 kDa`, `CHO-expressed`, `E. coli-expressed`, `Gln79–Ile91`) even in `Plain English`.
6. **Chapter 05 — *The Signal Never Lands* (`SpecimenStage` slider/canvas + `BeforeAfterComparison`)**
   - **What happens:** Combines an educational `0–100` antibody input simulation (`4` bounded numeric index meters) with a full-width `Before & After VEGF-A Signalling Intercept` comparison (`Side-by-Side`, `State A: Available`, `State B: Intercepted`).
   - **Clarity verdict:** Scientifically careful and clearly bounded (`Illustrative Antibody Model Input`, never zeroing receptor activity). For a non-science employee, encountering *three* versions of State A vs. State B (`Ch. 04 Live Vessel Intercept`, `Ch. 05` slider presets, and `Ch. 05 Before & After` panel) adds noticeable visual weight and repetition.
7. **Chapter 06 — *Not a Silver Bullet: Clinical Reality, Uses & Risks* (`ClinicalRealitySection`)**
   - **What happens:** Transitions to warm archival stone (`#F3EFE6`) presenting the step-down IV infusion schedule (`90 → 60 → 30 min`), the `BLA 125085` `≥ 28-day` perioperative surgical hold timeline, three Misconception Guardrails, filterable regulatory indications (`All (9)`, `FDA-Approved (7)`, `Withdrawn (1)`, `Context (1)`), and three FDA Boxed Warnings.
   - **Clarity verdict:** Strong editorial contrast and candid distinction between approved vs. withdrawn (`2011` metastatic breast cancer) uses. However, oncology abbreviations and surgical terms (`mCRC`, `NSCLC`, `mRCC`, `HCC`, `HER2-Negative`, `PD-L1`, `fluoropyrimidine-irinotecan/oxaliplatin`, `hemoptysis`, `GI perforation`, `wound dehiscence`) remain dense for HR/Finance/Marketing visitors.
8. **Epilogue — *What Remains* (`EditorialShell`)**
   - **What happens:** Presents the thesis synthesis + 3 boundary pillars (`Mechanism Boundary`, `Biological Limits`, `Clinical Context`) → `In 30 Seconds · Core Synthesis` (5 steps) → 3-question `Check Your Understanding` quiz → `Discovery Chronology (1971–2020)` (8 milestones) → filterable `Scientific Provenance Ledger (14/14 Sources)` (`All (14)`, `Regulatory (3)`, `Peer-Reviewed (11)`).
   - **Clarity verdict:** High credibility and satisfying interactive `KnowledgeCheck`. Pacing feels slightly redundant because *What Remains*, the 3 pillars, *In 30 Seconds*, and the 3 quiz questions all restate the same central takeaway sequentially.

---

## 4. Technical, Accessibility & Release-Candidate Verification

All commands below were executed against the unmodified Stage 5D workspace on `2026-12-21`:

### Verified Automated Checks
- **Backend Pytest (`apps/api`):** `25 passed, 1 warning in 0.32s` (Python `3.14.2`, `pytest-9.2.0`), covering all API endpoints, negative provenance validation (5 anti-misrepresentation rules, missing citations, duplicate IDs, label-version checks, historical sources), snapshot reproducibility, CORS allowlist rules, and readiness checks.
- **Snapshot Sync & Verification:** `Snapshot verified: apps/api/app/data/snapshot.v1.json` (`content_hash=8368fd7608a8`), matching byte-for-byte with frontend bundle fallback (`content.test.ts`).
- **Frontend Unit/Integration Tests (`apps/web`):** `Test Files 4 passed (4)`, `Tests 27 passed (27)` (`vitest v3.2.7`, `2.43s`), covering `pdb1bj1.test.ts` (`2`), `content.test.ts` (`5`), `SpecimenStage.test.tsx` (`10`), and `EditorialShell.test.tsx` (`10`).
- **TypeScript (`tsc --noEmit`):** Exit code `0`, zero errors.
- **ESLint (`next lint`):** `No ESLint warnings or errors`.
- **Production Build (`npm run build`):** Compiled in `738ms`; static `/` route `57.4 kB`, First Load JS `160 kB` (`103 kB` shared chunks), 4/4 static pages generated cleanly.

### Live Browser Walkthrough (`http://127.0.0.1:3100`)
- **Initial Load (`1440×900`, `y=0`, 0 clicks):** `PrologueTissueEnvironment` (`681.33×395` px at `x=652.66, y=213`) renders live RBC/oxygen motion immediately (`LIVE · AUTO-PLAYING`), with `Plain English` pressed by default and top bar height `65px`.
- **Cross-Viewport Responsive Fit (`0` horizontal overflow everywhere):**
  - `1440×900`: `1440px` width; Ch. 04 3D canvas `651.1×295` px (zero cropping).
  - `1280×800`: `1280px` width (`0` overflow).
  - `768×1024`: `768px` width (`0` overflow).
  - `390×844`: `390px` width (`0` overflow); Ch. 04 3D `<canvas>` `328×283` px (`>=320px` target met).
  - `360×800`: `360px` width (`0` overflow); Ch. 04 3D `<canvas>` `298px` wide.
- **Interactive Verification:**
  - Ch. 04 `Interface (<4.5 Å)` highlights `38` VEGF-A + `46` Fab contact residues; `Switch to 2D` and `Switch to 3D` toggle cleanly.
  - Ch. 06 indication filter (`Withdrawn (1)`) isolates the 2011 breast cancer indication accurately.
  - Epilogue `Check Your Understanding` (all 3 questions), Provenance filter (`Regulatory (3)`), Citation drawer (`REF-FDA-PI`, `Citation copied ✓`), and `GlossaryDrawer` (`12` terms, filter `"VEGF"` → `10 of 12`, `Plain English`/`Technical` toggle, `Escape` close + focus return to `Glossary12` trigger) all verified working.
  - **Runtime telemetry:** `0` browser console errors, `0` page errors, `43/43` HTTP requests succeeded (`0` failed), `0` requests made to `127.0.0.1:8000` (clean offline static fallback).
  - **Reduced-Motion Limitation:** Browser runtime did not support `page.emulateMedia()` for live `prefers-reduced-motion: reduce` injection; reduced-motion pausing is covered by automated Vitest assertions (`SpecimenStage.test.tsx`, `EditorialShell.test.tsx`) and verified `@media (prefers-reduced-motion: reduce)` + `matchMedia` listeners across components.

### Production Dependency & Deployment Config Check
- **Deployment Files Inspected:** `apps/web/vercel.json` (`framework: "nextjs"`, `npm run build`), `apps/api/Dockerfile` (`python:3.12-slim`, non-root `appuser`, dynamic `${PORT:-8000}`), `apps/api/railway.toml` (`/health` check, `ON_FAILURE`).
- **Production `npm audit --omit=dev`:** `0` critical, `2` high, `1` moderate (`3` total: `next`-vendored `postcss` [high] / `next` [moderate] and `sharp` [high]). Neither arbitrary user CSS processing nor runtime Next.js image optimization on untrusted inputs is exposed by this static-content scientific site, though documenting/re-evaluating at deployment remains prudent.
- **Protected Chapter 04 Status:** Unmodified and verified intact.

---

## 5. Recommended Next Action

Before final public release and assignment hand-in, execute the short, tightly scoped **Stage 5F Final Polish & Submission Packaging** listed in `docs/STAGE5E_RECOMMENDED_FINAL_REFINEMENTS.md`—chiefly authoring the missing **1-page Process Note PDF** and **AI-use disclosure**, swapping Level-1 plain labels onto Chapter 03/06 primary views while keeping biochemical detail in `Deep Science`, trimming Ch. 05 / Epilogue repetition, and running one live OS-level reduced-motion sanity check.
