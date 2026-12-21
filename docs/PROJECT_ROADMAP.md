# THE SIGNAL — Stage-by-Stage Delivery Roadmap

**Document Status:** Stage 5C Complete (Experience Polish & Acceptance Verified) — Ready for Explicit Production Deployment Approval
**Constraint:** **₹0 / $0** total spend across development, hosting, and assets.  
**Completion Gate:** Stage 0–5C verified (scientific & DailyMed 10/2026 audit, PDB `1BJ1` 3D framing & integrity, GlossaryDrawer, Before/After qualitative comparison, KnowledgeCheck, `"In 30 Seconds"` closing synthesis, `Next.js 15.5.31` / `React 19.1.10`, `25` backend + `22` frontend tests, 5-viewport browser acceptance across `1440×900`, `1280×800`, `768×1024`, `390×844`, `360×800`); ready for explicit production deployment approval.

---

## Stage Overview

| Stage | Name | Primary Deliverable | Key Outcome |
|---|---|---|---|
| **Stage 0** *(Done)* | **Product & Creative Blueprint** | `docs/*.md` (8 foundational documents) | Verified science, selected concept, storyboard, design system, architecture. |
| **Stage 1** *(Done)* | **Scientific Content Registry & FastAPI Backend** | `apps/api/` + validated JSON content store + `pytest` suite | Versioned `/api/v1/*` API, startup provenance checks, deterministic `snapshot.v1.json`, health probes, Railway `Dockerfile`. |
| **Stage 2** *(Done)* | **Design System & Editorial Shell** | `apps/web/` core tokens, typography, split-stage layout, provenance drawer | Custom Obsidian/Stone visual foundation, Prologue optical motif, offline snapshot resilience, 0-error verified build. |
| **Stage 3 & 3.1** *(Done)* | **Autonomous Living Experience & PDB `1BJ1` 3D Stage** | Autonomous `LivingBiologicalCanvas.tsx`, viewport-aware `Molecular1BJ1Viewer.tsx` (`pdb-1bj1.json`), `Molecular1BJ1Fallback.tsx`, scroll choreography | Alive from Frame 1 without clicking Play on desktop & mobile, continuous branching vasculature, real 2.4 Å PDB `1BJ1` 3D/2D viewer, Pause/Resume/Reduced Motion parity. |
| **Stage 4** *(Done)* | **Scientific Integrity, Security, Accessibility & Hardening** | `SCIENTIFIC_ACCURACY_AUDIT.md`, `ACCESSIBILITY_AUDIT.md`, `SECURITY_AUDIT.md`, `PERFORMANCE_AUDIT.md`, `STAGE4_TEST_REPORT.md` | Patched `Next.js 15.5.31` / `React 19.1.10` / `Zod 4.6.7`, CSP/security headers, DailyMed `10/2026` label update, keyboard 3D rotation & dialog focus restoration, `25` backend + `17` frontend tests passing. |
| **Stage 5A** *(Done)* | **Vercel + Railway Deployment Readiness** | `DEPLOYMENT_ARCHITECTURE.md`, `VERCEL_DEPLOYMENT_GUIDE.md`, `RAILWAY_DEPLOYMENT_GUIDE.md`, `FREE_TIER_COST_AUDIT.md`, `STAGE5A_READINESS_REPORT.md`, `vercel.json`, `railway.toml` | Verified ₹0 Hobby/Free tier eligibility, resolved dependency paths (`0` critical prod vulns), hardened Python 3.12 Docker proxy/headers, zero-auth public plan. |
| **Stage 5B** *(Done)* | **Experience Excellence Audit** | `STAGE5B_EXPERIENCE_EXCELLENCE_AUDIT.md`, `STAGE5B_PRIORITY_IMPROVEMENTS.md` | Candid 3-perspective audit (non-scientist, scientist, design/engineering) and P0–P2 improvement roadmap from live browser & codebase inspection. |
| **Stage 5C** *(Done)* | **Targeted Experience Polish** | `GlossaryDrawer.tsx`, `BeforeAfterComparison.tsx`, `KnowledgeCheck.tsx`, PDB `1BJ1` framing/mobile/disclosure upgrades, `STAGE5C_IMPLEMENTATION_REPORT.md`, `STAGE5C_TEST_REPORT.md` | Fixed `1BJ1` clipping (`330px` mobile width, full complex framing), activated 12-term glossary + citation filters/copy, mobile fold & off-screen standby, Before/After qualitative comparison, and `25` backend + `22` frontend tests passing across 5 viewports. |
| **Stage 5D** *(Done — Phases 1–3)* | **Cinematic Visual Storytelling Re-Art Direction** | `PrologueTissueEnvironment.tsx`, `VegfaMolecularPortrait.tsx`, `EndothelialMembraneScene.tsx`, `IntracellularCascadeScene.tsx`, elevated Ch. 05–06 & Epilogue, `STAGE5D_*.md` | Transformed Prologue through Epilogue into genuinely scale-distinct scientific environments while keeping Chapter 04 (`PDB 1BJ1`) untouched; `25` backend + `27` frontend tests + 5-viewport browser acceptance passing. |
| **Stage 6** *(Ready — Release Prep Verified)* | **Release Preparation & Live Deployment** | `STAGE6_RELEASE_READINESS_REPORT.md`, `STAGE6_SECURITY_REVIEW.md`, live Vercel + Railway | Source/dependency/config review complete; awaiting final release commit & public deployment authorization. |

---

## Detailed Stage Breakdown & Measurable Acceptance Criteria

### Stage 0 — Product & Creative Blueprint *(Current Stage)*
- **Scope:** Author all 8 documents in `docs/` (`SCIENTIFIC_RESEARCH_DOSSIER.md`, `MECHANISM_OF_ACTION.md`, `CREATIVE_DIRECTION.md`, `STORYBOARD.md`, `DESIGN_SYSTEM.md`, `TECHNICAL_ARCHITECTURE.md`, `PROJECT_ROADMAP.md`, `SCIENTIFIC_REFERENCES.md`).
- **Acceptance Criteria:**
  1. Every scientific statement maps to an authoritative FDA, EMA, or peer-reviewed citation (`PMID` / `DOI` / `PDB`).
  2. Facts, lay explanations, and visual metaphors are explicitly separated.
  3. Mechanism sequence covers all 6 steps without implying direct cancer-cell killing or guaranteed tumour starvation.
  4. Three genuinely distinct creative concepts are evaluated, and one is selected with rationale.
  5. Zero application scaffolding or generic templates created prematurely.

---

### Stage 1 — Scientific Content Registry & FastAPI Backend
- **Scope:** Initialize `apps/api/` (Python 3.12, FastAPI, Pydantic v2, pytest) and `content/` versioned JSON datasets (`citations.json`, `chapters.json`, `mechanism.json`, `indications.json`, `glossary.json`).
- **Measurable Acceptance Criteria:**
  1. `GET /health` and `GET /ready` return HTTP `200` with dataset version and validation status.
  2. `GET /api/v1/chapters`, `/mechanism`, `/indications`, `/citations`, and `/glossary` return strict Pydantic-typed payloads.
  3. `POST /api/v1/simulation/signal-balance` computes deterministic bounded mechanistic states (`0–100%` antibody level) and includes the non-starvation scientific disclaimer.
  4. Automated startup check + `pytest` fails if **any** claim lacks a valid `citation_id` or contains forbidden overclaim strings.
  5. `100%` of backend unit/contract tests pass (`pytest` exit code 0) and a `static-snapshot.json` export command generates the frontend build-time fallback.

---

### Stage 2 — Design System & Editorial Shell (`apps/web`)
- **Scope:** Initialize Next.js (App Router, TypeScript `strict: true`), self-hosted `Instrument Serif` + `Plus Jakarta Sans` + `IBM Plex Mono`, custom CSS token architecture (`tokens.css`), persistent top bar (`Plain English / Deep Science` toggle + chapter progress), split-stage layout, and inline Citation/Provenance Drawer.
- **Measurable Acceptance Criteria:**
  1. Zero third-party template kits or dashboard layouts; custom obsidian (`#080B10`) and archival stone (`#F3EFE6`) tokens match `DESIGN_SYSTEM.md`.
  2. Desktop (`≥1024px`) renders smooth `42% / 58%` split-stage with sticky optical viewport; mobile (`<768px`) renders stacked sticky viewport without horizontal overflow.
  3. Provenance drawer displays exact source citation (`PMID` / `FDA PI` section) when any inline reference pill is clicked.
  4. `tsc --noEmit`, ESLint, and `next build` pass with zero errors.

---

### Stage 3 — Interactive 2D/3D Mechanism & Scrollytelling Chapters
- **Scope:** Implement Prologue + Chapters 1–5 with custom 2D vector endothelial/vessel-wall scenes, the React Three Fiber 3D molecular intercept stage (`1BJ1` two-Fab VEGF-A capping & VEGFR-2 occlusion), and the interactive Chapter 5 Signal Balance scrubber.
- **Measurable Acceptance Criteria:**
  1. All 6 mechanism steps transition smoothly on scroll without scroll-jacking (`IntersectionObserver` + progressive scroll choreography).
  2. R3F 3D stage is dynamically imported (`ssr: false`) exclusively for Chapters 3–5 and renders smoothly (`≥50 fps` on standard laptop hardware) with procedural geometry (`<1.5 MB` total JS payload target).
  3. Full interactive 2D SVG fallback renders identically in logic when `prefers-reduced-motion: reduce` is enabled or WebGL is unavailable.
  4. Chapter 5 concentration slider (`0%–100%`) works via mouse, touch, and keyboard arrow keys, visibly deflecting capped VEGF-A complexes from VEGFR-2 receptors and tightening leaky vessel junctions.

---

### Stage 4 — Clinical Reality, Epilogue & Comprehensive QA
- **Scope:** Implement Chapter 6 (7 FDA indications explorer, `90m → 60m → 30m` IV schedule & 28-day surgical hold timeline, Boxed Warning cards, Myth vs. Evidence toggles) and Epilogue (1971–2020 discovery timeline, Leaky Pipes & Ocular insights, live Citation Ledger).
- **Measurable Acceptance Criteria:**
  1. All 7 FDA indications match `Avastin PI` (rev. 09/2022) accurately, including the adjuvant colon limitation and 2011 breast cancer revocation note.
  2. WCAG 2.1 AA contrast verified (`≥4.5:1` body, `≥3:1` graphical actors) across dark obsidian and warm stone bands; all interactive elements keyboard-reachable with visible focus rings.
  3. Automated Playwright/headless verification confirms zero console errors, zero broken internal links, and both Live-API and Fallback-Snapshot modes render cleanly.

---

### Stage 5 — Deployment, End-to-End Verification & Final Polish
- **Scope:** Deploy FastAPI backend to **Railway** and Next.js frontend to **Vercel** (₹0 tiers), connect production `NEXT_PUBLIC_API_URL` + strict CORS, and run end-to-end verification across desktop and mobile viewports.
- **Measurable Acceptance Criteria:**
  1. Railway `/health` and `/api/v1/meta` respond `200 OK` over HTTPS with verified CORS headers for the Vercel production URL.
  2. Vercel production URL passes Lighthouse checks (Performance ≥ 90 on editorial/2D baseline, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95).
  3. Total accrued infrastructure cost verified at **₹0 / $0**.
