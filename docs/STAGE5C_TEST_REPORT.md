# THE SIGNAL — Stage 5C Test & Verification Report

**Execution Date:** 2026-12-21  
**Build Under Test:** Stage 5C working tree built on top of `97538de` (`Next.js 15.5.31`, `React 19.1.10`, `Python 3.14.2` local venv)  
**Target Server:** `http://127.0.0.1:3100/` (`next start` production build)

---

## 1. Automated Backend, Frontend & Build Verification

| Suite / Check | Exact Command | Outcome | Notes |
|---|---|---|---|
| **Backend API & Provenance** | `apps/api/.venv/bin/pytest -v` | **25 PASSED, 0 FAILED** (`0.32s`) | Includes anti-misrepresentation, missing/duplicate citation, security headers, rate limits, and `/ready` checks (`1` Starlette `httpx` warning). |
| **Snapshot Reproducibility** | `apps/api/.venv/bin/python -m app.services.snapshot --verify` | **PASSED** (`exit 0`) | Matches `apps/api/app/data/snapshot.v1.json`. |
| **Frontend Test Suite** | `apps/web`: `npm test -- --run` (Vitest `v3.2.7`) | **4 files / 22 TESTS PASSED, 0 FAILED** (`2.13s`) | `pdb1bj1.test.ts` (2), `content.test.ts` (5), `SpecimenStage.test.tsx` (6), `EditorialShell.test.tsx` (9). Zero React `act` warnings. |
| **Strict TypeScript** | `apps/web`: `npx tsc --noEmit` | **PASSED** (`0` errors) | Strict mode with `noUncheckedIndexedAccess: true`. |
| **ESLint** | `apps/web`: `npm run lint` | **PASSED** (`0` errors/warnings) | Standard Next.js 15 `next lint` deprecation informational message only. |
| **Production Build** | `apps/web`: `npm run build` | **PASSED** | Synced snapshot (`8368fd7608a8`), `/` = `43.7 kB`, First Load JS = `147 kB`, static prerender (`5m` ISR). |

---

## 2. Live Browser Acceptance Across 5 Viewports (`http://127.0.0.1:3100/`)

Executed in headless Chromium against the production `next start` build:

- **Console Errors:** `0` across all inspected viewports and interactions.
- **Failed HTTP Requests:** `0` across all inspected requests (`HTTP 200`, verified across both full walkthrough `50/50` and post-CSS polish verification `32/32`).

### Viewport Acceptance Summary

| Viewport | Overflow (`scrollWidth <= width`) | Key Verified Measurements & Functional Checks |
|---|---|---|
| **1440×900 (Desktop)** | **0px overflow** (`1440px`) | • Fresh `y=0` load: Prologue `LivingBiologicalCanvas` auto-playing (`data-animating="true"`, ticks `1 → 11` in `1.6s`).<br>• Stage 01 vs. Stage 02 visually differentiated (`HOMODIMER GEOMETRY` vs. `QUIESCENT ENDOTHELIAL LINING`).<br>• Stage 04 sticky card: `y=70`, bottom `776.21px` (fits completely inside `900px`), `651×295px` 3D canvas renders unclipped full `PDB 1BJ1` hexamer across rotation.<br>• Tested `"Switch to 2D"` ↔ `"Switch to 3D"`, `GlossaryDrawer` (`12/12`, search `"Normalization"`, `Technical`, `Escape` focus return), `Before & After VEGF-A Signalling Intercept`, `Plain English` collapsed claims vs. `Deep Science`, 3-question `KnowledgeCheck`, `"In 30 Seconds"` closing synthesis, Epilogue ledger filters (`3/14` / `11/14` / `14/14`) + `"Copy citation"`, and `"Motion: Auto / Reduced"` footer toggle. |
| **1280×800 (Desktop)** | **0px overflow** (`1280px`) | • Single-row `1280×65px` navbar with all chapter steppers and `Glossary`.<br>• Stage 04: all 5 actor buttons (`y=570..598px`) and full annotation + composition card (`y=606..795.21px`) sit inside `800px`; outer card bottom border/padding sits at `y=812.21px` (`+12.21px`). |
| **768×1024 (Tablet)** | **0px overflow** (`768px`) | • `768×65px` bar with `Chapters 1/8` drawer; Prologue canvas `686×342px`. |
| **390×844 (Mobile)** | **0px overflow** (`390px`) | • Fresh `y=0` load: Prologue canvas visible inside initial viewport (`y=635.68px`, `91.8%` visible above `844px`, `data-animating="true"`).<br>• Off-screen mobile chapters render `Optical Stage Standby` (`4` at `y=0`) and mount cleanly on scroll (`0` left unmounted after scroll).<br>• Chapter 04 3D box width measured **`330px`** (`height=285px`, `>= 320px` target met; crisp unclipped 3D complex visible in `final_step_18.png`). |
| **360×800 (Mobile)** | **0px overflow** (`360px`) | • Fresh `y=0` load: Prologue canvas visible above the fold (`y=670.94px`, `129.06px` visible inside `800px`).<br>• Full-screen `Narrative Index` Chapters drawer opens at `360×800px` and navigates cleanly to `#chapter-04`. |

---

## 3. Unverified Items (Honest Scope Boundary)

- Native VoiceOver/NVDA screen-reader walkthrough and automated Lighthouse CLI scores were not executed in headless webview; keyboard focus, ARIA labels, and live announcements were verified via DOM/Vitest and interactive browser checks.
- Cross-origin production `live_api` hydration between deployed Vercel and Railway origins awaits deployment authorization.
