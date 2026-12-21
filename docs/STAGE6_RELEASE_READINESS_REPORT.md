# THE SIGNAL — Stage 6 Release Readiness Report

**Release Review Date:** 2026-12-21  
**Baseline Commit:** `97538de19823fb1a756ed55a5515d840123bd878` (`main`)  
**Target Hosting:** Vercel Hobby (`apps/web/`, **₹0 / \$0**) + Railway Free (`apps/api/`, **₹0 / \$0**)  
**Approval Gate Status:** Ready for release commit and push to private `origin/main`, followed by Vercel + Railway deployment upon explicit user approval.

---

## 1. Deployment Configuration Audit

| Component | File / Setting Reviewed | Verified Configuration & Readiness |
|---|---|---|
| **Vercel Frontend** | `apps/web/vercel.json` | `{ "framework": "nextjs", "installCommand": "npm install", "buildCommand": "npm run build" }`. Root Directory must be set to `apps/web` in Vercel project settings. |
| **Frontend Env** | `apps/web/.env.example` | Only `NEXT_PUBLIC_API_BASE_URL` and optional `NEXT_PUBLIC_SITE_URL` documented; zero secrets in `NEXT_PUBLIC_*`. Unsetting `NEXT_PUBLIC_API_BASE_URL` (or Railway downtime) automatically uses `snapshot.v1.json`. |
| **Frontend Headers & Images** | `apps/web/next.config.ts` | Strict CSP (`connect-src 'self' https: ...`), `X-Frame-Options: DENY`, `nosniff`, `COOP: same-origin`, `Permissions-Policy`, `poweredByHeader: false`, `productionBrowserSourceMaps: false`, `images: { unoptimized: true }`. |
| **Railway Backend** | `apps/api/Dockerfile` & `apps/api/railway.toml` | Root Directory: `apps/api`. Builds `python:3.12-slim` with non-root `appuser`, `ENVIRONMENT=production` (disables `/docs`, `/redoc`, `/openapi.json`; forbids `*` CORS), binds `--host 0.0.0.0 --port ${PORT:-8000}` with `--proxy-headers`, health probe at `/health` (`60s` timeout). |
| **Backend Env & CORS** | `apps/api/.env.example` & `app/core/config.py` | Production must set `ENVIRONMENT=production` and exact comma-separated `ALLOWED_ORIGINS` matching the deployed Vercel URL (no `*` wildcard). Default `RATE_LIMIT_PER_MINUTE=120`, `MAX_REQUEST_BODY_BYTES=16384`. |

---

## 2. Public Access & Offline Resilience Verification

- **No Authentication Gate:** Fresh `GET http://127.0.0.1:3100/` returns `HTTP 200 OK` immediately showing *"A story of the signal that helps tumours grow."* and footer *"Public open access — no sign-in required."* No Vercel Deployment Protection auth gate is to be enabled on the production URL.
- **Snapshot Resilience:** With `apps/api` completely stopped (`NEXT_PUBLIC_API_BASE_URL` unset), `loadSignalContent()` serves the Stage 1/4 validated snapshot (`Dataset 2026.12.21-stage4 · SHA-256 8368fd7608a8`), ensuring 100% core functionality if Railway sleeps or experiences cold starts.
- **Autonomous Motion & Accessibility:** Prologue canvas runs automatically on fresh desktop (`1440×900`) and mobile (`390×844`) loads (`data-animating="true"`, canvas visible above mobile fold at `y=636.68px`), and `"Motion: Auto / Reduced"` pauses animation and activates 2D `PDB 1BJ1` structural projection cleanly.

---

## 3. Scientific Integrity Verification

1. **Extracellular Target:** Confirmed across chapters, `KnowledgeCheck`, and `BeforeAfterComparison` that Bevacizumab binds soluble VEGF-A (never tumour cells directly and never VEGFR-2 receptors).
2. **PDB `1BJ1` Scope:** Confirmed 3D/2D annotations state `PDB 1BJ1` (`2.40 Å` X-ray) is the crystallized `E. coli`-expressed Fab-12 + VEGF-A (`14–107`) complex, lacking the CHO-expressed full-length IgG1 Fc stem.
3. **`~93% Human / ~7% Murine` Precision:** Explicitly documented inside Stage 04 (`Presta et al., 1997`) as full-length amino-acid sequence composition, not a geometric split in `PDB 1BJ1`.
4. **Educational Model Discipline:** Chapter 05 slider/indices contain no clinical efficacy/inhibition/occupancy percentages and state *"Simplified model does not measure clinical efficacy, receptor occupancy, or tumour response."*
5. **Plain English Safety Visibility:** Chapter 06 *Misconception Guardrails* (`GRD-*`), regulatory distinction (7 approved vs. 2011 withdrawn breast cancer), IV timeline, and FDA Boxed Warnings (`GI perforation`, `>=28-day surgical hold`, `hemorrhage`) remain unconditionally visible in both Plain English and Deep Science modes.

---

## 4. Final Verification Matrix (Stage 6 Run)

| Verification | Command / Target | Result |
|---|---|---|
| Backend `pytest` | `apps/api/.venv/bin/pytest -v` | **25 passed, 0 failed** (`0.32s`) |
| Snapshot integrity | `python -m app.services.snapshot --verify` | **PASSED** (`exit 0`) |
| Frontend Vitest | `apps/web`: `npm test -- --run` | **4 files / 22 tests passed, 0 failed** (`2.14s`) |
| Strict TypeScript | `apps/web`: `npx tsc --noEmit` | **0 errors** |
| ESLint | `apps/web`: `npm run lint` | **0 errors/warnings** |
| Production Build | `apps/web`: `npm run build` | **PASSED** (`/` `43.7 kB`, First Load JS `147 kB`) |
| Browser Desktop (`1440×900`) | `http://127.0.0.1:3100/` | **HTTP 200**, `0` console errors, `0` failed requests, security headers present, autonomous motion + reduced-motion parity verified |
| Browser Mobile (`390×844`) | `http://127.0.0.1:3100/` | **HTTP 200**, `0` overflow (`width: 390`), Prologue canvas visible at `y=636.68px`, Stage 04 `1BJ1` canvas `328×283px` unclipped, `0` console errors |

---

## 5. Exact Release Diff Since Baseline `97538de`

- **Code Dependencies (`package.json`, `package-lock.json`, `requirements.txt`):** **0 changes**.
- **Scientific Data (`apps/api/app/data/`):** **0 changes**.
- **Modified (11 files, `+722 / -178`):** `CitationDrawer.tsx`, `EditorialShell.tsx`, `EditorialShell.test.tsx`, `LivingBiologicalCanvas.tsx`, `Molecular1BJ1Fallback.tsx`, `Molecular1BJ1Viewer.tsx`, `PrologueSection.tsx`, `SpecimenStage.tsx`, `SpecimenStage.test.tsx`, `TopNavBar.tsx`, `docs/PROJECT_ROADMAP.md`.
- **New Untracked Components & Docs (9 files including Stage 6 reports):**
  - Components: `BeforeAfterComparison.tsx`, `GlossaryDrawer.tsx`, `KnowledgeCheck.tsx`.
  - Docs: `STAGE5B_EXPERIENCE_EXCELLENCE_AUDIT.md`, `STAGE5B_PRIORITY_IMPROVEMENTS.md`, `STAGE5C_IMPLEMENTATION_REPORT.md`, `STAGE5C_TEST_REPORT.md`, `STAGE6_RELEASE_READINESS_REPORT.md`, `STAGE6_SECURITY_REVIEW.md`.
