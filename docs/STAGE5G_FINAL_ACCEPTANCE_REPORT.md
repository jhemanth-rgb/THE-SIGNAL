# THE SIGNAL — Stage 5G Independent Final Acceptance Report

**Audit Stage:** Stage 5G — Independent Final Acceptance & Studio 5b Submission Audit  
**Subject:** THE SIGNAL — Interactive Scientific Storytelling Website Explaining Bevacizumab  
**Creative Direction:** *The Architectural Intercept*  
**Audit Date:** 2026-12-21  
**Audit Scope:** Strictly audit-only independent verification across existing Stage 0–5F documentation, application source code, Chapter 04 preservation diffs, automated test suites (`pytest`, `Vitest`), TypeScript/ESLint checks, generated Process Note PDF, dependency audit JSON, Git working tree, and live cross-viewport browser inspection (`http://127.0.0.1:3100`). Zero application, dataset, dependency, submission-file, or Git mutations occurred.

---

## 1. Final Verdict

**VERDICT: `READY WITH DOCUMENTED LIMITATIONS`**

From a scientific, visual storytelling, functional accessibility, and engineering perspective, **THE SIGNAL** is complete, cohesive, accurate, and demonstrably effective for non-science employees: all `25` backend tests, `28` frontend tests across `4` test suites, TypeScript checks, ESLint checks, snapshot verification (`8368fd7608a8`), 1-page selectable-text Process Note PDF checks, and live walkthroughs across five viewports (`1440×900`, `1280×800`, `768×1024`, `390×844`, `360×800`) passed with zero console or HTTP failures.

An unconditional **`READY FOR FINAL SUBMISSION`** verdict is withheld solely due to verified operational and governance steps outside this local audit sandbox:
1. **GitHub Repository Privacy & Release Commit (`Requires User Action`):** All Stage 5B–5G work remains uncommitted locally above commit `97538de`, `gh` CLI is unavailable to query remote permissions directly, and prior context noted `https://github.com/jhemanth-rgb/THE-SIGNAL` appeared public—requiring the user to confirm/restore **PRIVATE** visibility on GitHub before committing, pushing, and deploying.
2. **Author Name Confirmation on PDF (`Requires User Action`):** `Hemanth_Bevacizumab_Studio5b_Process_Note.pdf` uses the Git author string (`Hemanth`); if the Studio 5b submission portal expects a full surname, the filename should be confirmed/renamed by the user.
3. **Public Deployment Pending (`Requires User Action`):** Live Vercel + Railway production deployment and signed-out incognito URL verification have not yet been executed per strict non-deployment rules.
4. **Documented Technical Boundaries:** Two vendored `postcss`/`next` advisories remain in `next@15.5.31` (requiring breaking-major `next@16.5.3`), and sandbox runtime limits prevented `page.emulateMedia()` OS reduced-motion emulation and screen-reader testing.

---

## 2. Studio 5b Assignment Compliance Matrix

Verified independently against the rendered website, source data (`apps/api/app/data/*.json`), and Studio 5b rubric:

| Requirement / Criterion | Implementation & Observed Evidence | Status | Notes |
|---|---|---|---|
| **1. What Bevacizumab is (type & molecular form)** | Ch. 04 & Glossary: explained as a ~149 kDa recombinant humanized monoclonal IgG1 antibody (`~93% human / ~7% murine CDRs` from murine A.4.6.1), manufactured in CHO cells (`REF-FDA-PI`, `REF-PRESTA-1997`). | **PASS** | Sequence-only ratio explicitly clarified vs. 3D structure. |
| **2. What it treats (plain language)** | Ch. 06 (`ClinicalRealitySection.tsx`): 7 active FDA-approved oncology settings (`mCRC`, `NSCLC`, recurrent glioblastoma, `mRCC`, cervical, ovarian/fallopian/peritoneal, `HCC` + atezolizumab) plus 1 historical 2011 withdrawn breast cancer card and biosimilar/ocular context (`All (9)`, `FDA-Approved (7)`, `Withdrawn (1)`, `Context (1)`). | **PASS** | Default Plain English leads with lay cancer names (`Colorectal Cancer That Has Spread (mCRC)`, `Main Form of Liver Cancer (Hepatocellular Carcinoma, HCC)`). |
| **3. How it works** | Prologue → Ch. 05: oxygen-shortage distress signal (`VEGF-A` homodimer) → endothelial receivers (`VEGFR-2` vs. `VEGFR-1`) → branching intracellular pathways (`Cell Growth`, `Cell Survival`, `Vessel Response & Leak`) → physical 3D steric capping (`PDB 1BJ1`) → reduced receptor activation & vessel stabilization. | **PASS** | Anti-misrepresentation boundaries visible throughout (never poisons tumour cells or guarantees tumour starvation). |
| **4. How it is administered** | Ch. 06: IV infusion only (`90 min` first → `60 min` second → `30 min` maintenance if tolerated), mean half-life `~20 days` (`11–50 days`), and explicit `BLA 125085` `≥ 28-day` pre-/post-operative hold SVG + Boxed Warnings. | **PASS** | Combination-therapy context and safety limits preserved in Plain English and Deep Science. |
| **5. One or two additional meaningful insights** | Ch. 05/06 & Epilogue: (a) Jain's transient *vascular normalization* ("leaky pipes" paradox helping co-therapies enter), (b) unexpected retinal/ophthalmology lineage (`wet AMD`, ranibizumab parent lineage), plus (c) Nov 2011 breast cancer regulatory revocation under evidence gates. | **PASS** | Well integrated across Discovery Chronology (`1971–2020`) and Epilogue. |
| **Understandable without biology knowledge; plain English first** | Default `Plain English` hides Ch. 01 crystallographic jargon (`188 Cα`, `2.40 Å`) and Ch. 03 phosphorylation codes (`P-Tyr1175`, `TSAd/Src`), inline clickable `<GlossaryProse>` terms open `GlossaryDrawer`, and `Deep Science` stays optional. | **PASS** | 28/28 frontend tests and live Chapter 01/03/06 walkthrough verify hierarchy cleanly. |
| **Public access without sign-in & deployment architecture** | Landing page loads `200 OK` immediately with zero login gates (`footer`: `Public open access — no sign-in required.`); offline `snapshot.v1.json` fallback verified (`0` port-8000 calls); Vercel + Railway config present (`vercel.json`, `Dockerfile`, `railway.toml`). | **PARTIAL (Local Verified / Live Deploy Pending)** | Works offline locally with no auth; public cloud deployment awaits user authorization. |
| **One-Page Process Note PDF + AI-Use Statement** | `Hemanth_Bevacizumab_Studio5b_Process_Note.pdf` (`1` page, selectable text), `docs/PROCESS_NOTE.md`, `docs/AI_USE_STATEMENT.md` present and verified. | **PASS (Name Check Needed)** | Confirm whether student name `"Hemanth"` matches submission portal naming rules. |

---

## 3. Scientific Accuracy Review

Independently checked all live copy and datasets against `docs/SCIENTIFIC_RESEARCH_DOSSIER.md`, `docs/MECHANISM_OF_ACTION.md`, `docs/SCIENTIFIC_REFERENCES.md`, and backend Pydantic/provenance rules:

1. **VEGF-A & Tumour Angiogenesis:** Accurately describes solid-tumour oxygen diffusion limits (`~1–2 mm` contextual illustration explicitly labeled *"not a universal biological constant"* in Prologue), HIF-1α activation, `VEGF165` vs. `VEGF121` splice variants (`VegfaMolecularPortrait`), and leaky/tortuous tumour neovasculature (`REF-FOLKMAN-1971`, `REF-SENGER-1983`, `REF-APTE-2019`, `REF-JAIN-2005`).
2. **VEGFR-1 & VEGFR-2 Signalling:** Accurately differentiates VEGFR-2 (`KDR`) as principal angiogenic kinase from high-affinity weak-kinase VEGFR-1 (`Flt-1` / `sFlt-1` decoy modulator). Chapter 03 accurately depicts three parallel branching pathways (`PLCγ–ERK`, `PI3K–Akt`, `TSAd/Src + eNOS/NO/Ca²⁺`) as context-dependent rather than a single linear track (`REF-SIMONS-2016`), without fabricating quantitative phosphorylation strengths.
3. **Target & Non-Killing Boundary:** Repeatedly clarifies that Bevacizumab binds soluble/extracellular **VEGF-A** rather than directly binding endothelial VEGFR-1/VEGFR-2 receptors or killing tumour cells, and never guarantees complete tumour starvation or cure (`REF-FDA-PI`, `REF-MULLER-1998`, `REF-JAIN-2005`, plus `5/5` backend anti-misrepresentation pytest checks passing).
4. **PDB `1BJ1` vs. Full-Length IgG1 & Sequence Composition:** Chapter 04 cleanly states that `PDB 1BJ1` captures the crystallized `2.40 Å` Fab-12 / VEGF-A complex (`Chains V, W, L, H, J, K`; `1,050` Cα residues) rather than full-length IgG1 (which includes the schematic Fc stem) or VEGFR-2 receptor coordinates, and clarifies that `~93% human / ~7% murine` (`REF-PRESTA-1997`) refers to amino-acid sequence composition, not a spatial region of `1BJ1`.
5. **Indications, Administration, Pharmacokinetics & Safety:** Preserves applicable FDA label anchor (`BLA 125085 DailyMed Rev. 10/2026; Sec. 1.1 rev. 09/2022`), adjuvant colon cancer Limitation of Use, Nov 2011 withdrawal of HER2-negative metastatic breast cancer (`REF-FDA-MBC-2011`), `90 → 60 → 30 min` IV-only infusion, `~20-day` mean half-life (`11–50 days`), `≥ 28-day` pre-/post-op surgical hold explicitly distinguished as a prescribing requirement, and all 3 Boxed Warnings (GI perforation `0.3%–3%`, wound healing/dehiscence, severe hemorrhage/hemoptysis).

**Wording Observation:** None of the reviewed statements mislead non-science visitors; Chapter 05's educational slider (`computeSignalBalance`) explicitly labels indices as *"Educational illustration only (not clinical dosing or guaranteed tumour starvation)"* and keeps receptor activity strictly positive (`> 0`).

---

## 4. Chapter 04 Preservation Audit (Separate Finding)

Because Chapter 04's PDB `1BJ1` molecular viewer was explicitly protected from Stage 5D onward, this audit independently checked both file history and live browser behavior:

- **File Integrity Verification:**
  - `Molecular1BJ1Viewer.tsx` (`mtime 2026-12-21 13:50:02`, MD5 `f33ec3a171f041e81b7504551bab54b6`), `Molecular1BJ1Fallback.tsx` (`mtime 13:38:40`, MD5 `448e5c4fe31a19573302443534ed6ca6`), `pdb-1bj1.json` (`mtime 12:42:50`, MD5 `63468648fa26f5134f94f8fe09463371`), and `pdb1bj1.ts` (`mtime 13:02:35`, MD5 `776a1d7d89813f1962f187cf7b637397`) were **not modified** during Stages 5D, 5E, or 5F.
  - `git diff` vs. baseline commit `97538de` confirms `pdb-1bj1.json` and `pdb1bj1.ts` have **zero** diff, while `Molecular1BJ1Viewer.tsx` (`+34/-17`) and `Molecular1BJ1Fallback.tsx` (`+3/-3`) contain only Stage 5C camera-fit scaling refinements (`ANGSTROM_TO_WORLD = 0.032`, sphere/icosahedron fit to avoid Fab cropping, pill clamp).
- **Live Functional Verification (`http://127.0.0.1:3100`):**
  - 3D WebGL viewer loads cleanly (`649.125 × 293` px at `1440×900`, `328 × 230` px at `390×844`, `298 × 225` px at `360×800`).
  - `Ribbon`, `Surface`, and `Ribbon + Surface` representations work cleanly.
  - `VEGFR-2 Overlap (Schematic)` and `Full IgG1 Fc (Schematic)` toggle accurately with explicit non-crystallographic disclaimers.
  - Actor isolation (`All Chains`, `VEGF-A (V/W)`, `Fab-12 #1 (L/H)`, `Fab-12 #2 (J/K)`, `Interface (<4.5 Å)`) reports real `38 VEGF-A residues · 46 Fab residues` contacts and sample residue pairs (`V:17`, `V:21`, `V:45`, `V:48`, `V:79 ↔ H:100–H:103`).
  - `Switch to 2D` / `Switch to 3D`, `⟲ 30°`, `⟳ 30°`, and `Reset Camera` remain fully intact.
- **Impact of Removing `Live Vessel Intercept` Tab in Stage 5F:** Removing that secondary tab from `SpecimenStage.tsx` did **not** remove unique educational content—the extracellular vessel interception animation and downstream VEGFR-2 signal reduction belong naturally to Chapter 05 (`Extracellular Signalling Consequence` + `Before & After`), leaving Chapter 04 focused cleanly on the 3D steric mechanism without pre-empting Chapter 05. **Preservation Verdict: `PASSED / INTACT`.**

---

## 5. Submission Deliverables Audit

- **Process Note PDF (`Hemanth_Bevacizumab_Studio5b_Process_Note.pdf`):**
  - Exists at project root (`Hemanth_Bevacizumab_Studio5b_Process_Note.pdf`, `263,209` bytes).
  - Strictly **1 page** verified by PDF stream scan (`/Type /Page` count = `1`) and visual read.
  - Selectable/searchable vector text verified (`282` decompressed streams with `Tj`/`TJ` operators; OCR extraction verified clean).
  - Visual typography matches *The Architectural Intercept* cleanly at normal viewing scale without cramped columns or overflow.
  - Covers Concept, 8-stage Storytelling progression, Visual/Interaction choices, Scientific Integrity (`PDB 1BJ1` boundaries & 14 references), and Non-Science Audience goal without fabricated claims; editable Markdown retained in `docs/PROCESS_NOTE.md`.
  - *Naming check:* Follows `<NAME>_Bevacizumab_Studio5b_Process_Note.pdf` using Git commit author `Hemanth`; user should confirm whether surname (`Hemanth_Venkatakrishna`) is needed for portal submission.
- **AI-Use Statement (`docs/AI_USE_STATEMENT.md`):**
  - Accurately names `Antigravity` and `ChatGPT` consistent with documented project history.
  - Transparently separates AI assistance (concept framing, plain-language drafting, UI/code/test implementation) from human source-checking against regulatory (`BLA 125085`) and peer-reviewed literature, explicitly refusing any claim of autonomous AI scientific verification.

---

## 6. Technical, Security & Browser Verification Findings

### Automated Test & Build Evidence (Re-Run Independently in Stage 5G)
- **Backend Pytest:** `25 passed, 1 warning in 0.28s` (`apps/api/.venv/bin/pytest -q`).
- **Snapshot Verification:** `Snapshot verified: apps/api/app/data/snapshot.v1.json` (`content_hash=8368fd7608a8`).
- **Frontend Tests:** `4 test files, 28 passed (28)` (`vitest run --run` in `2.60s`).
- **TypeScript & Lint:** `tsc --noEmit` (`0` errors) and `next lint` (`No ESLint warnings or errors`).

### Production Dependency Security (`npm audit --omit=dev --json`)
Inspected exact dependency graph (`83` prod packages, `642` total):
- **`postcss` (`<=8.5.22`, Severity: HIGH):** Path `next@15.5.31 > node_modules/next/node_modules/postcss@8.4.31` (advisories `GHSA-qx2v-qp2m-jg93`, `GHSA-6g55-p6wh-862q`, `GHSA-fxqj-rqcc-2cmp`, `GHSA-r28c-9q8g-f849`).
- **`next` (`9.3.4-canary.0 - 16.3.0-preview.10`, Severity: MODERATE):** Direct runtime dependency via vendored `postcss`.
- **Upstream Fix & Trade-off:** Safe non-breaking `sharp` fix was already applied in Stage 5F (`0.34.5 → 0.35.6`). Remaining `postcss`/`next` fix reports `next@16.5.3` (`isSemVerMajor: true`, breaking upgrade across React 19 / R3F / Tailwind 4). No safe compatible semver-minor fix exists inside `next@15.x` as of `npm audit` metadata.
- **Runtime Exposure Assessment:** `postcss` executes during Next.js CSS compilation of static author-authored stylesheets (`globals.css`), not on untrusted runtime CSS input or user-controlled `sourceMappingURL` paths, yielding low practical exploitation risk on the deployed static/SSR frontend—though scheduled migration to Next 16 remains recommended post-submission. *(No vulnerabilities were suppressed or altered.)*

### Secrets, Public Access & Deployment Config
- Secret pattern regex scan across `apps/`, `docs/`, `README.md`, `.gitignore`, and PDF found `0` matches; `.env` is absent/untracked (only placeholder `.env.example` files exist).
- `grep` over `apps/web/src` and `apps/api/app` text files found `0` local `/Users/` paths.
- Backend `config.py` forbids `ALLOWED_ORIGINS=*` in production, requires explicit origin allowlists, enforces rate limiting (`120/min`) and body caps (`16 KB`), and exposes zero admin or auth endpoints.
- Frontend works offline cleanly without `NEXT_PUBLIC_API_BASE_URL` or any paid API/service (`₹0/$0`).

### Live Cross-Viewport Browser Verification (`http://127.0.0.1:3100`)
- Verified Prologue autonomous animation (`Live · Auto-Playing`), Pause/Play/Replay, Chapters 01–06 + Epilogue flow, Plain English vs. Deep Science toggles, Chapter 04 protected 3D/2D controls, inline `GlossaryProse` + `GlossaryDrawer` (`Escape` restores focus cleanly to originating `VEGF-A` link), `KnowledgeCheck`, `CitationDrawer` copy, `Motion: Reduced` footer toggle, `Verified Stage 1 Snapshot` offline operation, `0` console errors, and `16/16` HTTP `200 OK` responses (`0` port-8000 calls).
- Responsive `boundingBox()` checks confirmed `html`/`body` matched exact viewport width across `1440×900`, `1280×800`, `768×1024`, `390×844` (Ch. 04 canvas `328×230` px), and `360×800` (Ch. 04 canvas `298 × 225` px, `horizScrollMovedX: false`).
- **Sandbox Measurement Limits:** `page.evaluate()` (`scrollWidth`) and `page.emulateMedia()` (`prefers-reduced-motion`) are unsupported in this sandbox browser API; horizontal containment was verified via element bounding boxes + horizontal scroll attempts, and reduced-motion via Vitest + `matchMedia` listeners + CSS + UI toggle.

---

## 7. Git & Release State Summary

- **Current Branch & Remote:** `main`, tracking `origin/main` (`https://github.com/jhemanth-rgb/THE-SIGNAL.git`) at baseline commit `97538de`.
- **Working Tree State:** Uncommitted local changes spanning Stages 5B–5G across `apps/web/`, `docs/`, and root `Hemanth_Bevacizumab_Studio5b_Process_Note.pdf` (preserved intact; not committed/pushed per Stage 5G freeze).
- **GitHub Visibility Warning:** `gh` CLI was not installed in this environment to confirm visibility via API; because earlier session telemetry noted `THE-SIGNAL` appeared public on GitHub, the user **must** confirm or set repository visibility to **PRIVATE** directly in GitHub Settings before any push.
