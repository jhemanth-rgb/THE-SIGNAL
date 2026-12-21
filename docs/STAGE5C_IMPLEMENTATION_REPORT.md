# THE SIGNAL — Stage 5C Implementation Report

**Stage:** Stage 5C — Targeted Experience Polish  
**Creative Direction Preserved:** *The Architectural Intercept*  
**Reference Audits:** `docs/STAGE5B_EXPERIENCE_EXCELLENCE_AUDIT.md`, `docs/STAGE5B_PRIORITY_IMPROVEMENTS.md`  
**Constraint Verification:** ₹0 / \$0 spend, no new backend dependencies or database, no authentication wall, no commits/pushes/deployments performed.

---

## 1. Files Created & Modified

### New Components Created
- `apps/web/src/components/GlossaryDrawer.tsx` — Keyboard-accessible scientific glossary drawer surfacing all 12 validated terms from `bundle.glossary` (`Plain English` + `Technical` definitions, live search filter, grounded chapter links, clickable `REF-*` source pills, `Escape` closing, and automatic focus restoration).
- `apps/web/src/components/BeforeAfterComparison.tsx` — Side-by-side and single-state qualitative comparison (`State A · VEGF-A Available` vs. `State B · Bound by Bevacizumab`) with custom SVG structural states, actor labeling, and explicit educational boundary disclosures (zero fabricated efficacy/inhibition percentages).
- `apps/web/src/components/KnowledgeCheck.tsx` — Friendly, non-punitive 3-question comprehension check testing VEGF-A biological role, Bevacizumab's extracellular target, and the distinction from direct cancer-cell destruction, complete with immediate explanatory feedback, source badges, and `"Try questions again"` reset.

### Existing Components Updated
- `apps/web/src/components/Molecular1BJ1Viewer.tsx`
  - Adjusted `ANGSTROM_TO_WORLD` (`0.068 → 0.032`) and camera position (`[0, 0.7, 10.6]`, `OrbitControls` `minDistance={4.4}`, `maxDistance={18}`) so the full 1,050-residue `PDB 1BJ1` hexamer remains centered and unclipped during rotation across desktop and mobile viewports.
  - Added `canvasReady` WebGL initialization overlay so visitors see a structured molecular preview placeholder rather than a dark blank frame while Three.js shaders/geometries compile.
  - Responsive container height (`h-[285px] sm:h-[310px] lg:h-[280px] xl:h-[295px] 2xl:h-[330px]`) and single-line truncated autonomous status badge on mobile.
- `apps/web/src/components/Molecular1BJ1Fallback.tsx`
  - Re-centered and scaled 2D orthographic projection (`4.2 → 2.55`) inside the `560×350` viewBox so both symmetric Fab-12 arms fit with clean margin.
- `apps/web/src/components/LivingBiologicalCanvas.tsx`
  - Differentiated **Chapter 01** (`HOMODIMER GEOMETRY` enlarged `Pole A` / `Pole B` inset) from **Chapter 02** (`QUIESCENT ENDOTHELIAL LINING` membrane receiver callout & stronger vessel emphasis).
  - Updated canvas height to `h-[225px] sm:h-[340px] lg:h-[390px]` to preserve natural 1.6:1 proportion on mobile without stretching vertically past the initial fold.
- `apps/web/src/components/PrologueSection.tsx`
  - Compacted mobile vertical rhythm (`py-3`, `h1` `1.72rem`, tighter margins) so the live autonomous `LivingBiologicalCanvas` appears inside the initial `390×844` and `360×800` mobile viewports without interaction.
  - Added optional controlled `isPlaying` prop to synchronize Play/Pause state cleanly with the main split-stage while keeping standalone unit tests compatible.
- `apps/web/src/components/TopNavBar.tsx`
  - Added accessible **`Glossary`** button (`12` terms) on desktop and mobile navigation bars and tightened mobile bar height so initial viewport hero content sits higher.
- `apps/web/src/components/CitationDrawer.tsx`
  - Added `formatCitationText()` and a **"Copy citation"** button using `navigator.clipboard.writeText` (with graceful hidden textarea fallback) and `aria-live="polite"` copy confirmation.
- `apps/web/src/components/SpecimenStage.tsx`
  - Replaced `"2D Projection"` ambiguity with explicit symmetric **"Switch to 2D"** / **"Switch to 3D"** buttons (and crisp `"2D Structural Projection"` label when reduced-motion/WebGL forces 2D).
  - Compacted Stage 04 padding and annotation layout so controls, actor buttons (`Interface (<4.5 Å)`), and the **Fab-12 vs. Full IgG1 & Sequence Composition** explanation (explicitly clarifying Presta et al., 1997 ~93% human / ~7% murine *sequence* composition vs. `PDB 1BJ1` geometry) fit cleanly on desktop viewports.
  - Added `IntersectionObserver` (`rootMargin: "320px 0px"`) gating for mobile `compact` stages so off-screen chapters render lightweight optical standby placeholders until scrolled near the viewport.
  - Updated Chapter 05 Signal Balance labels to remove percentage/inhibition implications (`Illustrative Antibody Model Input: X / 100`, conceptual indices only, explicit non-efficacy disclaimer) and added Chapter 03 keyboard `1`/`2`/`3` phase selection.
- `apps/web/src/components/EditorialShell.tsx`
  - Wired `GlossaryDrawer`, unified `isPlaying` playback across Prologue and Split-Stage, collapsed technical `Verified Scientific Claims` cards behind `"Supporting Scientific Detail (N)"` in `Plain English` mode (while expanding automatically in `Deep Science` and keeping clinical boundaries/guardrails always visible), integrated `<BeforeAfterComparison />`, `<KnowledgeCheck />`, **"In 30 Seconds: The Architectural Intercept at a Glance"**, and Epilogue source-type filters (`All (14)`, `Regulatory (3)`, `Peer-Reviewed (11)`).
- `apps/web/src/components/EditorialShell.test.tsx` & `apps/web/src/components/SpecimenStage.test.tsx`
  - Expanded frontend tests from `17` to **`22` verified tests** covering glossary interactions, citation filtering/copying, Plain English vs. Deep Science claim disclosure, Chapter 05 Before/After comparison, Knowledge Check feedback/retry, and Chapter 04 sequence composition guardrails.

---

## 2. Scientific & Accessibility Decisions

- **Sequence Composition Guardrail (`~93% Human / ~7% Murine`):** Verified against `REF-PRESTA-1997` that the ~93%/7% metric reflects human IgG1 framework/Fc vs. murine CDR amino-acid sequence proportions across full-length CHO-expressed IgG1. Rather than inventing a visual cut line on the crystallized Fab-12 arms of `PDB 1BJ1` (which lack the Fc region), the Stage 04 annotation explains this distinction plainly in text alongside verified `< 4.5 Å` interface contacts.
- **No Arbitrary Efficacy Numbers in Chapter 05:** Replaced `0% / 50% / 90%` saturation phrasing with `State A: VEGF-A Available (0)` through `State B: High Intercept Input (90)` on a explicitly labeled `0–100` conceptual model scale, paired with the qualitative `BeforeAfterComparison` component.
- **Focus & Reduced-Motion Integrity:** Both `GlossaryDrawer` and `CitationDrawer` capture active focus before opening, dismiss on `Escape`, and restore focus to the triggering button; `"Motion: Auto / Reduced"` and `prefers-reduced-motion: reduce` render static/2D views identically with full narrative clarity.

---

## 3. Known Limitations Remaining

1. At `1280×800` desktop height, all Stage 04 interactive controls (`y=570..598px`) and the full annotation/composition card (`y=606..795.21px`) sit inside the `800px` viewport, while the sticky outer card's bottom `12.21px` padding/border extends to `y=812.21px` (fully visible on `1440×900` where card bottom is `776.21px`).
2. `npm run lint` passes with 0 warnings/errors and displays the standard Next.js 15 deprecation notice regarding `next lint` migration for Next.js 16.
3. Live cross-origin Vercel ↔ Railway `live_api` hydration and external production Lighthouse scoring remain deferred to the live deployment stage once authorized.
