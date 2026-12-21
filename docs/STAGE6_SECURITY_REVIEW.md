# THE SIGNAL — Stage 6 Security & Dependency Review

**Review Date:** 2026-12-21  
**Scope:** Baseline commit `97538de` + all Stage 5B/5C changes (`apps/web/`, `apps/api/`, `.gitignore`, `.env.example`)  
**Policy:** Zero secret exposure, zero paid security tooling, honest disclosure of transitive findings without blind upgrades.

---

## 1. Secret, Privacy & `.gitignore` Audit

- **Secret & Debug Code Scan (`grep` across `apps/web/src`, `apps/api/app`, `docs/`):** **`0` findings** (zero API keys, tokens, PEM blocks, passwords, `debugger`, `console.log`, `/Users/`, `/tmp/`, or `/home/` paths in source or docs).
- **On-Disk `.env` Verification:** Confirmed zero live `.env` or `.env.local` files exist in root, `apps/web/`, or `apps/api/`; only `.env.example` placeholder templates are present.
- **`.gitignore` Verification (`git check-ignore -v`):** Explicitly verified `.env`, `.env.local`, `.next/`, and `.venv/` are ignored by `.gitignore`.

---

## 2. Production Frontend Dependencies (`npm audit --omit=dev`)

**Observed Output (`apps/web`):** `0 critical`, `2 high`, `1 moderate` (`total: 3`).  
Direct project version: `next@15.5.31` (patched against Stage 4 React/RSC advisories including `CVE-2025-66478` and `CVE-2025-55182`).

| Package | Severity | Path & Exact Advisories | Actual Reachability & Remediation Decision |
|---|---|---|---|
| **`postcss`** (`<=8.5.22`, installed `8.4.31`) | **High** (transitive) + **`next` Moderate** cascade | `node_modules/next/node_modules/postcss`<br>• `GHSA-qx2v-qp2m-jg93` (CSS stringify `</style>` XSS)<br>• `GHSA-6g55-p6wh-862q` / `GHSA-fxqj-rqcc-2cmp` / `GHSA-r28c-9q8g-f849` (arbitrary `.map`/file read via untrusted `sourceMappingURL` comments)<br>• Remediation flagged by npm: `next@16.5.3` (**major version bump**) | **Not reachable in production runtime.** `postcss` runs solely at build time (`next build`) over trusted first-party CSS (`globals.css`, `tokens.css`), never parses untrusted runtime CSS, and `productionBrowserSourceMaps: false`. **Decision:** Do NOT blindly jump to `Next.js 16` before release; retain verified `15.5.31` and re-evaluate Next 16 migration separately after initial deployment. |
| **`sharp`** (`<=0.35.5-rc.1`, installed `0.34.5`) | **High** (transitive under `next@15.5.31`) | `node_modules/sharp`<br>• `GHSA-f88m-g3jw-g9cj` (`libvips`)<br>• `GHSA-rgj7-g3m4-5g8c` (`libheif`)<br>• `GHSA-wq5f-xc86-pv6w` (`librsvg` CVE-2026-96889) | **Not reachable in production runtime.** `next.config.ts` enforces `images: { unoptimized: true }` and THE SIGNAL serves zero remote/user-uploaded raster images through `next/image` optimization endpoints (only SVG, Canvas, and WebGL). **Decision:** Keep locked baseline (`npm audit` tracked cleanly; zero runtime exposure). |

---

## 3. Backend Python Dependencies & Runtime Security

- **Package Integrity (`apps/api/.venv/bin/pip check`):** `No broken requirements found.` (`fastapi 0.168.3`, `pydantic 2.14.4`, `pydantic-settings 2.16.4`, `starlette 1.11.2`, `uvicorn 0.58.0`, `httpx 0.29.0`).
- **Docker Target (`python:3.12-slim`):** Runs as non-root `appuser`, sets `ENVIRONMENT=production` (disabling `/docs`, `/redoc`, `/openapi.json`, hiding detailed tracebacks, and raising `ValueError` if `*` appears in `ALLOWED_ORIGINS`).
- **Public API Guardrails:** Strict `Path` regex validation (`^[a-z0-9-]+$` and `^REF-[A-Z0-9-]+$`), per-IP sliding-window rate limiter (`120/min`, exempting `/health` & `/ready`), `16 KB` body size cap, and security headers verified by `pytest` (`test_snapshot_and_security.py`).
- **Frontend HTTP Security Headers (Live Verified on `http://127.0.0.1:3100/`):** `content-security-policy`, `x-content-type-options: nosniff`, `x-frame-options: DENY`, `referrer-policy: strict-origin-when-cross-origin`, `cross-origin-opener-policy: same-origin`, and `permissions-policy`.
