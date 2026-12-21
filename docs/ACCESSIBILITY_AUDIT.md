# THE SIGNAL — Stage 4 Accessibility Audit (Target: WCAG 2.2 AA)

**Audit Date:** 2026-12-21  
**Target Standard:** WCAG 2.2 Level AA (Note: Self-assessed engineering and browser audit; not a formal third-party conformance certification).

---

## 1. Audited Controls & Improvements Implemented

| Area | Audit Finding | Fix / Verification Status |
|---|---|---|
| **3D Viewer Keyboard Alternative** | `OrbitControls` in `Molecular1BJ1Viewer.tsx` previously required mouse/touch drag to rotate the 3D `PDB 1BJ1` complex. | **Fixed:** Added `tabIndex={0}`, `role="region"` + descriptive `aria-label`, `ArrowLeft` / `ArrowRight` keyboard handlers on the 3D container, plus explicit `"⟲ 30°"` / `"⟳ 30°"` toolbar buttons (`aria-label="Rotate 3D structure left/right 30 degrees"`), alongside the one-click `Switch to 2D` structural projection. |
| **Dialog Focus Management** | `CitationDrawer.tsx` moved focus to `Close` on open and closed on `Escape`, but did not restore focus back to the triggering citation pill on close. | **Fixed:** Captures `document.activeElement` before opening and restores focus cleanly to the exact triggering button when closed (verified in live browser Step 80: focus returned to `button "REF-FDA-PI"`). |
| **Text Contrast on Dark Surfaces** | Several secondary monospace labels (`+ PLATE 00`, `SCALE`, `claim_id`) used `text-[var(--text-mist)]/50` or `/70`, risking `< 4.5:1` contrast against `#11161F`. | **Fixed:** Upgraded dark-surface secondary labels in `PrologueMotif.tsx` and `EditorialShell.tsx` to full `--text-mist` (`#A7B4C4`, `~7.7:1` on `#11161F` and `~9.1:1` on `#080B10`). |
| **Non-Color & Non-Motion Comprehension** | Biological actors and narrative must remain understandable without color or animation. | **Verified:** Every molecule is double-encoded by shape + line style + text label (`VEGF-A` two-lobed amber, `Bevacizumab` Y-clamp, `VEGFR-2` solid twin forks vs. `VEGFR-1` dashed decoy). |
| **Reduced-Motion Parity** | OS `prefers-reduced-motion: reduce` disables animation, plus sandboxed webview tools cannot emulate OS media. | **Verified & Enhanced:** Honored `prefers-reduced-motion: reduce` in CSS + React (`LivingBiologicalCanvas`, `Molecular1BJ1Viewer`) AND added an explicit global `"Motion: Auto / Reduced"` footer toggle so any visitor can switch to static/2D `1BJ1` mode at any time. |
| **Keyboard Nav, Headings & Touch Targets** | Skip link (`#main-narrative`), single `<h1>`, sequential `<h2>`–`<h4>`, visible `:focus-visible` rings, mobile `Chapters` drawer (`44px` close button), `360px`–`1440px` reflow without horizontal scroll. | **Verified:** Live browser `Tab` sequence and `390x844` / `360x800` inspections passed with `0` horizontal overflow and visible focus rings. |

---

## 2. Remaining Accessibility Considerations

- Screen-reader testing with VoiceOver/NVDA was not executed in an automated CI runner; ARIA roles (`dialog`, `region`, `group`, `aria-pressed`, `aria-live="polite"`, `aria-current="step"`) were verified via DOM accessibility snapshots and Vitest queries.
- Small secondary pills (`min-h-[28px]`–`min-h-[30px]`) meet WCAG 2.2 `2.5.8 Target Size (Minimum)` (`24×24px`), while primary navigation and CTA buttons meet `38px–46px`.
