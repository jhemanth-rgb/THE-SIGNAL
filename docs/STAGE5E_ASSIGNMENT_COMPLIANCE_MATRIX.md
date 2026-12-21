# THE SIGNAL — Stage 5E Studio 5b Assignment Compliance Matrix

**Standard:** Original Studio 5b Assignment Criteria + Project Non-Negotiable Constraints  
**Verification Basis:** Direct codebase inspection, `pytest` (`25/25`), `vitest` (`27/27`), `tsc --noEmit`, `next lint`, `next build`, live cross-viewport inspection (`http://127.0.0.1:3100`), and workspace file scan (`2026-12-21`).

---

## 1. Core Studio 5b Content Requirements

| Assignment Requirement | Where Implemented in THE SIGNAL | Verification Evidence | Status | Gap / Recommended Fix |
|---|---|---|---|---|
| **1. What the molecule is (type & molecular structure/form)** | `chapters.json` (`ch-01`, `ch-04`), `VegfaMolecularPortrait.tsx`, `Molecular1BJ1Viewer.tsx`, `GlossaryDrawer.tsx` | Explained as a humanized monoclonal IgG1 antibody targeting VEGF-A (`93% human / 7% murine` sequence composition clarified explicitly; PDB `1BJ1` Fab-12 + VEGF-A V/W homodimer rendered interactively in 3D and 2D). | **PASS** | Minor polish: gloss `Cα`, `2.40 Å`, `~149 kDa`, `CHO/E. coli` only inside `Deep Science` rather than default `Plain English` specimen notes. |
| **2. What it treats (explained simply)** | `indications.json`, `ClinicalRealitySection.tsx` (9 indication cards + filters) | Distinguishes 7 current FDA-approved cancer settings (`BLA 125085`, `Sec. 1.1 rev. 09/2022`), 1 withdrawn 2011 breast cancer indication, and 1 physiological context card; filterable cleanly in browser. | **PARTIAL** | Terms like `mCRC`, `non-squamous NSCLC`, `mRCC`, `HCC`, `unresectable`, and `HER2-Negative` lack plain-English parenthetical explanations on the card titles/summaries. |
| **3. How it works in the body** | Prologue + Chapters `01–05` (`PrologueTissueEnvironment`, `VegfaMolecularPortrait`, `EndothelialMembraneScene`, `IntracellularCascadeScene`, `Molecular1BJ1Viewer`, `BeforeAfterComparison`) | Traces hypoxia → VEGF-A release → VEGFR-2 endothelial binding → intracellular activation → Bevacizumab steric intercept → reduced angiogenic drive; anti-misrepresentation boundaries enforced (`does not kill cancer cells`, `does not guarantee starvation`). | **PARTIAL** | Narrative and mechanism are accurate, but Ch. 03 displays `P-Tyr1175`, `P-Tyr1054/59`, `P-Tyr951`, `PLCγ → DAG / PKC`, `TSAd / Src`, `eNOS / NO · Ca²⁺` in default `Plain English` mode. |
| **4. How it is taken** | `ClinicalRealitySection.tsx` (Step-Down IV Infusion Schedule + Surgical Hold SVG) | Intravenous infusion schedule accurately shown (`90 min` first → `60 min` if tolerated → `30 min` maintenance), plus `≥ 28-day` perioperative surgical hold (`Mean t½ ~20 days`) and FDA Boxed Warnings. | **PASS** | Add concise lay parentheticals next to `GI perforation`, `wound dehiscence`, and `hemoptysis` in the warnings panel. |
| **5. One or two additional insights** | `ClinicalRealitySection.tsx` (*Withdrawn 2011 Breast Cancer History* + *Vascular Normalization Boundary*), `EditorialShell.tsx` (*Discovery Chronology 1971–2020*) | Includes 1971 Folkman hypothesis → 2004 FDA approval → 2011 accelerated-approval revocation (`REF-FDA-2011`) plus Jain's transient vascular-normalization hypothesis as non-universal scientific context. | **PASS** | Strong differentiator; clearly separated from established FDA label facts. |

---

## 2. Audience, Evaluation Criteria & Technical Constraints

| Criterion / Rule | Implementation Evidence | Observed Test / Browser Proof | Status | Gap / Recommended Fix |
|---|---|---|---|---|
| **Audience: Non-science employees (2–3 min comprehension without Deep Science)** | Default `Plain English` mode, `GlossaryDrawer` (`12` terms), *In 30 Seconds* summary, `KnowledgeCheck` (3 Qs) | Core flow works without opening `Deep Science`; Glossary drawer filters & toggles cleanly; Q1–Q3 interactive quiz provides immediate explanatory feedback. | **PARTIAL** | Add Level-1 plain labels to Ch. 03 canvas nodes, add inline clickable glossary links on scientific words in narrative prose, and trim overlapping Ch. 05 / Epilogue repetition. |
| **Scientific accuracy & citation traceability** | `apps/api` validation engine + `citations.json` (`14` sources) + `CitationDrawer` | `25/25` pytest pass (including 5 overclaim rejection rules); Epilogue filters `Regulatory (3)` vs `Peer-Reviewed (11)`; `Copy citation` verified live. | **PASS** | None — exemplary provenance discipline. |
| **Visual clarity, hierarchy & originality (*The Architectural Intercept*)** | Custom Tailwind + editorial SVG/canvas/R3F stages across 8 distinct scales | Distinct visuals observed from Prologue through Epilogue at `1440×900`, `1280×800`, `768×1024`, `390×844`, `360×800` with zero overflow. | **PASS** | Consider hiding or collapsing the secondary Ch. 05 numeric slider behind an optional "Explore Conceptual Model" toggle so `Before & After` leads cleanly. |
| **Autonomous cinematic opening (no click needed)** | `PrologueTissueEnvironment.tsx`, `SpecimenStage.tsx` | Verified `LIVE · AUTO-PLAYING` capillary/oxygen animation at `y=0` on fresh `1440×900` load with zero clicks; `SpecimenStage.test.tsx` asserts auto-start. | **PASS** | Visually verify OS-level `prefers-reduced-motion: reduce` on a standard browser outside the sandbox runtime before final deployment. |
| **Public access without sign-in + ₹0/$0 offline resilience** | No auth middleware; static `snapshot.v1.json` (`8368fd7608a8`); `vercel.json` + `Dockerfile` + `railway.toml` | Rendered completely offline from `127.0.0.1:8000` (`0` failed requests out of `43`, `0` console errors); public landing renders immediately with zero sign-in prompts. | **PASS** | Production `npm audit --omit=dev` shows 3 transitive advisories (`postcss` [high] via `next`, `sharp` [high], `next` [moderate]; `0` critical); document/review before deploy. |
| **Accessibility & mobile usability (WCAG 2.2 AA target)** | Semantic landmarks, keyboard focus rings, `Escape` focus return, Ch. 02 arrow keys, responsive grid | `0` horizontal overflow on `390×844` and `360×800`; Ch. 04 canvas `328×283` px on `390×844`; Escape restores focus to `Glossary12`. | **PARTIAL** | Live `page.emulateMedia()` reduced-motion failed in sandbox webview; run a manual Mac OS *Reduce Motion* check + screen-reader pass before claiming readiness. |

---

## 3. Studio 5b Non-Web Submission Deliverables (Workspace Scan)

Searched the workspace root recursively for `*.pdf`, `*process*`, `*ai*use*`, and `*disclosure*`:

| Required Submission Item | Presence in Workspace | Status | Action Needed |
|---|---|---|---|
| **Interactive Website (`THE SIGNAL`)** | Present in `apps/web` + `apps/api` | **PASS (needs minor polish)** | Apply low-risk copy/glossary refinements in `STAGE5E_RECOMMENDED_FINAL_REFINEMENTS.md`. |
| **One-Page Process Note (PDF)** | **Absent (`0` project files found)** | **FAIL (Missing Deliverable)** | Write a concise 1-page PDF documenting concept evolution (*The Architectural Intercept*), scientific verification workflow, structural constraints (`PDB 1BJ1`), and user-comprehension design choices. |
| **AI-Use Statement** | **Absent (`0` project files found)** | **FAIL (Missing Deliverable)** | Write a transparent disclosure stating how Antigravity / AI tooling assisted engineering, code verification, and structuring while human author/regulatory sources governed scientific accuracy. |
