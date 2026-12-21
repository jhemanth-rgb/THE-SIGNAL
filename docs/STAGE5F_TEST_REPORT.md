# THE SIGNAL — Stage 5F Test & Security Verification Report

**Date:** 2026-12-21  
**Target Branch:** Local workspace post-Stage 5F edits (uncommitted per release rules)  
**Verdict:** `READY WITH DOCUMENTED LIMITATIONS`

---

## 1. Exact Commands Executed & Actual Results

| Check | Exact Command | Outcome & Counts | Notes |
|---|---|---|---|
| **Backend Pytest Suite** | `.venv/bin/pytest -v` (in `apps/api`) | **25 passed**, 1 Starlette deprecation warning (`0.31s`, exit `0`) | Endpoints (`8`), provenance & anti-misrepresentation rules (`12`), snapshot & CORS/security (`5`). |
| **Snapshot Integrity** | `.venv/bin/python -m app.services.snapshot --verify` | **Passed** (exit `0`) | Verified `apps/api/app/data/snapshot.v1.json` (`content_hash=8368fd7608a8`). |
| **Frontend Test Suite** | `npm test -- --run` (in `apps/web`) | **4 files, 28 passed** (`2.71s`, exit `0`) | `pdb1bj1.test.ts` (`2`), `content.test.ts` (`5`), `SpecimenStage.test.tsx` (`10`), `EditorialShell.test.tsx` (`11`). |
| **TypeScript Check** | `npx tsc --noEmit` (in `apps/web`) | **Passed** (`0` errors, exit `0`) | Verified after all Stage 5F component and test edits. |
| **ESLint Check** | `npm run lint` (`next lint`) | **Passed** (`No ESLint warnings or errors`, exit `0`) | Zero warnings or errors. |
| **Production Build** | `npm run build` (`sync:snapshot && next build`) | **Passed** (`1507ms`, exit `0`) | Snapshot synced (`8368fd7608a8`); `/` static route `61.2 kB`, First Load JS `164 kB` (`103 kB` shared); 4/4 static routes built cleanly. |
| **Process Note PDF Verification** | Chrome `--print-to-pdf` + Python stream inspection + `qlmanage` + visual read | **Passed** (`1` page, `257 KB`) | Confirmed `/Type /Page count: 1`, `282` decompressed streams with `Tj`/`TJ` selectable text, legible single-page visual layout. |
| **Protected File Check** | `stat -f "%Sm %N"` on Ch. 04 protected files | **Passed** (`4/4` untouched) | `Molecular1BJ1Viewer.tsx` (`13:50:02`), `Molecular1BJ1Fallback.tsx` (`13:38:40`), `pdb-1bj1.json` (`12:42:50`), `pdb1bj1.ts` (`13:02:35`). |

---

## 2. Live Browser Verification (`http://127.0.0.1:3100`)

Executed against the built Next.js production server (`npx next start -H 127.0.0.1 -p 3100`) with zero backend server running (offline snapshot resilience confirmed).

### Viewport Overflow & Layout Results

| Viewport | `html` / `body` Width | `maxRight` | `minLeft` | Overflow | Chapter 04 3D Canvas Notes |
|---|---:|---:|---:|:---:|---|
| `1440 × 900` | `1440px` | `1440px` | `0px` | **None** | Full 3D viewer visible with zero cropping; no `Live Vessel Intercept` tab. |
| `1280 × 800` | `1280px` | `1280px` | `0px` | **None** | Split stage aligned cleanly. |
| `768 × 1024` | `768px` | `768px` | `0px` | **None** | Responsive inline stage layout clean. |
| `390 × 844` | `390px` | `390px` | `0px` | **None** | Ch. 04 3D container `330×285` px; `<canvas>` `328×225` px (`x: 31..359`). |
| `360 × 800` | `360px` | `360px` | `0px` | **None** | Ch. 04 3D container `300×285` px; `<canvas>` `298×283` px (`x: 31..329`). |

### Functional & Interactive Checks
- **Fresh Open & Autonomous Opening:** Loaded `http://127.0.0.1:3100/` (`200 OK`, no sign-in wall) in `Plain English` mode with Prologue immediately `Live · Auto-Playing`; `Pause` / `Play` / `Replay` and `Tissue Environment` / `Architectural Schematic` verified.
- **Chapter 01 (`R3`):** Default Plain English view showed `VEGF-A Matched-Pair Signal (from PDB 1BJ1 Complex)` without `188 Cα` or `2.40 Å`; toggling `Deep Science` surfaced `2.40 Å Experimental Core (Residues 14–107)` and `Chains V & W`.
- **Chapter 03 (`R1`):** Plain English mode displayed plain-language pathways and canvas labels without raw `P-Tyr1175` / `TSAd / Src`; switching to `Deep Science` restored `PLCγ–ERK (Multiply)` and phosphorylation site details.
- **Inline Glossary (`R4`):** Clicking underlined `VEGF-A` in Chapter 03 prose opened `GlossaryDrawer` to `Showing 1 of 12 source-verified entries`; clicking `Show all 12 terms` restored all 12 entries; searching `angiogenesis` filtered to 1 entry; pressing `Escape` closed the drawer and restored focus directly to the triggering `VEGF-A` inline link.
- **Chapter 04 & 05 (`R5`):** Chapter 04 `Switch to 2D` / `Switch to 3D` and `Interface (<4.5 Å)` (`38 VEGF-A residues · 46 Fab residues`) verified; Chapter 05 dose presets (`No Antibody (0)`, `Moderate Input (50)`, `High Intercept Input (90)`) updated indices (`100/100/96/95` → `53/50/50/51` → `22/19/22/24`) distinctly from the `Before & After` vessel comparison below.
- **Chapter 06 & Epilogue (`R2`):** Plain clinical headings (`Colorectal Cancer That Has Spread (mCRC)`, `Non-Small Cell Lung Cancer (Non-Squamous NSCLC)`, `Main Form of Liver Cancer (Hepatocellular Carcinoma, HCC)`, `Severe Bleeding & Coughing Up Blood (Hemoptysis)`, `Surgery & Wound Reopening (Wound Dehiscence)`) verified; Epilogue story map, interactive `Check Your Understanding`, provenance filter (`14/14` → `3/14 Regulatory` → `11/14 Peer-Reviewed`), and `CitationDrawer` (`REF-FDA-PI` + `CITATION COPIED ✓`) verified.
- **Telemetry:** `0` console errors, `0` page errors, `16/16` network requests `200 OK` (`0` failed requests, `0` backend API calls required).

### Checks Not Performed in Sandbox Browser
- **OS `prefers-reduced-motion` Browser Emulation:** `page.emulateMedia()` is unsupported by the sandboxed webview automation runtime. Reduced-motion suppression is verified through automated Vitest tests (`SpecimenStage.test.tsx`, `EditorialShell.test.tsx`), `matchMedia` listeners, `@media (prefers-reduced-motion: reduce)` CSS, and the footer `Motion: Reduced` toggle verified live in browser.

---

## 3. Dependency Security Audit (`npm audit`)

### Remediation Performed
- Executed `npm audit fix` (non-breaking), upgrading `sharp` from `0.34.5` to `0.35.6` (+ native Darwin binaries) and resolving the 3 `sharp` libvips/libheif/librsvg advisories while preserving `next@15.5.31` and `react@19.1.10`.

### Remaining Advisories (`npm audit --omit=dev`)
Running `npm audit --omit=dev` after the fix reports **`2` vulnerabilities (`1` high, `1` moderate, `0` critical)**:

| Package | Severity | Dependency Path | Advisories | Exposure Assessment & Recommended Action |
|---|---|---|---|---|
| `postcss` (`<=8.5.22`) | High | `next@15.5.31 > node_modules/next/node_modules/postcss@8.4.31` | `GHSA-qx2v-qp2m-jg93`, `GHSA-6g55-p6wh-862q`, `GHSA-fxqj-rqcc-2cmp`, `GHSA-r28c-9q8g-f849` | **Exposure:** Low in runtime deployment. Next.js invokes `postcss` during build-time stylesheet compilation on static repository CSS (`globals.css`), not untrusted runtime CSS input or arbitrary CSS stringification with user-controlled source maps. **Action:** Upgrading requires `npm audit fix --force` (`next@16.5.3`, breaking major jump); monitor Next.js `15.x` security patches or schedule a dedicated `Next 16` upgrade post-submission. |
| `next` (`9.3.4-canary.0 - 16.3.0-preview.10`) | Moderate | Direct production dependency (`next@15.5.31`) | Transitive dependency on vulnerable vendored `postcss` | Same root cause and remediation path as `postcss` above. |

*(Full audit including `devDependencies` also lists `vitest` test-runner dependencies `@vitest/mocker` [moderate] and `tinypool` [critical]; neither package is bundled into `.next` production artifacts or deployed runtime containers.)*
