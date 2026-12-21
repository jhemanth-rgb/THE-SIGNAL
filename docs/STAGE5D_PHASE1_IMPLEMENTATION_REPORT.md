# THE SIGNAL — Stage 5D Phase 1 Implementation Report
## Prologue Tissue Environment & Chapter 01 VEGF-A Molecular Portrait

**Stage:** Stage 5D — Phase 1 (`docs/STAGE5D_CINEMATIC_VISUAL_BLUEPRINT.md`)  
**Status:** Complete & Verified (Ready for User Review Prior to Phase 2)  
**Safeguards:** Zero commits, zero pushes, zero deployments, zero backend/dataset changes, zero paid dependencies, and Chapter 04 preserved untouched.

---

## 1. Exact Files Created & Modified in Phase 1

### Created
- `apps/web/src/components/PrologueTissueEnvironment.tsx` — Dedicated layered histological tissue cross-section showing a perfused feeding host capillary margin (`OXYGENATED PERIVASCULAR MARGIN`), spatial oxygen diffusion isolines, crowded interior parenchyma shifting gradually into `HYPOXIC CORE · HIF-1α STABILIZED → VEGFA GENE INDUCTION`, interactive tissue state selector (`Auto-Evolve Gradient`, `< ~1 mm (Oxygenated)`, `> ~1–2 mm (Hypoxic Core)`), Play/Pause/Replay, off-screen `IntersectionObserver` + `document.hidden` pause, and `prefers-reduced-motion` support.
- `apps/web/src/components/VegfaMolecularPortrait.tsx` — Dedicated molecular portrait specimen isolating ONLY Chains **`V` and `W`** (`94` Cα residues each, `14–107`, **188 experimental Cα atoms total**) from existing `STATIC_PDB_1BJ1` (`loadPdb1BJ1()`), oriented symmetrically along the experimental Pole A ↔ Pole B vector (`pole1Center` ↔ `pole2Center`) with live depth-sorted Cα backbone ribbons, translucent volumetric envelopes, `< 4.5 Å` binding interface highlights, interactive pole inspection (`Full Dimer (V & W)`, `Pole A`, `Pole B`), and clearly labeled **schematic** isoform overlays contrasting `VEGF165` matrix-anchoring tails against `VEGF121` diffusion contours.

### Modified
- `apps/web/src/components/PrologueSection.tsx` — Replaced `LivingBiologicalCanvas` in the Prologue with `<PrologueTissueEnvironment />`, updated view button label (`Tissue Environment` | `Architectural Schematic`), and explicitly framed the `~1–2 mm` oxygen diffusion bar as an approximate contextual illustration rather than a universal constant.
- `apps/web/src/components/SpecimenStage.tsx` — Routed `chapterId === "chapter-01"` to `<VegfaMolecularPortrait />` (preserving `VEGF165`/`VEGF121` isoform toggle, `Play`/`Pause`/`Replay`/`Reset`, and chapter guardrails), leaving Chapters 02, 03, 04, and 05 unaffected.
- `apps/web/src/components/SpecimenStage.test.tsx` — Added Phase 1 component integration tests for `PrologueTissueEnvironment` and `VegfaMolecularPortrait` (`8` tests total in `SpecimenStage.test.tsx`).

---

## 2. Protected Chapter 04 & Registry Verification

- **Untouched in Stage 5D Phase 1 (verified by file modification timestamps vs. Phase 1 work at `14:31–14:32`):**
  - `apps/web/src/components/Molecular1BJ1Viewer.tsx` (`Dec 21 13:50:02 2026`, Stage 5C)
  - `apps/web/src/components/Molecular1BJ1Fallback.tsx` (`Dec 21 13:38:40 2026`, Stage 5C)
  - `apps/web/src/data/pdb-1bj1.json` (`Dec 21 12:42:50 2026`, Stage 3 baseline)
  - `apps/web/src/lib/pdb1bj1.ts` (`Dec 21 13:02:35 2026`, Stage 4 baseline)
- **Backend & Snapshot Registry:** `apps/api/app/data/*`, `snapshot.v1.json`, and all API contracts remain untouched (`25/25` pytest passing, SHA-256 snapshot verified).

---

## 3. Scientific Validation Decisions

- **No Fabricated Oxygen Numbers or Biological Constants:** `PrologueTissueEnvironment.tsx` illustrates oxygen diffusion falloff qualitatively and labels the threshold `~1–2 MM CONTEXTUAL DIFFUSION ILLUSTRATION` (`~1–2 mm illustrative threshold, not a universal biological constant`). No unverified `mmHg` figures or diffusion coefficients are stated.
- **No Floating Receptor/Antibody Clutter in Prologue:** Removed falling VEGF-A dimer particles, endothelial receptor stalks, and Y-antibodies from the Prologue opening so the biological problem (crowded tissue outgrowing oxygen diffusion and stabilizing `HIF-1α`) lands cleanly before introducing molecules in Chapter 01.
- **Grounded Experimental vs. Schematic Distinction in Chapter 01:** `VegfaMolecularPortrait.tsx` computes its projection strictly from experimental `PDB 1BJ1` Chains `V` and `W` (`residues 14–107`). Both `VEGF165` C-terminal matrix-anchoring tails and `VEGF121` diffusion rings are visibly tagged **SCHEMATIC** (`ABSENT IN 1BJ1 CRYSTAL` / `SHARES IDENTICAL 1BJ1 CORE`), explicitly preventing the misconception that `VEGF165` and `VEGF121` are unrelated proteins.
