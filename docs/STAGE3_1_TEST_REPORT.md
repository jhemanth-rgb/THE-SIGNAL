# THE SIGNAL — Stage 3.1 Autonomous Cinematic Experience Report

**Execution Date:** 2026-12-21  
**Workspace:** `apps/web/` (Next.js 15.3.4, React 19.1.0, Three.js 0.175.0, `@react-three/fiber` 9.1.2, Vitest 3.1.2)

---

## 1. Automated Verification Summary

Executed inside `apps/web/` after all Stage 3.1 edits:

| Check | Command | Outcome | Notes |
|---|---|---|---|
| **Vitest Suite** | `npm test` | **17 PASSED / 0 FAILED** (`4 files`) | Added 2 Stage 3.1 tests in `SpecimenStage.test.tsx`: fresh-load autonomous `data-animating="true"` without clicking Play + explicit Pause retention, and `prefers-reduced-motion: reduce` static suppression (`data-animating="false"`). |
| **TypeScript Strict** | `npm run typecheck` | **PASSED** | `0` errors. |
| **ESLint** | `npm run lint` | **PASSED** | `No ESLint warnings or errors`. |
| **Production Build** | `npm run build` | **PASSED** | Route `/` `36.3 kB`, First Load JS `138 kB` (R3F code-split via `next/dynamic`, `ssr: false`). |

---

## 2. Fresh-Session Browser Acceptance Testing (`http://localhost:3000`)

Executed in a fresh browser session against `next start` with Railway offline:

1. **Fresh Load Without Clicking Anything (`1440x900` Desktop) — PASSED:**
   - Opened `http://localhost:3000` (`200 OK`) with zero clicks.
   - Confirmed `Live · Auto-Playing` and `data-animating="true"` immediately; `data-frame-ticks` advanced autonomously from `"0"` to `"7"` over `1.6s` with visible displacement of VEGF-A dimers, Bevacizumab scouts, and lumen red blood cells.
2. **Scroll-Linked Progression & Autonomous PDB `1BJ1` Entrance (`1440x900`) — PASSED:**
   - Natural scroll progressed continuously through `STAGE 01 → 02 → 03 → 04`.
   - Upon entering Chapter 04, the 3D PDB `1BJ1` WebGL viewer began autonomous gentle rotation and explanatory sequencing (`Sequence 1/3 · VEGF-A Homodimer (Chains V, W)`) with zero blank black frames.
3. **Explicit Pause / Resume & Tab Visibility — PASSED:**
   - Clicking `Pause` in both Prologue (`data-frame-ticks` held steady at `"73"` across `13.4s`) and Chapter 04 (`data-animating="false"` across `15.4s`) halted animation without auto-overriding; clicking `Play` resumed smoothly.
4. **Reduced Motion Parity (`Motion: Reduced` + `prefers-reduced-motion`) — PASSED:**
   - Toggling `Motion: Reduced` stopped autonomous frame ticks (`"8"` → `"8"`), displayed `REDUCED MOTION`, and rendered Chapter 04's static 2D coordinate projection fallback of PDB `1BJ1`.
5. **Mobile Fresh Load (`390x844`, No Clicks) — PASSED (After Lifecycle Fix):**
   - Initial test uncovered an offscreen `IntersectionObserver` `rAF` stall when the Prologue canvas mounted below the `844px` mobile fold.
   - **Fix Applied:** Added `scheduleNextFrame()` restart on `IntersectionObserver` entry and `visibilitychange` return, and moved `scrollProgress` to a ref so scrolling never resets particle state.
   - **Re-Verified:** Fresh mobile reload (`390x844`, zero clicks) scrolled into view automatically advanced `data-frame-ticks` from `"0"` to `"10"` over `1.6s` with visible particle/lumen movement and `0` horizontal overflow.
6. **Console Health:** **0 console errors** across all steps.

---

## 3. Known Limitations

- `page.emulateMedia()` is unsupported by the sandboxed webview runner, so OS-level `prefers-reduced-motion` was verified in Vitest (`SpecimenStage.test.tsx`) while interactive reduced-motion parity (`Motion: Reduced`) was verified in the live browser.
- No deployment, commit, or push occurred; `next@15.3.4` patch upgrade remains scheduled before Stage 5 deployment.
