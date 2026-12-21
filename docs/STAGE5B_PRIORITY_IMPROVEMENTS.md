# THE SIGNAL — Stage 5B: Priority Improvements & Next Stage Plan

**Document Purpose:** Actionable, prioritized backlog produced from the Stage 5B Experience Excellence Audit (`STAGE5B_EXPERIENCE_EXPERIENCE_AUDIT` baseline `97538de`).  
**Guardrail:** Zero code or content changes were made in Stage 5B. All items preserve *The Architectural Intercept* aesthetic, ₹0/\$0 budget, public no-sign-in access, and Stage 1–4 scientific provenance.

---

## 1. Opportunity Analysis (All 7 Strategic Candidates Evaluated)

### Opportunity 1: Clear Before / After VEGF-A Signalling Comparison
- **Problem Solved:** Visitors currently understand "unblocked signalling" (Ch. 03) and "intercepted signalling" (Ch. 04–05) sequentially, but must scrub a slider or scroll back and forth to mentally compare the before and after states.
- **Why It Improves Experience:** A single-click **Side-by-Side / Split Comparison (`Untreated VEGF-A Excess` vs. `Bevacizumab Intercept`)** at the opening of Chapter 05 (or toggleable overlay) lets a non-scientist grasp the entire mechanism—free dimer bridging VEGFR-2 vs. capped dimer deflecting off quieted VEGFR-2—within 5 seconds.
- **Complexity:** Low–Medium (reuses existing `LivingBiologicalCanvas` / SVG dual-state renderer + synchronized comparative callouts).
- **Scientific / Technical Risks:** Must label the comparison explicitly as conceptual and avoid implying 100% blockade or guaranteed starvation (`Free VEGF-A` remains `>0%`).
- **Expected User Impact:** **Very High** — dramatically improves 2–3 minute non-scientist comprehension.

### Opportunity 2: Improved Molecular Binding-Interface Exploration (`PDB 1BJ1`)
- **Problem Solved:**
  1. Stage 04's sticky card overflows `1440×900` height, clipping bottom actor buttons (`Interface (<4.5 Å)`).
  2. Default camera (`z = 7.6`, `ANGSTROM_TO_WORLD = 0.068`, live screenshot `final_step_53.png`) crops the right Fab-12 arm on rotation.
  3. Dynamic WebGL chunk shows ~1–1.5s dark box during initialization, and `Switch to 2D` relabels ambiguously as `2D Projection`.
  4. Documented `chapters.json` controls—**`93% Human / 7% Murine CDR` highlighting** and **`Docked vs. Unbound` steric comparison**—are not present in the 3D/2D viewer.
- **Why It Improves Experience:** Pulling the camera cleanly back (`z ~ 9.6` or scale `~0.054`), compacting Stage 04 controls to fit within `< 780px` desktop height, keeping `2D`/`3D` labeling symmetrical (`Switch to 2D` / `Switch to 3D`), showing an optical coordinate skeleton placeholder while Three.js loads, and exposing a grounded **93% Human Frame vs. ~7% Murine CDR Tips** highlight directly brings the molecular engineering story to life.
- **Complexity:** Medium (`Molecular1BJ1Viewer.tsx`, `Molecular1BJ1Fallback.tsx`, `SpecimenStage.tsx`).
- **Scientific / Technical Risks:** CDR vs. framework residue highlighting must follow verified Kabat/IMGT numbering from `1BJ1` / Presta 1997 rather than guessing random residues; if residue-level CDR ranges aren't hardcoded from verified PDB annotations, label the highlighted `<4.5 Å` paratope loop contact residues accurately as the murine-derived binding loop region.
- **Expected User Impact:** **Very High** — eliminates the biggest live UX/visual flaw observed in Stage 5B.

### Opportunity 3: Refined Plain-English & Deep-Science Explanation Modes
- **Problem Solved:** Switching `Plain English` ↔ `Deep Science` swaps the narrative paragraph cleanly, yet dense biochemical claim boxes (`trans-autophosphorylation`, `PLCgamma/ERK`, `E. coli-expressed`) appear identically in both modes, slightly overwhelming non-science readers.
- **Why It Improves Experience:** Keeping *Verified Scientific Claims* collapsed behind a concise `"Evidence & Claims (X sources)"` accordion by default in `Plain English` mode (while expanding automatically in `Deep Science` mode) makes the story effortless for non-scientists while preserving 1-click auditability and `Deep Science` depth.
- **Complexity:** Low (`EditorialShell.tsx`).
- **Scientific / Technical Risks:** Low — ensure claims and citation pills remain keyboard-accessible and never hidden in a way that suggests obscured provenance (`REF-*` pills can stay visible inline).
- **Expected User Impact:** **High** — cuts reading friction and vertical page bloat significantly.

### Opportunity 4: Interactive Knowledge Check with Explanatory Feedback
- **Problem Solved:** Visitors finish the narrative without testing whether they retained the critical distinctions (e.g., Does Bevacizumab kill cancer cells? Does it bind VEGFR-2 or free VEGF-A? Why pause 28 days around surgery?).
- **Why It Improves Experience:** A compact 3–4 question **Mechanism & Misconception Check** between Chapter 06 and the Epilogue transforms passive reading into active mastery—especially when every answer (right or wrong) gives constructive, citation-linked feedback.
- **Complexity:** Low–Medium (self-contained accessible client component backed by Stage 1 claims/guardrails; no database or sign-in needed).
- **Scientific / Technical Risks:** Low — questions and explanations must strictly match verified Stage 1 claims and `citations.json` without introducing clinical advice.
- **Expected User Impact:** **High** — directly validates the 2–3 minute non-scientist learning goal.

### Opportunity 5: Memorable Editorial Transitions, Chapter Continuity & Mobile Performance
- **Problem Solved:**
  1. `scrollProgress` barely moves the canvas (no real physiological interpolation across Ch. 01–05, and Ch. 01/02 look nearly identical by default).
  2. Prologue and Split-Stage have separate Play/Pause states.
  3. Mobile (`390px`) stretches to `21,929px` with `7` mounted canvases, and pushes the Prologue living canvas below the fold behind a `116px` header + full intro block.
- **Why It Improves Experience:**
  - Making Ch. 01 emphasize isolated VEGF-A homodimer & isoform trail, Ch. 02 spotlight endothelial VEGFR-2 vs. VEGFR-1, and smoothing `scrollProgress` visual cues creates genuine cinematic continuity.
  - Compacting Prologue mobile spacing so the top edge of the living canvas peeks above the fold on `390×844` makes the very first mobile screen visibly alive.
  - Deferring/virtualizing or collapsing off-chapter mobile canvases (`SpecimenStage compact`) avoids mounting 7 live canvases on mobile phones.
- **Complexity:** Medium (`PrologueSection.tsx`, `LivingBiologicalCanvas.tsx`, `EditorialShell.tsx`).
- **Scientific / Technical Risks:** Medium — verify autonomous initial motion remains visible on desktop and mobile with zero clicks, and `prefers-reduced-motion` stays intact.
- **Expected User Impact:** **Very High** — turns discrete chapters into a single continuous scientific film on desktop and mobile.

### Opportunity 6: Powerful Final Scientific Takeaway
- **Problem Solved:** After 7 chapters of dense mechanism and regulatory evidence, the Epilogue jumps straight into historical dates and a 14-item ledger.
- **Why It Improves Experience:** Opening the Epilogue (or closing Chapter 06 → Epilogue transition) with a crisp **"In 30 Seconds: The Architectural Intercept"** 3-beat synthesis (*1. The Alarm: Hypoxia triggers VEGF-A* → *2. The Intercept: Bevacizumab caps VEGF-A outside cells* → *3. The Reality: Slows vessel sprouting & supports partner drugs, not a solo cure*) cements lasting recall before the provenance archive.
- **Complexity:** Low (`EditorialShell.tsx`, purely additive synthesis block anchored to existing chapter claims).
- **Scientific / Technical Risks:** Low — must preserve exact non-overclaim wording.
- **Expected User Impact:** **High** — gives portfolio reviewers and non-scientists a sharp, memorable closing punch.

### Opportunity 7: Citations & Glossary Exploration (`glossary.json` Activation)
- **Problem Solved:** `apps/api/app/data/glossary.json` holds **12 verified dual-level terms** (`plain_definition` + `technical_definition` + `citation_ids`) that are loaded into `SignalContentBundle.glossary` and tested in `content.test.ts` — yet **never rendered anywhere in the UI**. Also, the Epilogue ledger lacks the source-type filter (`Regulatory` vs `Peer-Reviewed`) and "Copy citation" button promised in `chapters.json`.
- **Why It Improves Experience:** Surfacing a clean **"Scientific Glossary (12 Terms)"** drawer (accessible from `TopNavBar` / Epilogue and synchronized with the `Plain English` / `Deep Science` toggle!) plus source-type filter & Copy Citation in `CitationDrawer` immediately puts existing verified backend assets to work for non-science employees.
- **Complexity:** Low (`GlossaryDrawer.tsx` + `TopNavBar.tsx` + `CitationDrawer.tsx`).
- **Scientific / Technical Risks:** None — consumes data already verified by `provenance.py`.
- **Expected User Impact:** **High** — unlocks immediate plain-English help for unfamiliar terms anywhere in the experience.

---

## 2. Prioritized Roadmap (P0 / P1 / P2) & Acceptance Criteria

### Priority P0 — Fix Before Public Deployment (High Impact, Clear Friction)

| ID | Improvement | Exact Scope | Measurable Acceptance Criteria |
|---|---|---|---|
| **P0-1** | **Fix Stage 04 3D Framing, Viewport Fit & Loading State** | `Molecular1BJ1Viewer.tsx`, `SpecimenStage.tsx` | 1. Full `1BJ1` hexamer (`V/W`, `L/H`, `J/K`) stays completely inside the 3D frame across full 360° rotation at `1440×900` and `390×844`.<br>2. Entire Stage 04 sticky card (header → canvas → actor buttons → annotation) fits within `≤ 790px` on `1440×900` with zero clipping of `Interface (<4.5 Å)`.<br>3. `Switch to 2D` toggles cleanly to `Switch to 3D`; no dark unstyled empty box during dynamic load (`Molecular1BJ1Fallback` skeleton/preview renders cleanly).<br>4. Expose `Paratope / CDR Contact Highlight` and `93% Human / 7% Murine` provenance explanation inside the 3D/2D viewer. |
| **P0-2** | **Activate Unused `glossary.json` (12 Terms) + Ledger Polish** | New `GlossaryDrawer.tsx`, `TopNavBar.tsx`, `EditorialShell.tsx`, `CitationDrawer.tsx` | 1. Accessible `"Glossary"` trigger in `TopNavBar` (and/or Epilogue) opens a keyboard-trapped drawer rendering all `12` validated `bundle.glossary` terms.<br>2. Definitions adapt automatically to `Plain English` (`plain_definition`) vs `Deep Science` (`technical_definition`) and link clickable `REF-*` badges into `CitationDrawer`.<br>3. Epilogue ledger adds source-type filter pills (`All`, `Regulatory`, `Peer-Reviewed`) and `CitationDrawer` adds a one-click `"Copy citation"` button with accessible confirmation. |
| **P0-3** | **Mobile Above-the-Fold Living Canvas & Canvas Count Optimization** | `PrologueSection.tsx`, `EditorialShell.tsx`, `LivingBiologicalCanvas.tsx` | 1. On `390×844` fresh load (0 clicks), at least the upper portion of the animated Prologue `LivingBiologicalCanvas` is visible inside the initial `844px` viewport.<br>2. Chapter 04 3D canvas reclaims horizontal padding on `< 640px` (`≥ 320px` wide) and prevents overlay pills wrapping into awkward multi-line blocks.<br>3. Off-screen mobile chapter stages only mount WebGL/active canvas rendering when near the viewport (eliminating `7` simultaneous active/idle canvases in mobile DOM). |

### Priority P1 — High-Impact Polish for Portfolio Distinction

| ID | Improvement | Exact Scope | Measurable Acceptance Criteria |
|---|---|---|---|
| **P1-1** | **Instant Before / After VEGF-A Signalling Comparison (Ch. 05)** | `SpecimenStage.tsx`, `LivingBiologicalCanvas.tsx` | 1. Chapter 05 offers a one-click **`Compare: Unblocked (0%) vs. Intercepted (75%)`** side-by-side or split view alongside the continuous `0–100%` slider.<br>2. Clearly contrasts active dimer bridging + leaky sprouts against capped VEGF-A deflection + vessel tightening, explicitly noting residual activity (`> 0%`) and educational scope. |
| **P1-2** | **Plain-English Claim Collapse & Chapter Visual Differentiation** | `EditorialShell.tsx`, `LivingBiologicalCanvas.tsx` | 1. In `Plain English` mode, per-chapter `Verified Scientific Claims` boxes collapse cleanly behind a `"Sources & Verified Claims (N)"` disclosure toggle (staying expanded by default in `Deep Science`), reducing visual noise for non-scientists.<br>2. Chapter 01 default canvas differentiates VEGF-A dimer polarity & isoform matrix diffusion from Chapter 02's quiet endothelial receptor wall, with continuous `scrollProgress` blending between chapters. |
| **P1-3** | **30-Second Final Takeaway + 3-Question Knowledge Check** | `EditorialShell.tsx`, new `KnowledgeCheck.tsx` | 1. Interactive 3-question check placed cleanly after Chapter 06 / entering Epilogue covering: (a) extracellular VEGF-A target vs. cancer-cell killing, (b) why combination + `≥28-day` surgery hold apply, (c) vascular normalization as transient rather than guaranteed starvation.<br>2. Immediate plain-English feedback + clickable `REF-*` source on every option, followed by a concise `"In 30 Seconds"` closing synthesis above the chronology & ledger. |

### Priority P2 — Technical Hygiene & Nice-to-Have Refinements

| ID | Improvement | Exact Scope | Measurable Acceptance Criteria |
|---|---|---|---|
| **P2-1** | **Unify Play/Pause + Wire Remaining Keyboard Shortcuts** | `EditorialShell.tsx`, `SpecimenStage.tsx` | 1. Optional shared global playback state (or clear per-stage indicator) + `1`/`2`/`3` key shortcuts when Chapter 03 stage has focus and `ArrowLeft`/`ArrowRight` roving focus on Chapter 02 receptor selector.<br>2. Anchor scroll offset ensures chapter tags never kiss the bottom of the `64px` sticky header. |
| **P2-2** | **Single Source of Truth for Signal-Balance Simulation** | `SpecimenStage.tsx` / `apps/api/app/services/registry.py` | Document shared constants/coefficients explicitly via unit test asserting identical outputs between Python `evaluate_signal_balance` and TypeScript `computeSignalBalance` (preventing drift). |
| **P2-3** | **Build Tooling Hygiene (`next lint` migration & remaining `npm audit` review)** | `apps/web/package.json` | Address Next 15 `next lint` deprecation before any future Next 16 path, and verify `sharp`/`postcss` `npm audit --omit=dev` status at Stage 6 deploy verification. |

---

## 3. Recommended Next Implementation Stage

**Recommended Stage 5C — Targeted Experience Polish (`P0` + `P1`, Focused & Bounded):**  
Rather than a broad redesign, execute a disciplined **1-stage polish sprint** tackling strictly **P0-1, P0-2, P0-3, P1-1, P1-2, and P1-3** (with no backend schema breaking changes, no new paid dependencies, and strict re-verification of all 25 backend tests, 17+ frontend tests, and live desktop/mobile screenshots), then proceed immediately to **Stage 6: Production Deployment on Vercel + Railway**.
