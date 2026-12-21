# THE SIGNAL — Stage 5A Deployment Readiness Report

**Report Date:** 2026-12-21  
**Deployment Status:** **NOT DEPLOYED** (readiness gate only; zero accounts connected, zero commits/pushes, ₹0 spend).

---

## 1. Executive Verdict

- **Can Vercel host the frontend for ₹0?** **YES.** `apps/web` builds cleanly as a static/ISR Next.js `15.5.31` site (`139 kB` First Load JS, `0` source maps) with zero credit card required and full public access when Production Deployment Protection is off.
- **Can Railway host the backend for ₹0?** **YES, with documented Free-tier constraints.** Railway's ongoing `$0/month` Free plan provides `$5/month` usage credits (after the 30-day `$5` Trial) without requiring a credit card, but containers **sleep after ~5–10 minutes idle** and cap at `1 vCPU / 0.5 GB RAM`. Because THE SIGNAL's frontend loads `snapshot.v1.json` natively without blocking on Railway, cold-start sleep or credit exhaustion never breaks the public experience.

---

## 2. Security & Dependency Resolution Summary

- **Dependency Paths Traced (`npm ls`):**
  - `postcss@8.4.31` ← nested inside `next@15.5.31` (build-time CSS compiler only; no runtime user-CSS parsing).
  - `sharp@0.34.5` ← optional dependency of `next@15.5.31` (uninvoked because `images: { unoptimized: true }` is set).
  - `vitest@3.2.7` / `tinypool@1.1.1` / `@vitest/mocker@3.2.7` ← devDependencies only (`vitest@5.1.2` requires `vite@^8.0.0`, incompatible with `@vitejs/plugin-react@4.4.1` without major toolchain upgrade).
- **Post-Patch Production Audit (`npm audit --omit=dev`):** **0 critical** vulnerabilities (`total: 3`: `2 high` in `postcss`/`sharp`, `1 moderate` in `next` referencing `postcss`).

---

## 3. Build, Runtime & Configuration Verification

| Check | Result | Notes |
|---|---|---|
| Backend `pytest -v` | **25 PASSED / 0 FAILED** (`0.29s`) | Full API, provenance, CORS, rate-limit, and error-handling tests. |
| Snapshot Verification | **PASSED** | `version=2026.12.21-stage4`, `sha256=8368fd7608a83e0c3b9af66e0257de788ce6b941c08a365f0452f68dce756571`. |
| Frontend `vitest run` | **17 PASSED / 0 FAILED** (`1.24s`) | Offline snapshot fallback, PDB `1BJ1`, autonomous opening, reduced-motion, Chapter 06 filters. |
| TypeScript & ESLint | **PASSED (`0` errors)** | `tsc --noEmit` & `next lint`. |
| Production `next build` | **PASSED** | `Next.js 15.5.31` + `React 19.1.10`, Route `/` `36.5 kB`, First Load JS `139 kB`. |
| Python 3.12 vs 3.14 Compatibility | **VERIFIED & HARDENED** | `requirements.txt` pins `fastapi>=0.135.0,<1.0.0` so Starlette `HTTP_413_CONTENT_TOO_LARGE` / `HTTP_422_UNPROCESSABLE_CONTENT` resolve in `python:3.12-slim` Docker builds; `Dockerfile` adds `--proxy-headers`. |

---

## 4. Required Environment Variables

- **Vercel (`apps/web`):** `NEXT_PUBLIC_API_BASE_URL` (optional Railway HTTPS URL; blank = pure snapshot mode), `NEXT_PUBLIC_SITE_URL` (optional). Zero secrets.
- **Railway (`apps/api`):** `ENVIRONMENT=production`, `LOG_LEVEL=INFO`, `ALLOWED_ORIGINS=https://<your-vercel-domain>.vercel.app`, `RATE_LIMIT_PER_MINUTE=120`, `MAX_REQUEST_BODY_BYTES=16384`. Zero secrets.

---

## 5. Public No-Sign-In Verification Strategy (For Stage 5B Execution)

1. Deploy `apps/api` to Railway Free Plan and confirm `/health` + `/ready` return `200 OK` and `/docs` returns `404`.
2. Deploy `apps/web` to Vercel Hobby with Deployment Protection disabled on Production (`Only Preview` or `Off`).
3. Open the Vercel Production URL in a **signed-out / incognito browser** on desktop and mobile; verify `200 OK` with zero login prompt, autonomous opening animation active, `PDB 1BJ1` 3D/2D operational, and external Lighthouse audit passing.

**Blockers:** None for ₹0 readiness. Awaiting explicit user authorization before creating accounts/deployments in Stage 5B.
