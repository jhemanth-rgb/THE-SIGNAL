# THE SIGNAL — Stage 5E Recommended Final Refinements

**Principle:** Do **not** redesign the visual system, alter protected Chapter 04 (`Molecular1BJ1Viewer.tsx`, `Molecular1BJ1Fallback.tsx`, `pdb-1bj1.json`, `pdb1bj1.ts`), introduce new heavy features, or soften scientific accuracy. Apply only focused, high-leverage improvements that directly bridge non-science comprehension and complete Studio 5b submission requirements.

---

## Priority 0 — Required for Studio 5b Assignment Submission (Non-Code)

### R1. Author the Missing One-Page Process Note PDF
- **Problem:** Recursive scan confirmed zero process-note or `.pdf` files exist in the repository.
- **Action:** Create a crisp, one-page PDF (e.g., exported to `docs/THE_SIGNAL_Process_Note.pdf` or submission folder) summarizing:
  1. Audience goal (translating Bevacizumab for non-science employees in 2–3 minutes without clinical exaggeration).
  2. Visual & structural choices (*The Architectural Intercept*, scale progression across 8 chapters, `PDB 1BJ1` Fab-12 vs. full IgG1 honesty boundary).
  3. Engineering & provenance safeguards (deterministic Stage 1 snapshot fallback, negative anti-misrepresentation checks, open no-sign-in architecture).
- **Effort:** Low (`~30–45 min`). **Scientific/Technical Risk:** Zero.

### R2. Author the Missing AI-Use Disclosure Statement
- **Problem:** No AI-use statement exists in the workspace.
- **Action:** Include a clear disclosure section (within the process note or dedicated submission text/markdown file) accurately stating how AI coding/audit tools were used alongside verified primary sources (`BLA 125085` DailyMed prescribing information, `RCSB PDB 1BJ1`, peer-reviewed literature) and independent human checks.
- **Effort:** Low (`~15 min`). **Scientific/Technical Risk:** Zero.

---

## Priority 1 — High-Impact Non-Science Clarity Improvements (Small, Low-Risk Edits)

### R3. Enforce Level-1 Plain Labels on Chapter 03 Canvas Nodes (`Plain English` Mode)
- **Problem:** `IntracellularCascadeScene.tsx` currently displays `P-Tyr1175`, `P-Tyr1054/59`, `P-Tyr951`, `PLCγ → DAG / PKC`, `MAPK / ERK`, `PI3K / PIP3`, `Akt (PKB)`, `TSAd / Src`, and `eNOS / NO · Ca²⁺` in default `Plain English` mode.
- **Refinement:**
  - In `Plain English` (`readingDepth === "plain"`), label the primary intracellular switch and three branches using human functional phrasing (e.g., *"Docking sites switch ON"*, *"Grow & divide signal"*, *"Cell survival signal"*, *"Vessel leakiness signal"*), with technical abbreviations (`PLCγ–ERK`, `PI3K–Akt`, `TSAd/Src–eNOS`, `P-Tyr1175`) tucked cleanly underneath when `Deep Science` is active.
- **Target File:** `apps/web/src/components/IntracellularCascadeScene.tsx` (already supports `readingDepth`).
- **Expected Impact:** Eliminates the single steepest jargon spike in the entire walkthrough for HR/Marketing/Finance visitors.

### R4. Add Plain-English Parenthetical Glosses in Chapter 06 Indications & Warnings
- **Problem:** Chapter 06 uses medical shorthand (`mCRC`, `NSCLC`, `mRCC`, `HCC`, `unresectable`, `hemoptysis`, `GI perforation`, `wound dehiscence`) without plain-English phrasing in the primary view.
- **Refinement:**
  - Add concise non-specialist parenthetical explanations cleanly in `Plain English` mode (e.g., *"bowel-wall tear (GI perforation)"*, *"delayed surgical incision healing (wound dehiscence)"*, *"coughing up blood (hemoptysis)"*, plus full plain cancer names leading acronyms like *"Advanced colorectal cancer (mCRC)"*).
- **Target Files:** `apps/api/app/data/indications.json` (plus `npm run sync:snapshot`) and `apps/web/src/components/ClinicalRealitySection.tsx`.
- **Expected Impact:** Makes the clinical and safety section genuinely accessible to Operations and HR readers without weakening FDA label precision.

### R5. Add Inline Clickable Glossary Links on Key Terms Inside Chapter Prose
- **Problem:** Readers must notice the top-right `Glossary` button or scroll to the Epilogue to inspect the 12 dual-level glossary definitions (`GlossaryDrawer`).
- **Refinement:**
  - Allow clicking highlighted scientific terms in chapter prose (e.g., `VEGF-A`, `homodimer`, `endothelial`, `angiogenesis`, `monoclonal antibody`, `hypoxia`) to open `GlossaryDrawer` directly filtered/scrolled to that term, while preserving `Escape` focus return.
- **Target Files:** `apps/web/src/components/EditorialShell.tsx`, `apps/web/src/components/GlossaryDrawer.tsx`.
- **Expected Impact:** Lets curious non-science readers clarify unfamiliar words in one tap without interrupting reading flow.

---

## Priority 2 — Optional Polish & Pre-Release Verification

### R6. Reduce Middle-to-Late Conceptual Repetition (Ch. 05 & Epilogue)
- **Problem:** The *VEGF-A Available vs. Intercepted* comparison appears in Ch. 04's `Live Vessel Intercept` tab, Ch. 05's interactive `0–100` slider presets, and Ch. 05's `Before & After` panel; the Epilogue repeats the core conclusion across three back-to-back blocks (*What Remains* + 3 pillars → *In 30 Seconds* → *Check Your Understanding*).
- **Refinement:**
  - Keep Ch. 05's side-by-side `Before & After` visual as the primary hero visual for Chapter 05, and place the conceptual `0–100` `Illustrative Antibody Model Input` slider in a secondary tab or collapsible *"Explore Conceptual Balance"* drawer so non-science visitors aren't confronted with two competing comparative boxes at once.
  - Slightly tighten the Epilogue's *What Remains* vs. *In 30 Seconds* phrasing so each serves a distinct role (emotional takeaway vs. 5-step checkpoint).
- **Expected Impact:** Improves 2–3 minute pacing without removing any educational functionality.

### R7. Tidy Remaining Technical Tags in Prologue & Chapter 01/04 Plain Labels
- **Problem:** Prologue canvas caption uses `HIF-1α STABILIZED → VEGFA GENE INDUCTION`, Chapter 01 shows `188 Cα · 2.40 Å · ECM` in primary labels, and Chapter 04's actor selector box shows `~149 kDa`, `CHO-expressed`, `E. coli-expressed`, and `Gln79–Ile91` alongside plain text.
- **Refinement:** Surface lay equivalents in `Plain English` (e.g., *"low-oxygen sensor turns on the VEGF-A distress signal"*, *"experimental protein map (PDB 1BJ1)"*) and reveal `Cα`, `2.40 Å`, `kDa`, and `Gln79–Ile91` when `Deep Science` is selected. Note: Keep all structural disclaimers (`Fab-12 vs. Full IgG1` and `93%/7% sequence-only`) untouched in protected Chapter 04 viewers unless adjusted safely at caption level outside protected PDB files.

### R8. Run One Live OS-Level `prefers-reduced-motion` Check Before Deployment
- **Problem:** Sandbox runtime could not emulate `prefers-reduced-motion: reduce` via `page.emulateMedia()`.
- **Refinement:** Toggle macOS **Reduce Motion** locally in Chrome/Safari against `next start` once before deployment and verify Prologue and Chapters 01–05 open in a crisp static resting composition with zero unexpected animation.
