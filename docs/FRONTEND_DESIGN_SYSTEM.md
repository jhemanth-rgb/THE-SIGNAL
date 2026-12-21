# THE SIGNAL — Frontend Design System Implementation

**Document Status:** Stage 2 — Implemented in `apps/web/src/styles/tokens.css` & `globals.css`  
**Creative Direction:** *The Architectural Intercept* (Editorial Biophysics Light-Table)

---

## 1. Implemented Color & Biological Encoding

- **Dark Light-Table Surfaces:** `--bg-obsidian` (`#080B10`), `--bg-obsidian-elevated` (`#0E131B`), `--bg-slate-glass` (`#11161F`), `--text-ivory` (`#F4F1EA`), `--text-mist` (`#A7B4C4`).
- **Warm Archival Stone Clinical Plate (Chapter 06):** `--bg-stone` (`#F3EFE6`), `--bg-stone-card` (`#FAF8F3`), `--text-ink` (`#141921`), `--text-graphite` (`#4A5565`).
- **Double-Encoded Biological Actors:**
  - `VEGF-A` (`#E59F3C`) — Paired two-lobed capsules + dashed diffusion paths + mono labels.
  - `Hypoxia` (`#D95D39`) — Concentric radial gradient + calibrated `~1–2 MM` scale bar.
  - `Bevacizumab` (`#CBD5E1` 93% human IgG1 frame + `#4CC9F0` 7% murine CDR tips) — Y-shaped clamp geometry.
  - `Endothelial Wall / VEGFR-2` (`#2EC4B6`) — Layered vascular ribbon + twin docking forks (distinct from dashed `VEGFR-1` decoy).

---

## 2. Typography & Font Delivery (₹0 Self-Hosted via `next/font/google`)

- **Display Serif:** `Instrument_Serif` (`--font-instrument-serif`) with Georgia/serif fallbacks.
- **Body & UI Sans:** `Plus_Jakarta_Sans` (`--font-jakarta-sans`) with `62ch` max narrative measure and `1.65`–`1.75` line-height.
- **Specimen & Citation Mono:** `IBM_Plex_Mono` (`--font-ibm-plex-mono`) for `REF-*` pills, `PMID`, `PDB: 1BJ1`, `BLA 125085`, and scale annotations.

---

## 3. Composition, Navigation & Accessibility

- **42% / 58% Desktop Split-Stage:** `lg:grid-cols-[minmax(0,42%)_minmax(0,58%)]` pairs scrollable editorial chapters (`Chapter 01`–`Chapter 05`) on the left with a sticky right-hand optical `SpecimenStage`.
- **Responsive Mobile Art Direction:** Below `1024px`, each chapter presents its optical plate inline directly beneath the chapter heading; below `640px`, the sticky header splits cleanly into Row 1 (`THE SIGNAL` + `Chapters X/8` drawer button) and Row 2 (`Reading layer` + `Plain English / Deep Science` toggle) to prevent crowding at `360px`–`390px`.
- **Accessibility & Motion:** Skip link (`#main-narrative`), visible `:focus-visible` outlines, `Escape`-closable `role="dialog"` drawers, `aria-current="step"` chapter progress buttons, and `@media (prefers-reduced-motion: reduce)` disabling animations and smooth-scroll motion.
