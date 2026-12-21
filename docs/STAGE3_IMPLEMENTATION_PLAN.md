# THE SIGNAL — Stage 3 Implementation Plan
## Upgrading from Editorial Shell to Living Scientific Experience

**Document Status:** Stage 3 Architectural & Visual Plan  
**Creative Direction:** *The Architectural Intercept* — Living Optical Microscope & Molecular Exhibition  
**Continuity Rule:** Preserves Stage 0–2 scientific provenance, `snapshot.v1.json` integrity, Stage 1 FastAPI schemas, and existing editorial layout structure.

---

## 1. Scene Architecture

THE SIGNAL transitions from static chapter plates to a **dual-scale continuous living exhibition** housed inside the existing `42% / 58%` desktop split-stage (and mobile inline living frame):

1. **Living Microenvironment Engine (`LivingBiologicalCanvas.tsx`):**
   - A custom, DPR-aware HTML5 2D Canvas simulation (`requestAnimationFrame` with idle-throttling and strict `prefers-reduced-motion` static snapshot parity) simulating the continuous biological world:
     - **Tissue Layer:** Hypoxic tumour cell cluster with calibrated `~1–2 mm` diffusion ring (`HIF-1α` core warming).
     - **Extracellular Matrix Layer:** Drifting two-lobed `VEGF-A` homodimers (`VEGF165` matrix-retained gradient vs `VEGF121` free diffusion) and entering Y-shaped `Bevacizumab` IgG1 antibodies.
     - **Endothelial Lumen Layer:** Single-cell-thick endothelial monolayer with `VEGFR-2` docking forks, `VEGFR-1` decoy sponges, tight-junction seams (`VE-cadherin`), laminar/turbulent red-blood-cell flow, intracellular phosphorylation filaments, and chaotic sprouting vs. transient vascular stabilization.
   - Because it is a **single continuous state machine** keyed to `activeChapterId` + visitor controls (`bevacizumabPct`, `hypoxiaMode`, `isoformMode`, `cascadeStep`, `isPlaying`, `replayTick`), scrolling or stepping between Chapters 01–05 morphs the camera focus, concentrations, and receptor state smoothly rather than swapping unrelated slides.

2. **Experimental 3D Molecular Microscope (`Molecular1BJ1Viewer.tsx` + `Molecular1BJ1Fallback.tsx`):**
   - Dynamically imported (`next/dynamic`, `ssr: false`) React Three Fiber (`@react-three/fiber` v9 + `three`) scene rendering **verified X-ray coordinates from RCSB PDB `1BJ1`** (Muller et al., 1998, `2.40 Å` resolution).
   - Paired with an automatic **2D Structural Fallback** when WebGL is unavailable, `prefers-reduced-motion` is enabled, or the user toggles `2D Schematic`.

---

## 2. Chapter-to-Scene Mapping (Connected Visual Journey)

| Chapter | Living Stage Mode | Visitor Controls & Interactive Focus | Epistemic Framing |
|---|---|---|---|
| **Prologue** | *Tumour Microenvironment & 2 mm Limit* | Interactive `~1–2 mm` expansion slider / Play-Pause / Replay showing oxygen diffusion failure and initial `VEGF-A` release | Conceptual tissue illustration anchored to Folkman (1971) & Apte et al. (2019) |
| **Chapter 01** | *Hypoxia & VEGF-A Signalling* | `VEGF165` (matrix-anchored) vs `VEGF121` (diffusible) toggle; inspect `VEGF-A` homodimer poles | Established biological mechanism + conceptual gradient |
| **Chapter 02** | *VEGF-A Approaching Endothelial Receivers* | Select `VEGFR-2` (primary switch) vs `VEGFR-1` (decoy sink) on live endothelial wall | Established receptor biology (Simons et al., 2016) |
| **Chapter 03** | *Receptor Activation & Chaotic Sprouting* | Step phases (`1. Bridge`, `2. Phosphorylate`, `3. Sprout & Leak`), Play/Pause, Replay | Established intracellular cascades (`Tyr1175/951`, MAPK, PI3K/Akt, Src/eNOS) |
| **Chapter 04** | *Bevacizumab Binding VEGF-A (Live + PDB `1BJ1` 3D)* | View switch (`3D Crystal Complex PDB 1BJ1` vs `Live Vessel Intercept`); Ribbon / Molecular Surface / Both; clickable chains (`V/W`, `L/H`, `J/K`, `<4.5 Å` interface); `Steric VEGFR-2 Overlap (Schematic)` & `Full IgG1 Context (Schematic Fc)` toggles | **Strict separation:** `1BJ1` coordinates = experimentally determined; VEGFR-2 overlap & IgG1 Fc = explicitly labeled schematic context |
| **Chapter 05** | *Steric Interference & Downstream Signal Balance* | Live `Bevacizumab Saturation (0%–100%)` scrubber + presets (`Untreated 0%`, `Normalization Window ~50%`, `High Saturation 90%`) + `Normal` vs `Tumour Excess` hypoxia toggle | Explicitly labeled **educational simulation** (not clinical dosing or guaranteed starvation) |
| **Chapter 06 & Epilogue** | *Clinical Context, Safety & Discovery Ribbon* | Indication filter (`Approved 7` / `Withdrawn 1` / `Context 1`), IV infusion & 28-day surgical buffer diagram, interactive `1971–2020` milestone selector, CitationDrawer | Verified FDA `BLA 125085` (09/2022), 2011 MBC revocation, and peer-reviewed provenance |

---

## 3. Molecular Data & Rendering Strategy (`PDB 1BJ1`)

- **Verified Coordinate Extraction (`scripts/prepare-1bj1.mjs` / Python parser):**
  - Parses official RCSB PDB `1BJ1` coordinates (Biomolecule 1 hexamer: VEGF-A homodimer chains `V`, `W` [`94` residues each, `14–107`]; Fab-12 #1 chains `L`, `H`; Fab-12 #2 chains `J`, `K`) + official `HELIX` / `SHEET` secondary-structure ranges + calculated heavy-atom `< 4.5 Å` contact interface residues (`38` VEGF-A residues including the 80s loop `Gln79–Ile91`; `46` Fab CDR contact residues).
  - Outputs compact static JSON (`apps/web/src/data/pdb-1bj1.json`, ~55 KB) centered at `(0, 0, 0)` with provenance metadata (`resolution: "2.40 A"`, `method: "X-RAY DIFFRACTION"`, `pmid: "9753694"`).
- **Representations:**
  1. **Ribbon View:** Smooth `CatmullRomCurve3` + `TubeGeometry` per chain with secondary-structure width/profile modulation (`helix`, `sheet`, `coil`).
  2. **Molecular Surface View:** `InstancedMesh` coarse-grained solvent-envelope spheres positioned at actual residue coordinates (`CA` + sidechain centroid envelope) with translucent Fresnel-style mineral material—lightweight (`1,050` instances in 1 draw call!) and crisp at 60fps.
  3. **Interface Contact Overlay:** Highlights `< 4.5 Å` binding footprints in luminous coral-amber (VEGF-A epitope) and ice-cyan (Fab paratope).
- **Epistemic Guardrail:**
  - `1BJ1` renders **only** the crystallized receptor-binding domain of VEGF-A (`V/W`) and two Fab fragments (`L/H`, `J/K`).
  - Optional overlays—**VEGFR-2 Steric Overlap Zone** and **Full-Length IgG1 Hinge/Fc**—are clearly styled as wireframe/translucent ghost geometry and explicitly badged `SCHEMATIC RECONSTRUCTION — NOT IN PDB 1BJ1`.

---

## 4. Animation System

- Unified **Chapter Stage Controller** inside `EditorialShell.tsx` / `LivingSpecimenStage.tsx`:
  - Visitor controls: `Play / Pause`, `Replay Chapter`, `Reset Scene`, plus in 3D mode `Rotate / Zoom / Pan (OrbitControls)`, `Reset Camera`, `Representation (Ribbon / Surface / Both)`, and `Selectable Actors`.
  - Scroll-linked chapter progression via existing `IntersectionObserver` without scroll-jacking; manual navigation locks prevent observer jitter.

---

## 5. Performance Strategy

- **Code Splitting:** Three.js / R3F bundle loads via `next/dynamic(..., { ssr: false })` only when Chapter 04 (or user 3D toggle) mounts, keeping initial Prologue First Load JS fast.
- **Idle Rendering Conservation:**
  - R3F uses `frameloop="demand"` when paused/static (re-rendering on `OrbitControls` change or control toggle) and only runs continuous frames during gentle rotation when `isPlaying` is active and `prefers-reduced-motion` is false.
  - 2D Living Canvas pauses `requestAnimationFrame` automatically when scrolled offscreen (`IntersectionObserver`), when `document.hidden` is true, or when the visitor clicks `Pause`.
- **Adaptive Device DPR:** Caps canvas `devicePixelRatio` (`Math.min(window.devicePixelRatio, 2)` on desktop, `1.5` on narrow/mobile viewports) and uses `InstancedMesh` + pre-computed geometries to minimize GC pressure.

---

## 6. Accessibility & Fallback Strategy

- **WebGL Detection & Graceful 2D Fallback:** Checks WebGL2/WebGL context creation in a try/catch; if unavailable, or if `prefers-reduced-motion: reduce` is active, renders `Molecular1BJ1Fallback.tsx` (interactive 2D projection derived from the **same `1BJ1` coordinates**, with actor selection and interface annotations—never an empty black canvas).
- **Keyboard & Screen Reader Parity:** Every stage control (`Play/Pause`, `Replay`, `Reset`, `Ribbon/Surface`, `Actor selector`, `Signal Balance slider`) is a native semantic `<button>` or `<input type="range">` with ARIA labels, `aria-pressed`, and live region status summaries (`aria-live="polite"`).

---

## 7. Testing Plan

1. **Data Integrity Tests:** Verify `pdb-1bj1.json` chain counts (`V, W, L, H, J, K`), residue spans, interface contact counts, and non-fictional provenance metadata.
2. **Component & Fallback Tests (Vitest + RTL):**
   - Play/Pause, Replay, Reset Scene, and Camera Reset controls.
   - Representation switcher (`Ribbon` / `Surface` / `Both`), actor selection, and schematic context badge visibility.
   - Automatic 2D fallback rendering when WebGL is unavailable or `prefers-reduced-motion` is enabled.
   - Educational Signal Balance slider updating bounded state without implying clinical dosing or tumour starvation.
3. **Build, Typecheck, Lint & Browser Verification:** `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, plus live Playwright/browser verification across `1440px`, `768px`, and `390px` viewports with zero console errors.
