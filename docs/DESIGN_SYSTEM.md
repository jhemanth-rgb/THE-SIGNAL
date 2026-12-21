# THE SIGNAL — Visual Design System

**Document Status:** Stage 0 — Custom Design System Specification  
**Design Archetype:** *"The Architectural Intercept"* — Editorial Biophysics Light-Table  
**Zero-Template Policy:** All visual tokens, layout primitives, molecular shaders, and vector diagrams are custom-authored for **THE SIGNAL**. No off-the-shelf UI kits, SaaS templates, or generic dark-mode dashboards.

---

## 1. Color System & Biological Semantic Encoding

The palette balances **dark-room optical depth** (for molecular observation and 3D specimen clarity) with **warm archival stone** (for long-form clinical, safety, and historical reading without eye fatigue).

### 1.1 Surface & Ink Tokens

| Token | Hex | Role & Usage |
|---|---|---|
| `--bg-obsidian` | `#080B10` | Primary optical light-table canvas (Prologue, Ch. 1–5, Epilogue) |
| `--bg-slate-glass` | `#11161F` | Elevated specimen frames, floating telemetry cards, receptor stage backdrop |
| `--bg-hairline-dark` | `rgba(226, 232, 240, 0.12)` | Precision optical grid lines, scale ticks, card borders on dark surfaces |
| `--text-ivory` | `#F4F1EA` | Primary editorial headline & narrative ink on obsidian (`>15:1` contrast) |
| `--text-mist` | `#A7B4C4` | Secondary body prose, figure captions, non-active labels (`>7.2:1` contrast) |
| `--bg-stone` | `#F3EFE6` | Warm archival editorial plate for Ch. 6 (Clinical Reality & Safety) |
| `--bg-stone-card` | `#FAF8F3` | Elevated clinical indication & myth/evidence cards |
| `--text-ink` | `#141921` | Primary ink on archival stone (`>14:1` contrast) |
| `--text-graphite` | `#4A5565` | Secondary captions and annotations on stone (`>6.5:1` contrast) |

### 1.2 Biological Actor Tokens (Colorblind-Safe & Double-Encoded)

Every biological molecule pairs **hue** with **distinct geometric silhouette, motion signature, and text label** so readers with colour-vision deficiency never rely on colour alone:

| Biological Entity | Token | Hex | Geometric Silhouette & Visual Role |
|---|---|---|---|
| **VEGF-A Dimers** | `--bio-vegfa` | `#E59F3C` | Two-lobed symmetric amber capsule with glowing polar docking rims |
| **VEGF-A (Hypoxic Flood)** | `--bio-hypoxia` | `#D95D39` | Deep coral-amber glow indicating dense hypoxic secretion / leaky sprouts |
| **Bevacizumab (7% Murine CDRs)** | `--bio-mab-cdr` | `#4CC9F0` | Bright ice-cyan precision tips on Y-arms (steric clamp sites) |
| **Bevacizumab (93% Human Frame)** | `--bio-mab-frame` | `#CBD5E1` | Matte silver-ice IgG1 Fc stem and Fab framework |
| **Endothelial Wall / VEGFR-2** | `--bio-endothelial` | `#2EC4B6` | Calm jade-teal membrane & twin-domain receptor stalks |
| **Downstream Activation** | `--bio-signal-on` | `#F4A261` | Pulsing intracellular cascade filaments (Dim → Quiet when blocked) |
| **Clinical Caution / Boxed Warning** | `--semantic-caution` | `#C83E3B` | Used strictly for FDA Boxed Warning markers on light/dark badges |

---

## 2. Typography & Editorial Hierarchy

All typefaces are open-source and self-hosted via `next/font/google` at **₹0 cost**:

1. **Display Serif — `Instrument Serif`** (or `Newsreader` fallback)
   - *Role:* Chapter titles, prologue thesis, pull-quotes.
   - *Character:* Authoritative museum-publication gravitas that signals "serious scientific storytelling," not "tech SaaS."
   - *Scale:* Clamp fluid sizing `clamp(2.25rem, 4.5vw, 4.25rem)`, line-height `1.06`, letter-spacing `-0.02em`.
2. **UI & Narrative Sans — `Plus Jakarta Sans`**
   - *Role:* All explanatory prose, interactive controls, Plain-English vs. Deep-Science toggles, indication cards.
   - *Readability:* `1.0625rem` (`17px`) to `1.125rem` (`18px`) body text, line-height `1.65`, max measure **`62ch`** so non-scientists read effortlessly.
3. **Specimen & Citation Mono — `IBM Plex Mono`**
   - *Role:* Scale ticks (`2 mm`), molecular weights (`~149 kDa`), PDB IDs (`1BJ1`), pharmacokinetics (`t½ ≈ 20 days`), and provenance links (`PMID: 9753694`).
   - *Scale:* `0.75rem`–`0.8125rem`, uppercase tracked micro-labels (`0.08em`).

---

## 3. Grid, Spacing & Split-Stage Composition

### 3.1 Desktop Scrollytelling Split-Stage (`≥ 1024px`)
- **Container Max Width:** `1360px`, outer horizontal gutter `48px`.
- **Two-Column Asymmetry:**
  - **Left Narrative Rail (`42%`, max `520px`):** Scrollable editorial chapters with generous vertical rhythm (`28vh` top/bottom chapter breathing room) so only one main idea occupies the reader's eye at a time.
  - **Right Sticky Specimen Stage (`58%`, height `calc(100vh - 96px)`):** Persistent optical light-table viewport framed by subtle corner crosshairs (`+`) and a live step indicator. Transitions morph continuously as chapters enter the viewport—no jarring page jumps.
- **Full-Bleed Interludes:**
  - **Prologue:** Centered atmospheric 2 mm cell-cluster stage.
  - **Chapter 6 (Clinical Reality):** Transitions to a full-width warm archival stone (`#F3EFE6`) editorial section with a structured `12-column` grid (`gap: 24px`) to clearly break the rhythm between mechanism and real-world medicine.

### 3.2 Spacing Scale (`4px` / `8px` Base)
- Micro padding: `4px`, `8px`, `12px`
- Component internals: `16px`, `24px`, `32px`
- Section rhythm: `64px`, `96px`, `144px`

---

## 4. Illustration & 3D Specimen Direction

1. **Optical Glass & Mineral Shaders (No Plastic Cartoons):**
   - Molecules in the Chapter 3–5 R3F stage use physically inspired soft Fresnel rim lighting, subtle subsurface translucency, and matte core shading so `VEGF-A` (warm amber) and `Bevacizumab` (silver-ice + cyan CDR tips) read like high-precision glass/ceramic museum models under dark-field illumination.
2. **Anatomical Scale Honesty:**
   - Every visual includes a subtle contextual badge reminding readers when scales are magnified for clarity (e.g., *"Conceptual cellular scale — not to relative molecular scale"* vs. *"Structural complex modeled from PDB 1BJ1"*).
3. **2D Endothelial Vector Diagrams:**
   - Sharp `1.5px` stroke geometry, crisp lipid-bilayer hatch patterns, and dashed signal vectors that physically fade and straighten as bevacizumab concentration increases.

---

## 5. Motion Language & Interaction Principles

### 5.1 Motion Physics
- **Fluids & Diffusing Ligands:** Slow organic drift (`cubic-bezier(0.22, 1, 0.36, 1)`), never jittery or hyperactive.
- **Antibody Steric Snap:** Precision magnetic lock (`stiffness: 220, damping: 24`)—conveying exact molecular complementarity when the Fab arms cap VEGF-A's poles.
- **Reduced Motion Parity (`prefers-reduced-motion: reduce`):** All continuous drift loops and scroll-zooms pause cleanly; transitions become crisp opacity crossfades; and the Chapter 5 interactive slider updates static/stepped states instantaneously without motion discomfort.

### 5.2 Interaction Principles
1. **Progressive Disclosure (Two-Layer Literacy):** Default view uses zero unexplained acronyms ("VEGF-A beacon", "blood vessel receiver"). An unobtrusive **"Deep Science"** toggle in the persistent top bar reveals exact terminology (`Tyr1175`, `PLCγ–MAPK/ERK`, `PI3K–Akt`, `PDB 1BJ1`) inline.
2. **Inline Provenance Without Clutter:** Every chapter's key facts carry discreet `[1]` / `[FDA PI]` pill triggers that open a lightweight side-drawer or scroll to the verified source card—never cluttering prose with academic parentheticals.
3. **No Scroll-Jacking:** Native browser scrolling always works smoothly; sticky positioning and IntersectionObserver/ScrollTrigger scrub visuals *alongside* normal scroll without trapping the user's wheel.

---

## 6. Responsive Breakpoints & Mobile Adaptation

| Breakpoint | Layout Strategy | Specimen Behavior |
|---|---|---|
| **Desktop (`≥ 1024px`)** | `42% / 58%` Split-Stage (`sticky` right viewport) | Full interactive R3F 3D stage + live telemetry |
| **Tablet (`768px – 1023px`)** | Stacked sticky top stage (`45vh`) + narrative card rail (`55vh`) | R3F stage scales cleanly; touch-friendly slider |
| **Mobile (`< 768px`)** | Top sticky visual card (`38vh`) + concise narrative drawer below | Defaults to ultra-fast 2D SVG/Canvas optical renderer with optional 3D tap-to-inspect to save battery & GPU |
