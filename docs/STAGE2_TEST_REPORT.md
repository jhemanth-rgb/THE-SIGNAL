# THE SIGNAL — Stage 2 Test & Visual Inspection Report

**Execution Date:** 2026-12-21  
**Workspace:** `apps/web/` (Next.js 15.3.4, React 19.1.0, TypeScript 5.8.3, Vitest 3.1.2)

---

## 1. Automated Checks Executed

All checks were re-executed after the final mobile navbar edit (`TopNavBar.tsx`):

| Check | Command | Outcome | Notes |
|---|---|---|---|
| **Snapshot Sync** | `npm run sync:snapshot` | **PASSED** | `content_hash=8c4daf37d90d...` matched `apps/api/app/data/snapshot.v1.json` byte-for-byte. |
| **Unit & Integration Tests** | `npm test` (`vitest run`) | **10 PASSED / 0 FAILED** | `src/lib/content.test.ts` (5 tests: offline snapshot load, byte parity, `ECONNREFUSED` fallback, malformed payload rejection, valid API hydration) + `src/components/EditorialShell.test.tsx` (5 tests: Prologue render without auth, direct chapter nav + `#chapter-04` hash, Plain/Deep toggle, CitationDrawer `PMID`/`PDB` + `Escape`, Chapter 06 `Withdrawn (1)` filter). |
| **TypeScript Strict Check** | `npm run typecheck` (`tsc --noEmit`) | **PASSED** | 0 errors (`strict: true`, `noUncheckedIndexedAccess: true`). |
| **ESLint Check** | `npm run lint` (`next lint`) | **PASSED** | `No ESLint warnings or errors`. |
| **Production Build** | `npm run build` | **PASSED** | Static prerender (`/` 11 kB, First Load JS 112 kB, `5m` revalidate). |

---

## 2. Browser Visual & Responsive Inspection (`http://localhost:3000`)

Executed via the Antigravity browser inspector against the running `next start` production server (with Railway backend offline, verifying offline snapshot resilience):

- **Public Access & Console Health:** Page loaded `200 OK` with zero sign-in walls and **0 console errors** reported in the browser HUD across initial load, toggles, chapter navigation, drawer interactions, and viewport resizes.
- **Desktop (`1440x900` & `1280x800`):**
  - Prologue rendered `"A story of the signal that helps tumours grow."` alongside the custom SVG optical motif without horizontal overflow (`scrollWidth <= innerWidth`).
  - Clicking `Deep Science` updated explanation prose; clicking `04` updated URL hash to `#chapter-04`, header subtitle, and sticky right `SpecimenStage` (`PLATE 04`, ~42%/58% split ratio).
  - Chapter 06 rendered warm archival stone plates with `FDA-Approved (7)` vs `Historical — Revoked 2011`; clicking `REF-MULLER-1998` / `REF-FDA-PI` opened `CitationDrawer` and `Escape` closed it.
  - Sequential `Tab` navigation displayed clear `:focus-visible` rings across controls.
- **Tablet (`768x1024`) & Mobile (`390x844`, `360x800`):**
  - Initial inspection caught crowding/clipping of `"THE SIGNAL"` next to the reading-depth toggle at `360px`–`390px`.
  - **Fix Applied & Re-Verified:** Updated `TopNavBar.tsx` to place `THE SIGNAL` + `Chapters X/8` on row 1 and the `Plain English / Deep Science` toggle on row 2 below `640px`. Re-inspection confirmed `"THE SIGNAL"` unclipped on a single line, zero wrapping inside buttons, **0 console errors**, and **no horizontal overflow** (`360px`, `390px`, `1440px`).

---

## 3. Known Limitations & Deferred Items

- **Next.js Security Advisory Note:** `npm install` flagged `next@15.3.4` (`CVE-2025-66478` warning in npm CLI); upgrading `next` and `eslint-config-next` to the latest patched `15.5.x` release is recommended before Stage 5 public Vercel deployment.
- **Deferred to Stage 3:** Full interactive 3D molecular stage (React Three Fiber / Three.js for `1BJ1` steric occlusion) and the live interactive Chapter 05 Signal Balance concentration scrubber are deferred to Stage 3.
- **Git / Deployment Status:** No Git repository initialized; no commits, pushes, or deployments were made.
