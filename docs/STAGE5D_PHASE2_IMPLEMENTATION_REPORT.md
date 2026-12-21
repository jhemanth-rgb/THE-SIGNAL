# THE SIGNAL — Stage 5D Phase 2 Implementation Report
## Endothelial Membrane Landscape (Chapter 02) & Intracellular Signalling Cascade (Chapter 03)

**Stage:** Stage 5D — Phase 2 (`docs/STAGE5D_CINEMATIC_VISUAL_BLUEPRINT.md`)  
**Status:** Complete & Verified (Ready for User Review)  
**Safeguards:** Zero commits, zero pushes, zero deployments, zero backend/dataset changes, zero paid dependencies, Chapter 04 preserved untouched, and Phase 1 environments preserved.

---

## 1. Exact Files Created & Modified in Phase 2

### Created
- `apps/web/src/components/EndothelialMembraneScene.tsx` — Chapter 02 cellular-scale cutaway displaying an undulating phospholipid bilayer (`EXTRACELLULAR FLUID · LIGAND RECOGNITION ZONE` vs. `PHOSPHOLIPID BILAYER` vs. `INTRACELLULAR CYTOPLASM`), articulating transmembrane **VEGFR-2 (KDR)** monomers (`D1–D7` loops with highlighted `D2–D3` binding pockets and resting split intracellular kinase lobes) alongside **VEGFR-1 (Flt-1)** regulatory modulators (`WEAK KINASE` tail + soluble `sFlt-1` sink context), individual VEGF-A ligand recognition interactions, `Both Receptors` / `VEGFR-2 (KDR)` / `VEGFR-1 (Flt-1)` button + `ArrowLeft`/`ArrowRight` selection, and explicit schematic + non-binding boundary disclosures (*Bevacizumab binds VEGF-A, never VEGFR-1/2*).
- `apps/web/src/components/IntracellularCascadeScene.tsx` — Chapter 03 cytoplasmic biochemical network placing visitors inside the endothelial cell beneath a bridged `VEGF-A–VEGFR-2 KINASE DIMER`, separating phosphorylation at **`P-Tyr1175`**, **`P-Tyr1054/59`**, and **`P-Tyr951`** into three concurrent non-linear pathways: **`PLCγ → DAG/PKC → MAPK/ERK`** (*Cell Proliferation*), **`PI3K/PIP3 → Akt (PKB)`** (*Cell Survival*), and **`TSAd/Src → eNOS/NO·Ca²⁺`** (*Permeability & Sprout*), with pathway branch isolation buttons (`All 3 Branches`, `PLCγ–ERK (Multiply)`, `PI3K–Akt (Survive)`, `Src / eNOS (Leak)`), phase progression (`1. Bridge`, `2. Phosphorylate`, `3. Sprout & Leak`), `Plain English` vs. `Deep Science` progressive detail, and explicit non-quantitative / context-dependent disclaimers.

### Modified
- `apps/web/src/components/SpecimenStage.tsx` — Added non-blocking `STAGE_SCALE_LABELS` progression header (`~10 nm Context` → `Endothelial Surface Cutaway` → `Intracellular Cytoplasm` → `2.40 Å Crystal Complex` → `Extravascular Signalling Consequence`), routed `chapter-02` → `<EndothelialMembraneScene />` and `chapter-03` → `<IntracellularCascadeScene />`, removed redundant Chapter 02 legacy receptor toolbar buttons, and passed `readingDepth` cleanly.
- `apps/web/src/components/EditorialShell.tsx` — Forwarded `readingDepth` to mobile and desktop `<SpecimenStage />` instances so Chapter 03 pathway annotations switch synchronously with the site's `Plain English` / `Deep Science` toggle.
- `apps/web/src/components/SpecimenStage.test.tsx` — Added Phase 2 component tests covering `EndothelialMembraneScene` receptor selection + `ArrowRight` keyboard cycling and `IntracellularCascadeScene` 3-branch selection + `readingDepth="deep"` progressive annotation reveal (`10` tests in `SpecimenStage.test.tsx`).

---

## 2. Protected Chapter 04 & Phase 1 Preservation

- **Protected Chapter 04 Files Untouched in Phase 2 (`stat` confirmed):**
  - `apps/web/src/components/Molecular1BJ1Viewer.tsx` (`Dec 21 13:50:02 2026`, Stage 5C)
  - `apps/web/src/components/Molecular1BJ1Fallback.tsx` (`Dec 21 13:38:40 2026`, Stage 5C)
  - `apps/web/src/data/pdb-1bj1.json` (`Dec 21 12:42:50 2026`, Stage 3)
  - `apps/web/src/lib/pdb1bj1.ts` (`Dec 21 13:02:35 2026`, Stage 4)
- **Preserved Phase 1 Environments Untouched in Phase 2 (`stat` confirmed):**
  - `apps/web/src/components/PrologueTissueEnvironment.tsx` (`Dec 21 14:31:50 2026`)
  - `apps/web/src/components/VegfaMolecularPortrait.tsx` (`Dec 21 14:32:31 2026`)

---

## 3. Scientific Integrity Verification

- **Membrane & Receptor Scope (`REF-SIMONS-2016`, `REF-FDA-PI`):** Receptor domain cartoons (`D1–D7`, transmembrane helices, intracellular kinase lobes) are explicitly tagged `SCHEMATIC MEMBRANE TOPOLOGY (NO ATOMIC DIMENSIONS CLAIMED)`; Bevacizumab binding specificity (*extracellular VEGF-A only, not VEGFR-1/2*) is visibly stated.
- **Intracellular Signalling Scope (`REF-SIMONS-2016`, `REF-JAIN-2005`, `REF-SENGER-1983`):** Three distinct pathways branch independently from verified phosphorylation sites rather than collapsing into one linear chain, and annotations explicitly clarify that activation is context-dependent without quantitative kinetic or phosphorylation amplitudes.
