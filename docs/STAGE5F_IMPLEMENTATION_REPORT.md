# THE SIGNAL — Stage 5F Implementation Report

**Stage:** Stage 5F — Final Clarity, Submission Deliverables & Experience Polish  
**Project:** THE SIGNAL (Bevacizumab Interactive Scientific Storytelling Website)  
**Date:** 2026-12-21  
**Verdict:** `READY WITH DOCUMENTED LIMITATIONS`

---

## 1. Summary of Changes by Deliverable

### Files Modified (8 files)
1. `apps/web/src/components/VegfaMolecularPortrait.tsx` — Added `readingDepth` support (`plain` vs. `deep`) hiding raw crystallographic units (`188 Cα`, `2.40 Å`, `Gln79–Ile91`, `ECM`) in default Plain English mode while explicitly stating what the model represents (only VEGF-A from PDB `1BJ1`, not full-length Bevacizumab).
2. `apps/web/src/components/IntracellularCascadeScene.tsx` — Switched both canvas labels and explanatory pathway cards cleanly between **Plain English** (`Cell Growth Pathway`, `Cell Survival Pathway`, `Vessel Response & Leak Pathway`, `"Protein phosphorylation turns the receiver switch on"`, plain node relays without raw `P-Tyr1175` / `TSAd / Src` / `eNOS / NO · Ca²⁺`) and **Deep Science** (`VEGFR-2 KINASE DIMER`, `P-Tyr1175`, `PLCγ → DAG / PKC`, `MAPK / ERK`, `PI3K / PIP3`, `Akt (PKB)`, `TSAd / Src`, `eNOS / NO · Ca²⁺`).
3. `apps/web/src/components/ClinicalRealitySection.tsx` — Added `PLAIN_INDICATION_COPY` and `PLAIN_WARNING_COPY` (rendered in default Plain English mode) so every medical term (`mCRC`, `non-squamous NSCLC`, `mRCC`, `HCC`, `hemoptysis`, `wound dehiscence`, `GI perforation`) leads with accessible lay language while preserving combination requirements, treatment boundaries, 2011 withdrawn breast cancer history, ≥28-day surgical holds, and full verbatim FDA wording in `Deep Science` mode. Wired `GlossaryProse` into Chapter 06 prose.
4. `apps/web/src/components/GlossaryDrawer.tsx` — Added `focusedTermId` and `onClearFocusedTerm` props for direct inline term lookup (`Showing 1 of 12` with one-click `Show all 12 terms`), plus robust transition-tracked `previousFocusRef` capture (`wasOpenRef` + `onCloseRef`) so parent re-renders never overwrite the originating trigger focus target on `Escape` or `Close`.
5. `apps/web/src/components/EditorialShell.tsx` — Wired `GlossaryProse` across Chapters 01–05 explanatory text; added stable `openGlossaryTerm`, `closeGlossary`, and `clearFocusedGlossaryTerm` callbacks; eliminated Epilogue narrative overlap by differentiating *What Remains* (thesis + 3 limits), *At a Glance* (5-chapter map), *Check Your Understanding*, and *Beyond Oncology & Discovery History*.
6. `apps/web/src/components/PrologueSection.tsx` — Wired `GlossaryProse` (`maxLinks={2}`) into Prologue's supporting explanation text.
7. `apps/web/src/components/SpecimenStage.tsx` — Passed `readingDepth` into `VegfaMolecularPortrait`; separated Plain vs. Deep scale labels (`STAGE_SCALE_LABELS_PLAIN` vs. `STAGE_SCALE_LABELS_DEEP`) and Ch. 03 phase button (`2. Switch ON (Tag)` in Plain vs. `2. Phosphorylate` in Deep); removed the redundant Chapter 04 `Live Vessel Intercept` tab so Chapter 04 stays uniquely dedicated to the protected PDB `1BJ1` crystal structure; updated Chapter 05 right-stage presets (`No Antibody (0)`, `Moderate Input (50)`, `High Intercept Input (90)`) to separate dose-response graduation from the Before/After consequence panel.
8. `apps/web/package-lock.json` — Non-breaking `npm audit fix` updated `sharp` (`0.34.5 → 0.35.6`) along with its native `@img/sharp-*` packages, eliminating one high-severity production advisory without changing `next@15.5.31` or `react@19.1.10`. *(Tests also updated cleanly in `apps/web/src/components/SpecimenStage.test.tsx` and `apps/web/src/components/EditorialShell.test.tsx`.)*

### Files Created (7 files)
1. `apps/web/src/components/GlossaryProse.tsx` — Unobtrusive inline glossary matcher highlighting only the first occurrence per paragraph (capped at 3 links per block) for 12 verified glossary concepts with keyboard/focus support.
2. `docs/PROCESS_NOTE.md` — Editable source for the Studio 5b Process Note covering concept, storytelling progression, visual/interaction rationale, scientific integrity, and non-science audience goals.
3. `Hemanth_Bevacizumab_Studio5b_Process_Note.pdf` — Single-page, selectable-text editorial PDF verified (`257 KB`, `/Type /Page count: 1`, `282` decompressed streams with `Tj`/`TJ` operators, visual and OCR inspection verified).
4. `docs/AI_USE_STATEMENT.md` — Transparent disclosure of AI tools actually used (`Antigravity`, `ChatGPT`), division of work, source checking against FDA/peer-reviewed references, and human responsibility.
5. `docs/STAGE5F_IMPLEMENTATION_REPORT.md` — This document.
6. `docs/STAGE5F_TEST_REPORT.md` — Complete test, build, browser, and dependency security report.

*(Zero protected Chapter 04 files were modified: `Molecular1BJ1Viewer.tsx`, `Molecular1BJ1Fallback.tsx`, `pdb-1bj1.json`, and `pdb1bj1.ts` retain their pre-Stage 5F modification timestamps.)*

---

## 2. Scientific & Accessibility Verification

- **Scientific Claims Reviewed:**
  - Every Plain English rewrite in Chapters 01, 03, and 06 was checked directly against `docs/SCIENTIFIC_RESEARCH_DOSSIER.md`, `docs/MECHANISM_OF_ACTION.md`, `docs/SCIENTIFIC_REFERENCES.md`, and `apps/api/app/data/*.json`.
  - No invented survival rates, efficacy percentages, binding constants, or direct-cancer-cell-killing statements were added.
  - All combination-regimen qualifications, non-adjuvant colon cancer restrictions, 2011 HER2-negative breast cancer withdrawal context, and BLA 125085 `≥ 28-day` surgical healing holds remain preserved.
- **Accessibility Improvements:**
  - Eliminated a focus-restoration bug in `GlossaryDrawer.tsx` where parent state updates (such as clearing a focused inline term) re-ran the open effect and overwrote `previousFocusRef.current`; clicking any inline term (`VEGF-A`, `angiogenesis`, etc.), browsing all 12 terms, and pressing `Escape` now reliably restores keyboard focus to the originating inline button.
  - Plain-English canvas nodes in Chapter 03 and clinical warning titles in Chapter 06 remove jargon walls for non-science employees and screen-reader users while keeping deeper molecular terms accessible via the `Deep Science` toggle.

---

## 3. Documented Unresolved Risks / Limitations

1. **Vendored `postcss` Advisory in `next@15.5.31`:** `npm audit --omit=dev` reports `2` vulnerabilities (`1` high in `postcss <=8.5.22`, `1` moderate in `next`, `0` critical). Remediation via `npm audit fix --force` upgrades to `next@16.5.3` (a breaking major jump outside Stage 5F scope). Exposure risk is very low because `postcss` runs solely at build time on static project CSS rather than untrusted user CSS at runtime.
2. **Sandbox `prefers-reduced-motion` Emulation:** Browser automation runtime does not support `page.emulateMedia()`, so live OS-level reduced-motion rendering outside React tests and the UI `Motion: Reduced` control remains a manual pre-deployment sanity check.
3. **Deployment Not Executed Yet:** Per Stage 5F rules, nothing was committed, pushed, or deployed to Vercel/Railway in this stage.
