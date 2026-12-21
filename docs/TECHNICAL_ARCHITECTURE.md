# THE SIGNAL — Technical Architecture

**Document Status:** Stage 0 — Engineering & Deployment Blueprint  
**Cost Constraint:** Strictly **₹0 / $0** (zero paid APIs, zero paid databases, zero paid SaaS).  
**Stack Mandates:** Next.js + TypeScript + Custom Component System + R3F (where justified) | FastAPI + Versioned API + Provenance Validation + Health Endpoints | Vercel (Frontend) + Railway (Backend).

---

## 1. High-Level System Architecture

**THE SIGNAL** uses a decoupled, provenance-first two-service architecture:

```
┌────────────────────────────────────────────────────────────────────┐
│  VERCEL (Frontend — Next.js App Router + TypeScript, ₹0 Hobby)     │
│                                                                    │
│  • Custom Editorial UI & Design System (CSS Tokens + Tailwind v4)  │
│  • Scrollytelling Engine (IntersectionObserver + Motion/GSAP)      │
│  • Surgical 3D Stage (Three.js / React Three Fiber: Ch. 3–5 only)  │
│  • 2D SVG Optical Fallback (Reduced Motion / Mobile / Low-GPU)     │
│  • Typed API Client + Build-Time Verified Fallback Snapshot        │
└───────────────────────────────┬────────────────────────────────────┘
                                │ HTTPS JSON (CORS-restricted, /api/v1/*)
                                ▼
┌────────────────────────────────────────────────────────────────────┐
│  RAILWAY (Backend — Python FastAPI Container)                      │
│                                                                    │
│  • Versioned Scientific Content API (/api/v1/*)                    │
│  • Pydantic v2 Schema + Claim-to-Citation Provenance Validator     │
│  • Signal-Balance Mechanistic State Calculator                     │
│  • Health & Readiness Endpoints (/health, /ready, /api/v1/meta)    │
│  • Immutable Git-Versioned JSON/YAML Knowledge Store (No Database) │
└────────────────────────────────────────────────────────────────────┘
```

---

## 2. Frontend Architecture (Next.js + TypeScript)

### 2.1 Core Stack
- **Framework:** Next.js (App Router, React 19, TypeScript `strict: true`).
- **Styling & Component System:** Custom design-system primitives built over Tailwind CSS v4 + CSS custom properties (`src/styles/tokens.css`). Zero pre-built template kits or generic component libraries (e.g., no generic MUI/Chakra dashboards).
- **3D Rendering (Strictly Scoped):**
  - `three`, `@react-three/fiber`, `@react-three/drei` loaded dynamically (`next/dynamic`, `ssr: false`) **exclusively** for the molecular intercept stage (Chapters 3, 4, and 5) where spatial understanding of **two-pole dimer binding (`1BJ1`)** and **receptor steric occlusion** benefits directly from 3D rotation and depth.
  - Procedural smooth geometry (symmetrical VEGF-A dimer capsules, Y-shaped Fab/Fc IgG1 silhouette modeled to `1BJ1` proportions, VEGFR-2 twin-stalk dimers) — avoiding bloated external `.glb` downloads while maintaining silky 60fps performance.
  - **Automatic Graceful Fallback:** Detects `prefers-reduced-motion`, missing WebGL context, or mobile low-power preference and renders an equally crisp interactive 2D SVG optical stage.
- **Animation System:**
  - `framer-motion` (or `motion`) for tactile UI state transitions, "Deep Science" drawer reveals, and antibody-clamp micro-interactions.
  - Lightweight native `IntersectionObserver` + scroll-progress hooks (or GSAP ScrollTrigger scoped strictly to visual scrubbers) with zero scroll-jacking.

### 2.2 Resilience & ₹0 Continuity Strategy
- Next.js fetches versioned scientific content from the FastAPI backend (`NEXT_PUBLIC_API_BASE_URL` / server-side fetch with ISR revalidation).
- To guarantee **100% uptime for portfolio reviewers** even if a free-tier backend container enters cold-start sleep or hits trial limits, the frontend build includes a **schema-identical validated static snapshot** exported from the same backend provenance validator during CI. Live API status is visibly reflected in the provenance footer badge.

---

## 3. Backend Architecture (FastAPI — Versioned Scientific Content API)

### 3.1 Why No Database Is Used
Per the architecture rule (*"Do not add a database unless a concrete requirement justifies one"*):
- **THE SIGNAL** is a **read-only, peer-reviewed scientific storytelling platform** with no user accounts, no PII, and no mutable transactional state.
- Scientific claims, chapters, indications, and citations change only through **reviewed Git commits**. Storing the verified scientific dataset as **versioned JSON/YAML files loaded into memory at FastAPI startup** provides:
  1. **Zero database cost (₹0)** and zero connection-pool overhead.
  2. **Deterministic startup provenance verification** before a single HTTP request is served.
  3. **Full Git audit trail** of every wording and citation update.

### 3.2 Versioned API Surface (`/api/v1`)

| Endpoint | Method | Purpose & Validation |
|---|---|---|
| `/health` | `GET` | Liveness probe (`status`, `version`, `timestamp`) for Railway/uptime checks. |
| `/ready` | `GET` | Readiness probe; returns `200` only if all scientific datasets passed Pydantic + provenance checks. |
| `/api/v1/meta` | `GET` | Returns dataset semantic version, FDA label revision anchor (`09/2022`), and total verified claims/citations. |
| `/api/v1/chapters` | `GET` | Returns all narrative chapters (Prologue–Epilogue) with `lay_copy`, `deep_science_copy`, `metaphor_note`, and `citation_ids[]`. |
| `/api/v1/mechanism` | `GET` | Returns the 6-step mechanism specification with structural constraints and `citation_ids[]`. |
| `/api/v1/indications` | `GET` | Returns the 7 FDA-approved indications, partner regimens, limitations, and Boxed Warning parameters. |
| `/api/v1/citations` | `GET` | Returns the full bibliography (`PMID`, `DOI`, `PDB`, regulatory section, verified scope). |
| `/api/v1/glossary` | `GET` | Plain-English definitions mapped to technical terms for inline tooltips. |
| `/api/v1/simulation/signal-balance` | `POST` | Deterministic, bounded mechanistic state endpoint accepting `{ bevacizumab_pct: 0..100, hypoxia_mode: "normal" \| "tumour_excess" }` and returning grounded relative indicators (`free_vegfa_index`, `vegfr2_activation_index`, `sprouting_drive`, `vessel_permeability_index`, `normalization_window_note`, plus explicit disclaimer). |

### 3.3 Startup Provenance & Integrity Gate
At FastAPI startup (`lifespan` hook) and in `pytest`:
1. Every JSON dataset is validated against strict **Pydantic v2** models (enforcing non-empty strings, bounded ranges, and explicit `epistemic_tier`: `"established_fact" | "lay_explanation" | "visual_metaphor"`).
2. **Referential Provenance Check:** Every `citation_id` referenced in any chapter, mechanism step, or indication **must exist** in `citations.json`. Any orphan claim or unknown citation fails startup immediately.
3. **Guardrail Linter (CI Test):** Automated test verifies forbidden overclaims (e.g., `"kills cancer cells directly"`, `"guarantees tumor starvation"`) never appear in positive mechanism descriptions.

---

## 4. Deployment & ₹0 Cost Architecture (Vercel + Railway)

| Component | Host | Configuration | Cost |
|---|---|---|---|
| **Frontend (`apps/web`)** | **Vercel** | Next.js production build via Git integration; edge-cached static/ISR assets; `NEXT_PUBLIC_API_URL` pointing to Railway service. | **₹0** (Vercel Hobby Free Tier) |
| **Backend (`apps/api`)** | **Railway** | Python 3.12 + `uvicorn` container (`Dockerfile`); `/health` healthcheck configured; CORS locked to Vercel production/preview domains & `localhost:3000`. | **₹0** (Railway Free / Trial Tier; container stays ultra-light `<120 MB RAM` with zero DB add-ons) |
| **CI/CD & Provenance Gate** | **GitHub Actions** | Runs `pytest` (schema + provenance validation), TypeScript `tsc --noEmit`, ESLint, and Next.js production build on every push. | **₹0** (Public/Standard GitHub Free minutes) |

### Security & Privacy Hygiene
- **Zero credentials in repo:** `.env.example` only; no database passwords or paid API keys required anywhere.
- **No user tracking / PII:** Zero cookies, zero third-party ad/analytics scripts.
- **Strict HTTP Headers:** `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and strict CSP compatible with Next.js + WebGL shaders.
