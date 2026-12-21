# THE SIGNAL — Scientific References & Provenance Registry

**Document Status:** Stage 0 — Verified Source Registry  
**Provenance Rule:** Every scientific, structural, pharmacokinetic, and regulatory claim in **THE SIGNAL** (both copy and API payloads) must map to one or more verified entries below. No invented statistics, unverified clinical claims, or unsourced causal statements are permitted.

---

## 1. Regulatory & Prescribing Authorities

### `[REF-FDA-PI]` U.S. Food and Drug Administration — Avastin® (bevacizumab) Full Prescribing Information
- **Authority / Sponsor:** U.S. Food and Drug Administration (BLA 125085) / Genentech, Inc.
- **Document:** *AVASTIN (bevacizumab) injection, for intravenous use — Prescribing Information* (Revised: 09/2022; DailyMed / FDA AccessData).
- **Verified Claims Anchored:**
  - **Boxed Warning:** Gastrointestinal perforations (0.3%–3% incidence, some fatal; permanently discontinue), surgery and wound healing complications (withhold ≥28 days before elective surgery; do not initiate for ≥28 days post-surgery and until wound fully healed), and severe/fatal hemorrhage.
  - **Section 1 (Indications & Usage):** Seven FDA-approved adult indications (mCRC, non-squamous NSCLC, recurrent glioblastoma, mRCC with interferon alfa, cervical cancer, epithelial ovarian/fallopian tube/primary peritoneal cancer, unresectable/metastatic HCC with atezolizumab) and limitation of use in adjuvant colon cancer.
  - **Section 2.9 (Administration):** Intravenous infusion only; 90 min (initial), 60 min (second, if tolerated), 30 min (subsequent, if tolerated).
  - **Section 11 (Description):** Recombinant humanized monoclonal IgG1 antibody, ~149 kDa, produced in a Chinese Hamster Ovary (CHO) mammalian cell expression system.
  - **Section 12.1 (Mechanism of Action):** Binds human VEGF and prevents interaction with endothelial receptors Flt-1 (VEGFR-1) and KDR (VEGFR-2), reducing microvascular growth and inhibiting metastatic disease progression in models.
  - **Section 12.3 (Pharmacokinetics):** Estimated mean elimination half-life ~20 days (range 11–50 days).

### `[REF-FDA-MBC-2011]` U.S. Food and Drug Administration — Revocation of Metastatic Breast Cancer Indication
- **Authority:** U.S. FDA Commissioner Decision (November 18, 2011), following February 2008 Accelerated Approval under 21 CFR 601 Subpart E.
- **Verified Claims Anchored:**
  - Accelerated approval granted Feb 2008 with paclitaxel for HER2-negative metastatic breast cancer based on progression-free survival (E2100).
  - Confirmatory trials (AVADO, RIBBON-1) failed to confirm overall survival benefit and demonstrated serious adverse events, leading FDA to withdraw the breast cancer indication in Nov 2011.

### `[REF-EMA-EPAR]` European Medicines Agency — Avastin EPAR & Biosimilar Framework
- **Authority:** European Medicines Agency (EPAR Reference: EMEA/H/C/000582).
- **Verified Claims Anchored:**
  - Confirms centralized European regulatory assessment of bevacizumab mechanism, IV administration, and reference profile for EMA/FDA-approved bevacizumab biosimilars (e.g., bevacizumab-awwb [Mvasi®], bevacizumab-bvzr [Zirabev®]).

---

## 2. Foundational & Structural Peer-Reviewed Literature

### `[REF-FOLKMAN-1971]` Folkman J. (1971) — Angiogenesis Hypothesis
- **Citation:** Folkman J. *Tumor angiogenesis: therapeutic implications.* **N Engl J Med.** 1971;285(21):1182–1186.
- **PMID:** `4938153`
- **Verified Claims Anchored:**
  - Solid tumours are dependent on angiogenesis to expand beyond a microscopic diffusion limit (~1–2 mm³).
  - Conceptual origin of anti-angiogenesis as a therapeutic strategy targeting tumour blood supply rather than cancer cells directly.

### `[REF-SENGER-1983]` Senger DR et al. (1983) — Discovery of Vascular Permeability Factor (VPF)
- **Citation:** Senger DR, Galli SJ, Dvorak AM, Perruzzi CA, Harvey VS, Dvorak HF. *Tumor cells secrete a vascular permeability factor that promotes accumulation of ascites fluid.* **Science.** 1983;219(4587):983–985.
- **PMID:** `6823562`
- **Verified Claims Anchored:**
  - Tumour-secreted factor induces rapid microvascular hyperpermeability (later proven identical to VEGF-A).

### `[REF-FERRARA-1989]` Ferrara N & Henzel WJ (1989) — Isolation & Cloning of VEGF
- **Citation:** Ferrara N, Henzel WJ. *Pituitary follicular cells secrete a novel heparin-binding growth factor specific for vascular endothelial cells.* **Biochem Biophys Res Commun.** 1989;161(2):851–858.
- **PMID:** `2735925`
- **Verified Claims Anchored:**
  - Isolation and characterization of VEGF as a selective mitogen for vascular endothelial cells.

### `[REF-PRESTA-1997]` Presta LG et al. (1997) — Humanization of Anti-VEGF mAb (Bevacizumab)
- **Citation:** Presta LG, Chen H, O'Connor SJ, Chisholm V, Meng YG, Krummen L, Winkler M, Ferrara N. *Humanization of an anti-vascular endothelial growth factor monoclonal antibody for the therapy of solid tumors and other disorders.* **Cancer Res.** 1997;57(20):4593–4599.
- **PMID:** `9377574`
- **Verified Claims Anchored:**
  - Derivation of bevacizumab from murine monoclonal antibody **A.4.6.1**.
  - Structural composition of ~93% human IgG1 framework/constant sequence and ~7% murine CDR/binding-loop residues.

### `[REF-MULLER-1998]` Muller YA et al. (1998) — Crystal Structure of VEGF-A Bound to Fab (`1BJ1`)
- **Citation:** Muller YA, Chen Y, Christinger HW, Li B, Cunningham BC, Lowman HB, de Vos AM. *VEGF and the Fab fragment of a humanized neutralizing antibody: crystal structure of the complex at 2.4 Å resolution and mutational analysis of the interface.* **Structure.** 1998;6(9):1153–1167.
- **PMID:** `9753694` | **PDB ID:** `1BJ1`
- **Verified Claims Anchored:**
  - High-resolution (2.4 Å) structural proof that VEGF-A is an antiparallel homodimer and that **two Fab fragments** bind symmetrically to the two poles of VEGF-A.
  - Binding interface directly overlaps the VEGFR-1 and VEGFR-2 binding regions, demonstrating steric blockade.

---

## 3. Signalling, Vascular Normalization & Landmark Clinical Trials

### `[REF-SIMONS-2016]` Simons M, Gordon E, Claesson-Welsh L (2016) — Endothelial VEGF Receptor Signalling
- **Citation:** Simons M, Gordon E, Claesson-Welsh L. *Mechanisms and regulation of endothelial VEGF receptor signalling.* **Nat Rev Mol Cell Biol.** 2016;17(10):611–625.
- **PMID:** `27461391` | **DOI:** `10.1038/nrm.2016.87`
- **Verified Claims Anchored:**
  - Differential roles of VEGFR-2 (primary angiogenic RTK) and VEGFR-1 (high-affinity, weak kinase decoy/modulator).
  - VEGFR-2 dimerization and phosphorylation at Tyr1175, Tyr951, and Tyr1054/1059.
  - Downstream pathways: PLCγ–DAG–PKC–MAPK/ERK (proliferation), PI3K–Akt (survival), and TSAd/Src + eNOS/NO + Ca²⁺ (permeability and migration).

### `[REF-APTE-2019]` Apte RS, Chen DS, Ferrara N (2019) — VEGF Biology & Translational Medicine
- **Citation:** Apte RS, Chen DS, Ferrara N. *VEGF in Signaling and Disease: Beyond Discovery and Development.* **Cell.** 2019;176(6):1248–1264.
- **PMID:** `30849371`
- **Verified Claims Anchored:**
  - Hypoxia/HIF-1α transcriptional induction of *VEGFA*.
  - Functional differences across VEGF-A splice isoforms (matrix-binding VEGF₁₆₅ vs. diffusible VEGF₁₂₁).
  - Translational impact across oncology and retinal vascular disease (anti-VEGF ocular therapy lineage).

### `[REF-HURWITZ-2004]` Hurwitz H et al. (2004) — Phase III Metastatic Colorectal Cancer Trial
- **Citation:** Hurwitz H, Fehrenbacher L, Novotny W, Cartwright T, Hainsworth J, Heim W, Berlin J, Baron A, Griffing S, Holmgren E, Ferrara N, Fyfe G, Rogers B, Ross R, Kabbinavar F. *Bevacizumab plus irinotecan, fluorouracil, and leucovorin for metastatic colorectal cancer.* **N Engl J Med.** 2004;350(23):2335–2342.
- **PMID:** `15175438`
- **Verified Claims Anchored:**
  - Pivotal randomized Phase III trial proving overall survival, progression-free survival, and response rate benefit when adding bevacizumab to IFL chemotherapy in first-line mCRC—supporting the historic **February 26, 2004** FDA approval as the first angiogenesis inhibitor.

### `[REF-WILLETT-2004]` Willett CG et al. (2004) — Direct Clinical Evidence of Antivascular Effects
- **Citation:** Willett CG, Boucher Y, Di Tomaso E, Duda DG, Munn LL, Tong RT, et al. *Direct evidence that the VEGF-specific antibody bevacizumab has antivascular effects in human rectal cancer.* **Nat Med.** 2004;10(2):145–147.
- **PMID:** `14745444` | **DOI:** `10.1038/nm988`
- **Verified Claims Anchored:**
  - First-in-human direct evidence that bevacizumab decreases tumour microvascular density, vascular permeability, and interstitial fluid pressure.

### `[REF-JAIN-2005]` Jain RK (2005) — Vascular Normalization Concept
- **Citation:** Jain RK. *Normalization of tumor vasculature: an emerging concept in antiangiogenic therapy.* **Science.** 2005;307(5706):58–62.
- **PMID:** `15637262`
- **Verified Claims Anchored:**
  - Structural and functional abnormalities of tumour vessels (tortuous, leaky, high interstitial fluid pressure, hypoxia).
  - The "vascular normalization" paradigm: anti-VEGF therapy transiently prunes immature leaky vessels and reduces interstitial pressure, creating a window that improves oxygenation and drug/immune delivery.

### `[REF-FINN-2020]` Finn RS et al. (2020) — IMbrave150 Hepatocellular Carcinoma Trial
- **Citation:** Finn RS, Qin S, Ikeda M, Galle PR, Ducreux M, Kim TY, et al. *Atezolizumab plus Bevacizumab in Unresectable Hepatocellular Carcinoma.* **N Engl J Med.** 2020;382(20):1894–1905.
- **PMID:** `32402160` | **DOI:** `10.1056/NEJMoa1915745`
- **Verified Claims Anchored:**
  - Modern demonstration of anti-VEGF + PD-L1 checkpoint immunotherapy synergy, leading to FDA approval of bevacizumab + atezolizumab for first-line unresectable/metastatic HCC.

---

## 4. Claim-to-Source Traceability Index

| Claim Domain | Primary Reference IDs |
|---|---|
| Antibody class, IgG1, ~149 kDa, CHO production | `[REF-FDA-PI]` |
| ~93% human / ~7% murine CDRs from A.4.6.1 | `[REF-PRESTA-1997]` |
| VEGF-A dimer & 2-Fab steric occlusion (`1BJ1`) | `[REF-MULLER-1998]`, `[REF-FDA-PI]` |
| HIF-1α hypoxia induction & VEGF₁₆₅ / VEGF₁₂₁ | `[REF-APTE-2019]` |
| VEGFR-1 decoy vs. VEGFR-2 Tyr1175/951 cascades | `[REF-SIMONS-2016]` |
| Tumour 1–2 mm³ diffusion limit | `[REF-FOLKMAN-1971]` |
| Vascular permeability factor (VPF) origin | `[REF-SENGER-1983]` |
| Isolation of VEGF | `[REF-FERRARA-1989]` |
| Vascular normalization & interstitial fluid pressure | `[REF-JAIN-2005]`, `[REF-WILLETT-2004]` |
| First FDA approval (Feb 26, 2004) & mCRC survival | `[REF-HURWITZ-2004]`, `[REF-FDA-PI]` |
| 7 FDA-approved indications & IV infusion (90/60/30 min, ~20d t½) | `[REF-FDA-PI]`, `[REF-FINN-2020]` |
| Boxed warnings (GI perforation, 28d surgery hold, hemorrhage) | `[REF-FDA-PI]` |
| 2008–2011 breast cancer accelerated approval withdrawal | `[REF-FDA-MBC-2011]` |
| Ocular anti-VEGF translational insight | `[REF-APTE-2019]` |
