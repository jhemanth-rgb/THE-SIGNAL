# THE SIGNAL — Stage 4 Hardening & Verification Test Report

**Execution Date:** 2026-12-21  
**Backend:** `apps/api/` (`25 passed` in `0.39s`) | **Frontend:** `apps/web/` (`Next.js 15.5.31`, `17 passed` in `1.09s`)

---

## 1. Tests Executed & Results

| Suite / Tool | Scope | Result |
|---|---|---|
| `apps/api/.venv/bin/pytest -v` | 25 backend tests (endpoints, schemas, provenance, duplicate/missing/overclaim negative tests, snapshot SHA-256, CORS, rate-limit, security headers) | **25 PASSED / 0 FAILED** (`0.39s`) |
| `apps/api/.venv/bin/python -m app.services.snapshot --verify` | Snapshot hash `8368fd7608a83e0c3b9af66e0257de788ce6b941c08a365f0452f68dce756571` vs updated `2026.12.21-stage4` datasets | **PASSED** (`exit 0`) |
| `npm run sync:snapshot` | Byte-for-byte sync into `apps/web/src/data/snapshot.v1.json` | **PASSED** |
| `npm test` (`vitest run`) | 4 files, 17 tests (`pdb1bj1.test.ts`, `content.test.ts`, `SpecimenStage.test.tsx`, `EditorialShell.test.tsx`) | **17 PASSED / 0 FAILED** (`1.09s`) |
| `npm run typecheck` (`tsc --noEmit`) | Strict TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`) | **PASSED** (`0` errors) |
| `npm run lint` (`next lint`) | ESLint + Next.js core-web-vitals rules | **PASSED** (`0` warnings/errors) |
| `npm run build` | Production static/ISR Next.js `15.5.31` build | **PASSED** (`/` `36.5 kB`, First Load JS `139 kB`) |
| `npm audit --omit=dev` | Production dependency vulnerability audit | **0 critical** (`2 high` transitive in uninvoked `sharp`/build-time `postcss`, `1 moderate`) |
| Live Browser Inspection (`http://localhost:3000`) | CSP & security headers, zero console errors, keyboard 3D rotation (`⟲ 30°`/`⟳ 30°` + Arrow keys), `REF-FDA-PI` `BLA 125085` focus return on `Escape`, mobile `390x844` autonomous ticks (`0 → 9`) & zero overflow | **PASSED** (`0` console/CSP errors) |

---

## 2. Issues Found & Fixed During Stage 4

1. **Critical Dependency Vulnerabilities (`CVE-2025-66478` / `CVE-2025-55182`):** Upgraded `next` (`15.3.4 → 15.5.31`), `react`/`react-dom` (`19.1.0 → 19.1.10`), `zod` (`3.24.4 → 4.6.7`), `vitest` (`3.1.2 → 3.2.7`), and `eslint` (`9.25.1 → 9.39.5`).
2. **Missing Frontend Security Headers / CSP / Source Map Setting:** Added strict CSP, `nosniff`, `DENY`, `COOP: same-origin`, `Permissions-Policy`, and `productionBrowserSourceMaps: false` in `apps/web/next.config.ts`.
3. **Outdated FDA Label Revision String:** Updated `REF-FDA-PI` across `apps/api/app/data/` and `snapshot.v1.json` to `BLA 125085 (DailyMed Rev. 10/2026; Sec. 1.1 rev. 09/2022)` and verified `0` insertion codes in PDB `1BJ1` plus added *E. coli* vs. CHO expression provenance note.
4. **3D Keyboard Rotation & Dialog Focus Return:** Added keyboard `ArrowLeft`/`ArrowRight` + `"⟲ 30°"` / `"⟳ 30°"` controls to `Molecular1BJ1Viewer` / `SpecimenStage`, restored focus on `CitationDrawer` close, improved muted-label contrast on dark surfaces, and smoothed lateral drift for capped VEGF-A ligands.

---

## 3. Remaining Risks & Deferred Items

- **Deferred to Stage 5:** Production Vercel + Railway deployment, live Railway CORS binding to the Vercel production domain, and external Lighthouse audit on the deployed HTTPS URL.
- **Residual Tooling Limitations:** `page.evaluate()` and `page.emulateMedia()` are unsupported in the sandboxed webview runner; OS `prefers-reduced-motion` was verified via Vitest and runtime reduced-motion parity was verified via the `"Motion: Auto / Reduced"` toggle.
