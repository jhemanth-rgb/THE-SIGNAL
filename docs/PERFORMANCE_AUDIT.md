# THE SIGNAL — Stage 4 Performance Audit

**Audit Date:** 2026-12-21  
**Measured Build:** `next build` (`Next.js 15.5.31`, React `19.1.10`) served via `next start` on `http://127.0.0.1:3000` (macOS arm64 local environment).

---

## 1. Observed Bundle & Network Measurements

| Metric | Observed Measurement | Source / Verification |
|---|---|---|
| **Initial Route `/` JS** | `36.5 kB` page JS · `139 kB` First Load JS (`103 kB` shared) | `next build` output |
| **Document HTML (`/`)** | `57,302 B` gzipped (`265,398 B` raw SSR + embedded snapshot), `x-nextjs-cache: HIT`, `5m` ISR | `curl -fsS -H "Accept-Encoding: gzip" http://127.0.0.1:3000/` |
| **Global Stylesheet** | `41 KB` uncompressed (`b0971ff989c3da4e.css`) | `.next/static/css/` |
| **Dynamic 3D Chunks (Lazy)** | `bd904a5c...js` (`360 KB` raw) + `b536a0f1...js` (`323 KB` raw) — **only fetched when Chapter 04 mounts** | `.next/static/chunks/` + `next/dynamic(..., { ssr: false })` |
| **PDB `1BJ1` Coordinates** | `38,054 B` raw (`1,050` CA points across 6 chains) | `apps/web/src/data/pdb-1bj1.json` |
| **Fonts (`woff2`)** | 4 self-hosted font subsets (`10.0 KB`, `27.3 KB`, `15.0 KB`, `10.0 KB`), HTTP `200`, `0` external font requests | Browser `networkRequests()` |
| **Source Maps Exposed** | `0` `.map` files in `.next/static/` | `find .next/static -name "*.map"` |

---

## 2. Runtime Animation, WebGL & Layout Stability Behavior

- **Immediate First Frame:** Synchronous canvas render on mount + radial pre-hydration backdrop prevents blank frames; Prologue starts actively animating (`data-animating="true"`, `+9` ticks over `1.5s` on desktop and mobile `390x844`).
- **Idle GPU / CPU Conservation:**
  - `LivingBiologicalCanvas` pauses `requestAnimationFrame` automatically when scrolled offscreen (`IntersectionObserver`), when `document.hidden` is true, or when paused/reduced motion is active, and caps DPR (`min(dpr, 2)` desktop, `min(dpr, 1.5)` `<640px`).
  - `Molecular1BJ1Viewer` uses `frameloop="demand"` whenever paused, offscreen, tab-hidden, or in reduced-motion mode, and renders 1,050 molecular surface spheres via `InstancedMesh` (single draw call per chain).
- **Layout Stability & Network Cleanliness:** Hero `<h1>` `boundingBox()` measured `dx=0, dy=0, dw=0, dh=0` across `1.5s` settle; `50` captured browser requests returned `0` HTTP `>=400` failures and `0` console errors.

---

## 3. Measurement Limitations & Deferred Profiling

- Sandboxed `webview_browser` does not support `page.evaluate()`, so automated Lighthouse scores and `PerformanceObserver` `layout-shift` / `longtask` JS timings were not collected inside the sandbox; full external Lighthouse scoring on the Vercel production URL is scheduled for Stage 5.
