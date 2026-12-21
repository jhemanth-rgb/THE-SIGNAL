# THE SIGNAL — Stage 5D: Cinematic Visual Re-Art Direction Blueprint

**Stage:** 5D — Visual Storytelling Re-Art Direction (Blueprint Only)  
**Creative Direction Preserved:** *The Architectural Intercept* (Museum-Grade Biophysics Light-Table & Warm Archival Stone)  
**Core Mandate:** Eliminate visual repetition across **Prologue and Chapters 01–03** by crafting genuinely distinct scientific environments at ascending biological scales, while **preserving Chapter 04 (`PDB 1BJ1`) untouched as the project's visual benchmark**.  
**Rule Compliance:** Zero application code, scientific datasets, dependencies, or Git history were modified in this stage.

---

## 1. Current Repetition Diagnosis (Inspected Codebase & Visuals)

Audit of the current Stage 5C implementation (`apps/web/src/components/`) confirms the exact structural cause of visual repetition between the opening and early chapters:

| Chapter | Current Visual Component Rendered | Shared Elements Causing Repetition |
|---|---|---|
| **Prologue** (`prologue`) | `PrologueSection.tsx` → `LivingBiologicalCanvas.tsx` | Same `640×400` radial dark canvas, `40×60` grid, upper amber tumour cluster, 24 falling VEGF-A dimers, lower `vesselY = 294` 4-cell capillary lumen. |
| **Chapter 01** (`chapter-01`) | `SpecimenStage.tsx` → `LivingBiologicalCanvas.tsx` | Reuses the exact same tissue cluster + falling ligands + lower vessel layout; differs only by ECM curve opacity and a `188×92px` inset badge (`HOMODIMER GEOMETRY`). |
| **Chapter 02** (`chapter-02`) | `SpecimenStage.tsx` → `LivingBiologicalCanvas.tsx` | Reuses the exact same canvas layout as Chapter 01; differs only by vessel stroke weight and a `205×76px` text card (`QUIESCENT ENDOTHELIAL LINING`). |
| **Chapter 03** (`chapter-03`) | `SpecimenStage.tsx` → `LivingBiologicalCanvas.tsx` | Reuses the same tumour cluster + capillary wall + widening gaps; intracellular cascade is represented only by tiny vertical dots (`sparkOffset`) below three receptor stalks. |
| **Chapter 04** (`chapter-04`) | **`SpecimenStage.tsx` → `Molecular1BJ1Viewer.tsx` / `Molecular1BJ1Fallback.tsx`** | **Visual Benchmark:** Breaks completely away into genuine `2.40 Å` experimental crystal geometry (`PDB 1BJ1`), real depth, chain isolation, and explicit schematic overlays. |
| **Chapter 05** (`chapter-05`) | `SpecimenStage.tsx` → `LivingBiologicalCanvas.tsx` + `BeforeAfterComparison.tsx` | Uses `LivingBiologicalCanvas` dynamically controlled by the slider, paired with the crisp Stage 5C dual-state SVG comparative plate below. |
| **Chapter 06** (`chapter-06`) | `ClinicalRealitySection.tsx` | Distinct archival stone (`#F3EFE6`) editorial plates, already free of canvas repetition. |

**Key Architectural Insight:** Visual repetition exists because **Prologue and Chapters 01, 02, 03, and 05 all mount one parameterized 875-line component (`LivingBiologicalCanvas.tsx`)** anchored to one fixed `upper-cluster / lower-vessel` scene composition. Replacing color swaps or inset badges inside that single scene cannot solve the repetition. Each early chapter needs its own **scale-authentic environment** matching the trajectory of a scientific exhibition film: **Tissue Cross-Section → Single Molecule Specimen → Cell Surface Membrane → Intracellular Biochemical Circuitry → Crystal Complex (Protected Ch. 04)**.

---

## 2. Protected Chapter 04 Specification (Visual Benchmark — DO NOT REDESIGN)

Chapter 04 (*"Enter the Intercept: Bevacizumab"*) is locked as the quality standard across THE SIGNAL:

- **Preserved Files:** `apps/web/src/components/Molecular1BJ1Viewer.tsx`, `apps/web/src/components/Molecular1BJ1Fallback.tsx`, `apps/web/src/data/pdb-1bj1.json`, `apps/web/src/lib/pdb1bj1.ts`, and all Chapter 04 control/annotation bindings inside `SpecimenStage.tsx`.
- **Preserved Capabilities:**
  - Verified `2.40 Å` X-ray coordinates (`1,050` CA points across VEGF-A chains `V, W` and Fab-12 chains `L/H, J/K`).
  - Framed camera geometry (`ANGSTROM_TO_WORLD = 0.032`, `camera = [0, 0.7, 10.6]`, `OrbitControls` `minDistance=4.4`, `maxDistance=18`) keeping the full hexamer unclipped on desktop (`1440×900`, `1280×800`) and mobile (`390×844` `>=320px` container width).
  - `Ribbon`, `Surface`, `Ribbon + Surface` views, `Switch to 2D` / `Switch to 3D`, `⟲ 30°` / `⟳ 30°` / Keyboard `ArrowLeft`/`ArrowRight`, `Reset Camera`, and `canvasReady` WebGL loading skeleton.
  - Actor isolation (`All Chains`, `VEGF-A (V/W)`, `Fab-12 #1 (L/H)`, `Fab-12 #2 (J/K)`, `Interface (<4.5 Å)` with 38/46 heavy-atom contact summary) and schematic overlays (`VEGFR-2 Overlap (Schematic)`, `Full IgG1 Fc (Schematic)`) plus `Presta et al., 1997` sequence composition guardrail.
- **Change Policy:** Do not redesign, simplify, or alter Chapter 04 visual styling or interactions. Permitted only if an audited bug or accessibility defect is discovered and separately documented.

---

## 3. New Visual Direction: Prologue & Chapters 01–03 (Distinct Environments)

```
PROLOGUE (mm scale)         CH. 01 (~10 nm)             CH. 02 (20–50 nm)          CH. 03 (Cytoplasm)         CH. 04 (2.40 Å Benchmark)
Tissue Cross-Section   ──▶  VEGF-A Specimen        ──▶  Endothelial Bilayer   ──▶  Intracellular Cascade ──▶  PDB 1BJ1 Crystal Complex
O2 diffusion gradient       Chains V & W crystal        VEGFR-2 vs VEGFR-1         3 branched pathways        PRESERVED UNCHANGED
& HIF-1a hypoxia zone       symmetry & isoforms         ectodomain landscape       (ERK / Akt / Src-eNOS)
```

### PROLOGUE — *"A Tissue Under Pressure"* (`PrologueTissueEnvironment.tsx`)
- **Scientific Purpose:** Establish *why* a growing tumour runs out of oxygen past `~1–2 mm³` before introducing individual VEGF-A molecules or antibodies.
- **Visual Composition (No Receptors, No Y-Antibodies, No Falling Dots):**
  - Layered histological cross-section rendered edge-to-edge: peripheral perfused stromal microvessels flanking a stratified parenchymal cellular lattice.
  - Continuous radial **oxygen diffusion field (`pO₂` contour isolines)** transitioning smoothly from oxygenated cool slate-teal (`#173244`) near the feeding peripheral capillary (`0 mm`) across the marked **`~1–2 mm` oxygen diffusion threshold ring** into stressed hypoxic amber/terracotta (`#D95D39`) inside the crowded core.
  - Cells beyond the `2 mm` contour subtly shift nuclear state (`HIF-1α` transcriptional warm-up) with clean calibrated micron/millimetre architectural tick marks along the margins.
- **Motion Language:** Autonomous slow radial growth/contraction around the `2 mm` isoline (`0.2 Hz` organic respiration) + slow shimmering `O₂` gradient contours moving inward from the peripheral capillary and dampening past `2 mm` + gentle transcriptional warmth pulses inside core hypoxic nuclei (`prefers-reduced-motion`: crisp static contour comparison plate).
- **Interactive Controls:** Toggle between **`0.5 mm (Normoxic)`** and **`> 2 mm (Hypoxic Core)`** state comparison (or let autonomous cycle breathe softly across the threshold with Play/Pause/Replay), alongside the existing `PrologueMotif` architectural overview tab.

---

### CHAPTER 01 — *"The Distress Signal: VEGF-A"* (`VegfaMolecularPortrait.tsx`)
- **Scientific Purpose:** Zoom cleanly out of the whole tissue into a **single isolated VEGF-A molecule**, showing its antiparallel homodimer symmetry (`two identical docking ends`) and splice-isoform mobility (`VEGF165` vs. `VEGF121`).
- **Visual Composition (No Tumour Cluster, No Blood Vessel Wall):**
  - **Real Coordinates Foundation:** Extracts chains **`V` and `W`** (`residues 14–107` each) directly from existing `STATIC_PDB_1BJ1` (`apps/web/src/data/pdb-1bj1.json`), rendering the true antiparallel two-monomer ribbon/envelope specimen centered on a clean obsidian museum stage (`#080B10 → #0C121B`)! *(Zero fabricated atomic geometry; bridges visual language directly to Chapter 04.)*
  - Distinct visual separation between **Monomer V** (warm amber `#E59F3C`) and **Monomer W** (burnished gold `#F4A261`), joined centrally by antiparallel symmetry with crisp architectural leader lines pointing to **`POLE A (Receptor Docking Surface)`** and **`POLE B (Symmetric Opposite Pole)`** (highlighting `1BJ1` interface residues such as the 80s loop).
  - Surrounding extracellular field switches explicitly between existing controls:
    - **`VEGF165 (Matrix-Anchored)`:** Displays a clearly labeled **schematic** heparan-sulfate extracellular matrix mesh (`SCHEMATIC MATRIX-BINDING TAIL — NOT IN 1BJ1 CRYSTAL`) anchoring the dimer into a localized steep chemical trail.
    - **`VEGF121 (Freely Diffusible)`:** Displays unobstructed concentric wave diffusion contours expanding isotropically.
- **Interactive Controls:** Click/tap/tab to inspect **`Pole A`**, **`Pole B`**, or **`Dimer Symmetry`**, plus existing `VEGF165` / `VEGF121` toggle and Play/Pause/Replay.
- **Motion Language:** Poised crystallographic slow axial rocking/rotation (`molecular assembly & controlled diffusion`) with subtle harmonic sheen across the symmetric poles (`prefers-reduced-motion`: static orthographic projection from PDB `V/W` coordinates with callout pins).

---

### CHAPTER 02 — *"The Vessel Wall & Its Receivers"* (`EndothelialMembraneScene.tsx`)
- **Scientific Purpose:** Enter the **outer surface of a blood-vessel endothelial cell** so non-scientists immediately grasp the difference between **VEGFR-2 (the build-vessel engine)** and **VEGFR-1 (the high-affinity decoy modulator)**.
- **Visual Composition (No Tissue Blob, No Intracellular Tracks Yet):**
  - Close-up transverse architectural horizon across the **apical phospholipid bilayer** (`Extracellular Space` upper 68% / `Endothelial Plasma Membrane Lipid Double-Row` / `Resting Cytoplasm` bottom edge).
  - Distinctly engineered receptor silhouettes grounded in Simons et al. (`REF-SIMONS-2016`):
    - **VEGFR-2 (KDR):** Prominent jade-teal (`#2EC4B6`) receptor monomers standing with seven articulated extracellular Ig-like loops (`D1–D7`, spotlighting **`D2–D3` ligand pocket**), single transmembrane pass, and paired resting intracellular tyrosine kinase lobes (unlit).
    - **VEGFR-1 (Flt-1):** Taller/high-density slate-silver (`#94A3B8`) transmembrane receptor with dashed/attenuated intracellular kinase domain, clearly annotated **`High-Affinity Decoy / Modulator (~10× bind affinity, weak kinase output)`**.
  - Calm free VEGF-A homodimers drift horizontally above the membrane horizon; VEGFR-1 captures passing ligand quietly without lighting up, while idle VEGFR-2 monomers remain spaced apart waiting for a bridging dimer.
- **Interactive Controls:** Existing **`VEGFR-2 (Primary Engine)`** vs. **`VEGFR-1 (Decoy Modulator)`** buttons (enhanced with direct SVG/canvas clickable hotspots and `ArrowLeft`/`ArrowRight` keyboard roving support).
- **Motion Language:** Calm hydrodynamic shear ripples along the lipid membrane and gentle extracellular ectodomain receptor sway (`receptor recognition & membrane interaction`) (`prefers-reduced-motion`: crisp idle membrane cross-section with selected receptor highlighted).

---

### CHAPTER 03 — *"The Switch Flips"* (`IntracellularCascadeScene.tsx`)
- **Scientific Purpose:** Cross the plasma membrane **into the cytoplasm** to show *how* one bridged VEGF-A dimer activates distinct biochemical cascades (`PLCγ–ERK`, `PI3K–Akt`, `Src/eNOS/Ca²⁺`) rather than a vague "spark" or misleading single linear line.
- **Visual Composition (Pure Intracellular Signaling Map — No Tumour Cluster, No Extracellular Cloud):**
  - Upper horizon anchors the plasma membrane with a **bridged VEGF-A–VEGFR-2 homodimer**, visibly highlighting autophosphorylation sites (**`Tyr951`**, **`Tyr1175`**, **`Tyr1054/1059`**, sourced strictly to `REF-SIMONS-2016`).
  - From those distinct phosphotyrosine docking sites, **three visually and spatially separated branching pathways** descend like precision circuit architecture:
    1. **Pathway A — `Tyr1175 → PLCγ → DAG/PKC → MAPK/ERK`** *(Coral/Amber `#F4A261`)* → Outcome: **Endothelial Proliferation** (tip/stalk cell division).
    2. **Pathway B — `PI3K → Akt`** *(Jade Teal `#2EC4B6`)* → Outcome: **Cell Survival** (resisting endothelial apoptosis).
    3. **Pathway C — `Tyr951 → TSAd/Src & eNOS / NO / Ca²⁺`** *(Hypoxic Copper `#D95D39`)* → Outcome: **Junctional Loosening & Permeability** (VE-cadherin disassembly enabling sprout exit & interstitial fluid pressure rise, `REF-JAIN-2005`, `REF-SENGER-1983`).
- **Interactive Controls:** Retains Stage 3/5C sub-phases (`1. Bridge`, `2. Phosphorylate`, `3. Sprout & Leak`) + keyboard `1`/`2`/`3` AND adds optional click/tap focus on any individual branch (`PLCγ–ERK`, `PI3K–Akt`, `Src/eNOS`) so both Plain English outcomes and Deep Science molecular intermediates are effortlessly clear.
- **Motion Language:** **Information propagation choreography** — ligand docking triggers sequential phosphotyrosine ignition nodes at the inner membrane → quantized signal pulses race concurrently along the three separate branching conduits (at distinct cadences reflecting parallel pathways, never fused into one path) → endothelial VE-cadherin seam markers relax (`prefers-reduced-motion`: full illuminated pathway schematic with crisp state badges).

---

## 4. Refinements for Chapters 05–06 & Epilogue

### CHAPTER 05 — *"The Consequence"* (`SpecimenStage` + `BeforeAfterComparison.tsx`)
- **Primary Visual:** Elevate `apps/web/src/components/BeforeAfterComparison.tsx` alongside an upgraded `SignalBalanceScene` (focused cleanly on receptor deflection vs. junction tightening) inside Chapter 05 so the visitor sees immediate comparative causation:
  - **State A (VEGF-A Available):** Unblocked dimers bridge VEGFR-2 monomers → parallel ERK/Akt/Src tracks active → loose junctions.
  - **State B (VEGF-A Bound by Bevacizumab):** Sterically capped dimers deflect harmlessly off unbridged VEGFR-2 → parallel intracellular tracks dim → tighter endothelial seams & steadier laminar flow.
- **Constraints:** Retain non-efficacy wording (*educational conceptual inputs only; no clinical % claims, no guaranteed tumour starvation, transient normalization depends on context*).

### CHAPTER 06 — *"The Clinical Reality"* (`ClinicalRealitySection.tsx`)
- **Refinement:** Keep the warm `#F3EFE6` archival stone editorial presentation (zero canvas needed). Upgrade the *Intravenous Administration* card with a compact typographic/SVG **Infusion & Half-Life Ruler** (`90 min Dose 1 → 60 min Dose 2 → 30 min Subsequent`, `~20-day mean t½ [11–50d]`, and `≥28-day pre/post-op surgical hold window` anchored strictly to `REF-FDA-PI`).

### EPILOGUE — *"What Remains"* (`EditorialShell.tsx`)
- **Refinement:** Lead with generous obsidian negative space and subtle typography-led entrance (hairline progress divider + crisp `Instrument Serif` synthesis) for **"In 30 Seconds: The Architectural Intercept at a Glance"**, stepping smoothly into `KnowledgeCheck`, the `1971–2020` chronology, and the filterable Provenance Ledger.

---

## 5. Chapter-Specific Motion & Accessibility Summary

| Scene | Primary Autonomous Motion | Reduced-Motion Alternative | Idle / Tab-Hidden Safeguard |
|---|---|---|---|
| **Prologue** (`PrologueTissueEnvironment`) | Radial `O₂` contour shimmer + slow core hypoxia pulse across `2 mm` ring | Static contour comparison (`<1 mm` vs. `>2 mm`) | `IntersectionObserver` + `document.hidden` pauses rAF |
| **Ch. 01** (`VegfaMolecularPortrait`) | Slow axial rocking of `PDB V/W` dimer + isoform wave (`VEGF165` vs `VEGF121`) | Static crisp orthographic `V/W` dimer + pole labels | Same lifecycle hooks + compact standby offscreen |
| **Ch. 02** (`EndothelialMembraneScene`) | Gentle membrane bilayer wave + ectodomain stalk sway | Static cross-section with high-contrast VEGFR-1 vs 2 markers | Same lifecycle hooks + compact standby offscreen |
| **Ch. 03** (`IntracellularCascadeScene`) | Sequential Tyr phosphorylation glow → 3 parallel conduit signal pulses | Illuminated static circuit diagram matching active step (`1/2/3`) | Same lifecycle hooks + compact standby offscreen |
| **Ch. 04** (`Molecular1BJ1Viewer`) | **Preserved** gentle complex orbit + 3-step binding sequence callout | **Preserved** static `Molecular1BJ1Fallback` 2D projection | **Preserved** `frameloop="demand"` offscreen/paused |
| **Ch. 05** (`BeforeAfterComparison` / Lab) | Smooth state transition between bridging vs. deflected steric complexes | Instant deterministic comparison toggle | Same lifecycle hooks |
| **Ch. 06 & Epilogue** | CSS hairline transition / restrained hover border shift | Instant transition (`0.01ms` rule) | Static editorial DOM |

---

## 6. Desktop & Mobile Composition Strategy

- **Desktop (`1440×900`, `1280×800`):** Maintain the `42%` scrolling narrative rail / `58%` sticky `SpecimenStage` optical light-table (`lg:sticky lg:top-[70px]`), keeping stage height compact (`<= 760px`) so every chapter scene and its interactive controls fit without clipping.
- **Mobile (`390×844`, `360×800`):** Rather than scaling desktop canvases down blindly:
  - Prologue uses a wide `aspect-[16/10]` (`215–230px`) tissue-depth strip keeping core gradient + `2 mm` bar crisp and visible above the initial fold.
  - Ch. 01 (`VegfaMolecularPortrait`), Ch. 02 (`EndothelialMembraneScene`), and Ch. 03 (`IntracellularCascadeScene`) render vertically compact mobile viewBoxes (`h-[245px]`) with large `>=44px` touch hotspots positioned cleanly below the visual rather than shrinking labels under `10px`.
  - Off-screen mobile chapter stages retain Stage 5C's `IntersectionObserver` `Optical Stage Standby` frame so mobile memory never holds multiple simultaneous active canvases.

---

## 7. Required Components & Non-Destructive Implementation Plan

### Planned File Additions & Focused Updates (`apps/web/src/components/`)
1. **New `PrologueTissueEnvironment.tsx`** — Layered tissue cross-section + oxygen diffusion gradient for Prologue.
2. **New `VegfaMolecularPortrait.tsx`** — Isolated `V`/`W` chain (`PDB 1BJ1`) homodimer specimen + schematic `VEGF165`/`VEGF121` diffusion portrait for Ch. 01.
3. **New `EndothelialMembraneScene.tsx`** — Transverse phospholipid membrane + `VEGFR-2` (`D1–D7`) vs. `VEGFR-1` decoy receptor landscape for Ch. 02.
4. **New `IntracellularCascadeScene.tsx`** — Three-branch intracellular phosphorylation pathway canvas/SVG (`PLCγ–ERK`, `PI3K–Akt`, `Src/eNOS/Ca²⁺`) for Ch. 03.
5. **Update `PrologueSection.tsx`** — Render `<PrologueTissueEnvironment />` cleanly with the exact same `isPlaying` / `replayNonce` / `reducedMotion` / `data-animating` contracts.
6. **Update `SpecimenStage.tsx`** — Route cleanly by `chapterId`:
   - `chapter-01` → `<VegfaMolecularPortrait />`
   - `chapter-02` → `<EndothelialMembraneScene />`
   - `chapter-03` → `<IntracellularCascadeScene />`
   - `chapter-04` → **`Molecular1BJ1Viewer` / `Molecular1BJ1Fallback` (UNTOUCHED)**
   - `chapter-05` → `<LivingBiologicalCanvas />` (or refined intercept-only balance stage) + `<BeforeAfterComparison />`
7. **Refine `ClinicalRealitySection.tsx`** — Add SVG/CSS IV step-down & 28-day surgical hold timeline ruler inside the existing archival stone Administration card.

### Phased Rollout Sequence
1. **Phase 1 — Chapter 01 (`VegfaMolecularPortrait`) & Prologue (`PrologueTissueEnvironment`):** Breaks initial load and opening fold repetition first; verifies `PDB V/W` projection + mobile above-the-fold live animation.
2. **Phase 2 — Chapter 02 (`EndothelialMembraneScene`) & Chapter 03 (`IntracellularCascadeScene`):** Completes the 4 distinct pre-antibody scales (`Tissue → Molecule → Membrane → Cytoplasm`), verifying non-linear 3-pathway accuracy (`REF-SIMONS-2016`).
3. **Phase 3 — Ch. 05 / Ch. 06 / Epilogue Refinements & Cross-Viewport Regression Suite:** Adds Ch. 06 IV infusion ruler + full Vitest, backend `pytest`, TypeScript, ESLint, `next build`, and 5-viewport Chromium verification (`1440×900`, `1280×800`, `768×1024`, `390×844`, `360×800`) confirming **Chapter 04 untouched**.

---

## 8. Scientific Validation & Acceptance Criteria

### Scientific Guardrails Checklist
- Every added callout (e.g., `HIF-1α`, `VEGF165` heparin-binding matrix tail, `VEGFR-2 D2–D3` / `Tyr951` / `Tyr1175`, `PLCγ–ERK`, `PI3K–Akt`, `Src/eNOS`) matches existing Stage 1 `claims` and `citations.json` (`REF-FOLKMAN-1971`, `REF-APTE-2019`, `REF-MULLER-1998`, `REF-SIMONS-2016`, `REF-JAIN-2005`, `REF-FDA-PI`).
- Any schematic geometry not crystallized in `PDB 1BJ1` (such as `VEGF165` C-terminal matrix tails or `D1–D7` loops) is visibly tagged `SCHEMATIC`.
- Distinct intracellular pathways (`PLCγ–ERK`, `PI3K–Akt`, `Src/eNOS`) remain visually parallel branches rather than one single merged arrow.

### Measurable Acceptance Criteria for Stage 5D Implementation
1. **Visual Distinction:** Screenshots of Prologue, Chapter 01, Chapter 02, Chapter 03, Chapter 04, and Chapter 05 are immediately distinguishable by silhouette, scale, and layout (not color-swapped copies of one diagram).
2. **Chapter 04 Preservation:** `git diff` on `Molecular1BJ1Viewer.tsx`, `Molecular1BJ1Fallback.tsx`, `pdb-1bj1.json`, and `pdb1bj1.ts` shows zero functional/redesign changes.
3. **Autonomous & Accessible:** Fresh load animates immediately on desktop & mobile without clicking Play; `prefers-reduced-motion` and `"Motion: Reduced"` pause all continuous loops cleanly while preserving full information; zero console errors or horizontal overflow from `360px` to `1440px`.
4. **Full Verification:** `25/25` backend `pytest`, all frontend Vitest tests (expanded for new scenes), `tsc --noEmit`, `npm run lint`, and `npm run build` pass cleanly at **₹0 / \$0**.
