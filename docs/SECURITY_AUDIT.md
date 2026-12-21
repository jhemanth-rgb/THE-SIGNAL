# THE SIGNAL — Stage 4 Security & Dependency Audit

**Audit Date:** 2026-12-21  
**Scope:** Frontend (`apps/web/`), Backend (`apps/api/`), Runtime Headers, CSP, Secrets, and Public Access Model.

---

## 1. Dependency & Advisory Remediation (`apps/web/`)

### Pre-Patch Baseline Findings (`npm audit` on Stage 3 lockfile)
- **9 total vulnerabilities** (`3 critical`, `3 high`, `1 moderate`, `2 low`), notably:
  - `next@15.3.4` + `react@19.1.0`: **CVE-2025-66478 / CVE-2025-55182** (`GHSA-9qr9-h5gf-34mp`, CVSS 10.0 Critical RSC Flight protocol RCE), plus Image Optimization RCEs and `postcss`/`sharp` advisories.
  - `zod@3.24.4`: High (`GHSA-mrhx-c7xc-m3w5`).
  - `vitest@3.1.2` / `tinypool` / `eslint@9.25.1` (devDependencies).

### Patches Applied
- Upgraded **`next` `15.3.4 → 15.5.31`** and **`eslint-config-next` `15.3.4 → 15.5.31`**.
- Upgraded **`react` & `react-dom` `19.1.0 → 19.1.10`** (latest patched `19.1.x` maintaining compatibility with `@react-three/fiber@9.1.2`).
- Upgraded **`zod` `3.24.4 → 4.6.7`**.
- Upgraded devDependencies **`vitest` `3.1.2 → 3.2.7`** and **`eslint` `9.25.1 → 9.39.5`**.

### Post-Patch Audit Status (`npm audit --omit=dev`)
- **Production Critical Vulnerabilities:** **0** (`{ info: 0, low: 0, moderate: 1, high: 2, critical: 0, total: 3 }`).
- **Remaining Production Transitive Findings (Analyzed & Mitigated):**
  1. `postcss <=8.5.22` (bundled inside `next@15.5.31`): Build-time CSS compiler only; no untrusted user CSS is parsed at runtime. Upgrading to `next@16.5.3` would introduce a major framework jump (`eslint-config-next` / toolchain breaking changes) and was deferred per compatibility policy.
  2. `sharp <=0.35.5-rc.1`: Optional Next.js image optimization binary; uninvoked because `images: { unoptimized: true }` is configured and zero `/_next/image` routes are used.
- **Dev-Only Remaining Findings:** `vitest@3.2.7` / `tinypool` (`vitest@5.1.2` requires `vite ^8.0.0` / `@vitejs/plugin-react@6.x`); strictly excluded from production runtime (`devDependencies` only).

---

## 2. Production Security Headers, CSP & Build Hardening (`apps/web/next.config.ts`)

Verified live via `curl -fsSI http://127.0.0.1:3000/` and browser `networkRequests()` with **0 CSP errors**:
- `Content-Security-Policy`: `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' https: http://127.0.0.1:8000 http://localhost:8000; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'` (note: no `unsafe-eval`).
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Cross-Origin-Opener-Policy: same-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `poweredByHeader: false` (`x-powered-by` verified absent).
- `productionBrowserSourceMaps: false` (**0 `.map` files** found in `.next/static/`).

---

## 3. Backend Security & Public Access Posture (`apps/api/`)

- **Zero Auth Walls & Zero Secrets:** Public read-only scientific endpoints + deterministic educational `/api/v1/simulation/signal-balance`; no admin routes, no database credentials, no API keys in client env (`NEXT_PUBLIC_API_BASE_URL` only).
- **CORS & Rate Limiting:** Production mode forbids `*` CORS origins, disables OpenAPI/Swagger (`/docs`, `/openapi.json` → `404`), enforces `16 KB` body limit (`413`) and sliding-window rate limit (`429`), and sets `nosniff` / `DENY` headers (`25 passed` in `pytest`).
