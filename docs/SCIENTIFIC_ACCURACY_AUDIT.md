# THE SIGNAL — Stage 4 Scientific Accuracy & Structural Integrity Audit

**Audit Date:** 2026-12-21  
**Dataset Version:** `2026.12.21-stage4`  
**Audited Scope:** All 5 Stage 1 JSON registries (`citations.json`, `chapters.json`, `mechanism.json`, `indications.json`, `glossary.json`), `snapshot.v1.json`, `pdb-1bj1.json`, `pdb1bj1.ts`, `LivingBiologicalCanvas.tsx`, `Molecular1BJ1Viewer.tsx`, `Molecular1BJ1Fallback.tsx`, `PrologueSection.tsx`, `SpecimenStage.tsx`, and `ClinicalRealitySection.tsx`.

---

## 1. Authoritative Regulatory Check (Current FDA Prescribing Information)

- **Finding:** Stage 1 anchored `REF-FDA-PI` to the September 2022 PDF (`125085s340lbl.pdf`, `Revised 09/2022`). Re-checking FDA/DailyMed for **Avastin (bevacizumab, BLA 125085)** showed active DailyMed SPL maintenance updates extending through **10/2026** (while Section 1.1 mCRC highlights remain anchored to `9/2022`).
- **Action Taken:** Updated `REF-FDA-PI` and all `current_regulatory` claims across `citations.json`, `chapters.json`, `mechanism.json`, `indications.json`, and `snapshot.v1.json` (`SHA-256: 8368fd7608a83e0c3b9af66e0257de788ce6b941c08a365f0452f68dce756571`) to:
  - `BLA 125085 (DailyMed Rev. 10/2026; Sec. 1.1 rev. 09/2022)`
  - Official permanent Drugs@FDA portal URL (`https://www.accessdata.fda.gov/scripts/cder/daf/index.cfm?event=overview.process&ApplNo=125085`).
- **Verified Clinical Consistency:** Confirmed all 7 approved adult indications (mCRC, first-line non-squamous NSCLC, recurrent glioblastoma, mRCC with interferon alfa, cervical cancer, epithelial ovarian/fallopian/peritoneal cancer including pegylated liposomal doxorubicin in platinum-resistant recurrent disease, and first-line unresectable/metastatic HCC with atezolizumab), IV-only administration (`90m → 60m → 30m`), ~20-day mean half-life (range `11–50 days`), Boxed Warnings (GI perforation `0.3%–3%`, `≥28-day` surgical hold before/after surgery until healed, severe/fatal hemorrhage), and the **2008–2011 metastatic breast cancer withdrawal** (`REF-FDA-MBC-2011`) remain accurate and cleanly separated.

---

## 2. Claim-by-Claim & Epistemic Boundary Audit

| Domain | Epistemic Classification | Source Anchor | Audit Verification & Refinement |
|---|---|---|---|
| Bevacizumab classification (~149 kDa humanized IgG1, CHO-expressed, ~93% human / ~7% murine CDRs from A.4.6.1) | **Established Fact** | `REF-FDA-PI`, `REF-PRESTA-1997` | Verified exact across Ch. 04, `mechanism.json`, and `glossary.json`. |
| VEGF-A biology (HIF-1α hypoxia induction, homodimer, VEGF₁₆₅ vs. VEGF₁₂₁) | **Established Fact** | `REF-APTE-2019`, `REF-SENGER-1983`, `REF-FERRARA-1989`, `REF-MULLER-1998` | Verified; Ch. 01 toggle accurately contrasts matrix-anchored gradient (`VEGF165`) vs. freer diffusion (`VEGF121`). |
| VEGFR-2 (primary angiogenic RTK: Tyr1175/951, PLCγ–ERK, PI3K–Akt, Src/eNOS) vs. VEGFR-1 (high-affinity weak-kinase decoy) | **Established Fact** | `REF-SIMONS-2016`, `REF-FDA-PI` | Verified; Ch. 02 and Ch. 03 label both cleanly without confusing receptor roles. |
| Bevacizumab–VEGF-A mechanism vs. non-claims | **Established Fact** | `REF-FDA-PI`, `REF-MULLER-1998`, `REF-JAIN-2005` | Explicitly separates VEGF-A receptor blockade from direct tumour-cell destruction, guaranteed tumour starvation, and guaranteed individual clinical outcomes (`provenance.py` automated overclaim linter passes 0 issues). |
| Living microenvironment canvas (Prologue, Ch. 01–05) | **Conceptual Illustration** | `REF-FOLKMAN-1971`, `REF-SIMONS-2016`, `REF-WILLETT-2004`, `REF-JAIN-2005` | Refined capped-ligand motion in `LivingBiologicalCanvas.tsx` from vertical bounce to smooth lateral interstitial drift; labeled `CONCEPTUAL MICROENVIRONMENT` / `Conceptual biological illustration`. |
| Chapter 05 Signal Balance Explorer | **Educational Simulation** | `REF-FDA-PI`, `REF-MULLER-1998`, `REF-WILLETT-2004`, `REF-JAIN-2005` | Explicitly displays *"Educational illustration only (not clinical dosing or guaranteed tumour starvation)"*; bounded strictly above 0% so complete VEGF elimination is never implied. |

---

## 3. PDB `1BJ1` Structural Integrity Audit

Audited the official RCSB PDB `1BJ1` coordinate file directly against `apps/web/src/data/pdb-1bj1.json` and `pdb1bj1.ts`:
- **Identity & Method:** PDB ID `1BJ1`, X-ray diffraction at `2.40 Å` resolution (Muller et al., *Structure*, 1998; PMID `9753694`).
- **Insertion Codes & Chains:** Verified `0` PDB insertion codes across all 6 chains (`V, W`: 94 CA residues each, `14–107`; `L, J`: 213 CA residues each, `1–213`; `H, K`: 218 CA residues each, `1–224`; **1,050 total CA residues**).
- **4.5 Å Interface Threshold:** Verified heavy-atom pairwise distance `≤ 4.5 Å` between VEGF-A (`V, W`) and Fab-12 (`L, H, J, K`) yields **38 VEGF-A contact residues** (including the 80s loop `Gln79–Ile91`) and **46 Fab contact residues**.
- **Documented Limitations & Schematic Distinction:**
  1. Added explicit clarification in `pdb1bj1.ts` that `1BJ1` was crystallized from *E. coli*-expressed Fab-12 and VEGF-A receptor-binding domains (`14–107`), whereas therapeutic Bevacizumab is a CHO-expressed full-length ~149 kDa IgG1.
  2. Full-length IgG1 hinge/Fc (`Full IgG1 Fc (Schematic)`) and VEGFR-2 overlap (`VEGFR-2 Overlap (Schematic)`) are wireframe/dashed schematic reconstructions explicitly labeled `NOT IN PDB 1BJ1`.
  3. Molecular Surface mode uses coarse-grained residue-envelope spheres centered on experimental `CA` coordinates (rather than atomic Connolly solvent meshes) to maintain 60fps performance at ₹0.
