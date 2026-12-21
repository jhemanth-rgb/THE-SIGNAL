# THE SIGNAL — Stage 5G Final Studio 5b Submission Checklist

**Audit Date:** 2026-12-21  
**Overall Acceptance Verdict:** `READY WITH DOCUMENTED LIMITATIONS`

This checklist strictly distinguishes what has been independently completed and verified, what still requires explicit action from the user before external submission/release, and what remains outside sandboxed automation verification.

---

## 1. Completed (Independently Verified in Stage 5G)

### Interactive Web Experience (`apps/web` & `apps/api`)
- [x] **All 5 Studio 5b Content Pillars Implemented:** Bevacizumab identity/structure (`~149 kDa`, `~93% human / ~7% murine` IgG1), plain-language indications + combinations, 6-step VEGF-A / VEGFR-2 steric mechanism, step-down IV infusion (`90→60→30 min`) & safety boundaries (`≥ 28d` surgery hold, Boxed Warnings), and meaningful clinical/scientific insights (vascular normalization, 2011 breast cancer revocation, ocular anti-VEGF lineage).
- [x] **Non-Science Plain-English Polish (`R1`–`R5`):** Chapter 01 hides raw `188 Cα` / `2.40 Å` in Plain English mode; Chapter 03 replaces raw `P-Tyr1175` / `TSAd/Src` / `eNOS` canvas codes with everyday relays in Plain English mode; Chapter 06 explains `mCRC`, `NSCLC`, `mRCC`, `HCC`, `hemoptysis`, and `wound dehiscence` clearly; Epilogue de-duplicated cleanly.
- [x] **Inline Clickable Glossary & Focus Restoration:** Underlined scientific terms inside prose open `GlossaryDrawer` directly to the clicked term, allow full 12-term browsing/search, and restore keyboard focus back to the originating inline trigger on `Escape` / `Close`.
- [x] **Chapter 04 PDB `1BJ1` Preservation Verified:** `pdb-1bj1.json` and `pdb1bj1.ts` unchanged (`0` diff vs. baseline `97538de`); `Molecular1BJ1Viewer.tsx` and `Molecular1BJ1Fallback.tsx` untouched in Stage 5D–5F; `Ribbon`, `Surface`, `Ribbon + Surface`, `Switch to 2D`/`Switch to 3D`, schematic overlays, `38`/`46` interface contacts, rotate/reset controls all verified working live.
- [x] **Autonomous Cinematic Opening & Public Access:** Opens immediately in `Live · Auto-Playing` state with zero sign-in walls (`200 OK`), functional `Pause`/`Play`/`Replay` controls, `Motion: Reduced` footer toggle, and offline `snapshot.v1.json` (`8368fd7608a8`) operation with zero backend calls required.
- [x] **Automated Tests & Build Checks:** `25/25` backend pytest passing (`0.28s`), snapshot verification passing, `28/28` Vitest tests across `4` files passing (`2.60s`), `tsc --noEmit` (`0` errors), and `next lint` (`No ESLint warnings or errors`). *(Clean `next build` compiled cleanly in `1507ms` during Stage 5F validation with no code edits since.)*
- [x] **Cross-Viewport Browser Check:** Verified `0` console errors, `16/16` HTTP `200 OK` requests, and bounding widths matching exact viewports across `1440×900`, `1280×800`, `768×1024`, `390×844` (Ch. 04 canvas `328×230` px), and `360×800` (Ch. 04 canvas `298×225` px).

### Studio 5b Written & Security Deliverables
- [x] **Process Note PDF & Source:** `Hemanth_Bevacizumab_Studio5b_Process_Note.pdf` (`263,209` bytes, strictly `1` page, selectable vector text, legible typography) + `docs/PROCESS_NOTE.md`.
- [x] **AI-Use Disclosure:** `docs/AI_USE_STATEMENT.md` transparently documents `Antigravity` + `ChatGPT` usage and human reference verification.
- [x] **Secret & Path Hygiene:** `0` matched API keys, private keys, or `.env` files in repo; `0` `/Users/` paths in source code; `sharp` advisory patched cleanly in `apps/web/package-lock.json`.

---

## 2. Requires User Action (Before Final Submission & Public Launch)

- [ ] **Verify / Restore GitHub Repository Visibility (`PRIVATE`):** `gh` CLI was not installed to inspect remote permissions via API, and prior monitoring flagged `https://github.com/jhemanth-rgb/THE-SIGNAL` as public. Open GitHub Repository Settings → *Danger Zone* → confirm or change visibility back to **Private** before pushing any commits.
- [ ] **Confirm Student Name in Process Note Filename:** Verify whether `Hemanth_Bevacizumab_Studio5b_Process_Note.pdf` meets the Studio 5b submission naming rule or should be renamed to include your full surname (e.g., `Hemanth_Venkatakrishna_Bevacizumab_Studio5b_Process_Note.pdf`) before uploading to the submission portal.
- [ ] **Authorize Release Commit & Push to `origin/main`:** Stages 5B–5G changes (including Stage 5F code refinements, `package-lock.json`, Process Note PDF, `AI_USE_STATEMENT.md`, and `docs/STAGE5*`) are currently local and uncommitted above `97538de`. Review and authorize commit/push when ready.
- [ ] **Execute Public Free-Tier Deployment (Vercel Hobby + Railway Free):** Deploy `apps/web` to Vercel (with Vercel Deployment Protection disabled for public access) and optionally `apps/api` to Railway, setting production `ALLOWED_ORIGINS` strictly to your deployed Vercel domain (`₹0/$0`).
- [ ] **Run Signed-Out / Incognito Acceptance Check on Live URL:** Open the final production Vercel URL in a logged-out incognito browser window on desktop and mobile to confirm public access without login walls.

---

## 3. Not Yet Verified (Outside Current Sandbox Scope)

- [ ] **OS-Level `prefers-reduced-motion: reduce` Live Browser Injection:** `page.emulateMedia()` was unavailable in the sandboxed browser automation runtime; manually toggle *System Settings → Accessibility → Display → Reduce motion* on macOS and open the live app once to visually confirm static initial framing before launch.
- [ ] **Native Screen-Reader & Independent WCAG 2.2 AA Audit:** Run VoiceOver (macOS) or NVDA + an automated axe/Lighthouse scan against the deployed URL if formal accessibility attestation is needed.
- [ ] **Next.js 16 Major Upgrade (`postcss` Advisory Remediation):** Remaining `npm audit --omit=dev` finding (`1` high `postcss <=8.5.22`, `1` moderate `next` inside `next@15.5.31`) requires a breaking-major jump to `next@16.5.3`; low practical exposure today (build-time static CSS compilation only), scheduled post-submission if desired.
