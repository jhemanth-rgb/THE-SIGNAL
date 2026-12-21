# THE SIGNAL

**An interactive scientific monograph explaining Bevacizumab, VEGF-A signalling, and tumour-associated blood vessel formation.**

- **Creative Direction:** *The Architectural Intercept* (Editorial Biophysics Light-Table)
- **Target Audience:** Organizational and corporate readers without scientific backgrounds (with an optional **Deep Science** toggle)
- **Access & Cost:** Public open access with zero sign-in, zero authentication walls, zero databases, and **₹0 / $0** infrastructure footprint

---

## Scientific Guardrails

THE SIGNAL strictly distinguishes experimentally determined structure, established biological mechanism, conceptual illustration, and educational simulation:

- Bevacizumab (~149 kDa recombinant humanized IgG1 monoclonal antibody) binds extracellular **VEGF-A** and sterically prevents interaction with endothelial **VEGFR-1 (Flt-1)** and **VEGFR-2 (KDR)**.
- Bevacizumab does **not** directly destroy tumour cells and does **not** guarantee tumour starvation.
- Experimental structural geometry in Chapter 04 comes from **RCSB PDB `1BJ1`** (2.40 Å X-ray complex of VEGF-A receptor-binding domain chains `V, W` with two crystallized Fab-12 fragments `L/H` and `J/K`); schematic `VEGFR-2` steric overlap and full-length `IgG1 Fc` overlays are explicitly labeled as absent from `1BJ1`.
- Every scientific claim traces to verified regulatory and peer-reviewed sources (FDA `BLA 125085`, EMA `EMEA/H/C/000582`, PubMed `PMID` / `DOI`).

---

## Repository Structure

```text
.
├── apps/
│   ├── api/                 # FastAPI + Pydantic v2 scientific content registry & provenance validator
│   │   ├── app/
│   │   │   ├── core/        # Env config, structured JSON logging, security middleware, error handlers
│   │   │   ├── data/        # Versioned JSON datasets + deterministic snapshot.v1.json
│   │   │   ├── routers/     # /health, /ready, and /api/v1/* endpoints
│   │   │   ├── schemas/     # Strict Pydantic v2 schemas
│   │   │   └── services/    # Claim-to-citation provenance checks & snapshot CLI
│   │   ├── tests/           # 25 pytest tests (endpoints, provenance, negative guardrails, security)
│   │   ├── Dockerfile       # Production container (python:3.12-slim)
│   │   └── railway.toml     # Railway deployment configuration
│   └── web/                 # Next.js 15.5 + React 19 + TypeScript frontend
│       ├── scripts/         # Deterministic snapshot sync script
│       ├── src/
│       │   ├── app/         # App Router layout, global CSS, ISR entry page
│       │   ├── components/  # EditorialShell, LivingBiologicalCanvas, Molecular1BJ1Viewer (R3F),
│       │   │                # Molecular1BJ1Fallback, ClinicalRealitySection, CitationDrawer, TopNavBar
│       │   ├── data/        # Synchronized snapshot.v1.json + verified PDB 1BJ1 CA coordinates
│       │   ├── lib/         # Zod schemas, offline-resilient loader, PDB 1BJ1 loader
│       │   └── styles/      # Obsidian & Archival Stone CSS design tokens
│       └── vercel.json      # Vercel Hobby deployment configuration
└── docs/                    # Stage 0–5A research, storyboard, design, audits, & deployment guides
```

---

## Local Development

### 1. Backend (`apps/api`) — Python 3.12+ / 3.14

```bash
cd apps/api
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Verify snapshot integrity:

```bash
python -m app.services.snapshot --verify
```

### 2. Frontend (`apps/web`) — Node.js 22+ / 26+

The frontend works **standalone without the backend running** via `src/data/snapshot.v1.json`.

```bash
cd apps/web
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

---

## Testing & Verification

### Backend Tests (`apps/api`)

```bash
cd apps/api
./.venv/bin/pytest -v
```

### Frontend Tests, Typecheck, Lint & Production Build (`apps/web`)

```bash
cd apps/web
npm test
npm run typecheck
npm run lint
npm run build
```

---

## Architecture & Deployment Overview

- **Frontend (Vercel Hobby — $0/mo):** Next.js `15.5.31` with `revalidate = 300`, self-hosted Google Fonts (`Instrument Serif`, `Plus Jakarta Sans`, `IBM Plex Mono`), dynamically loaded Three.js / React Three Fiber (`PDB 1BJ1`), 2D fallback parity, and strict CSP/security headers.
- **Backend (Railway Free Plan — $0/mo):** Containerized FastAPI service validated at startup against `citations.json` and anti-misrepresentation rules. When Railway is sleeping or offline, the frontend serves the verified `snapshot.v1.json` seamlessly.
- Full deployment guides live in [`docs/DEPLOYMENT_ARCHITECTURE.md`](./docs/DEPLOYMENT_ARCHITECTURE.md), [`docs/VERCEL_DEPLOYMENT_GUIDE.md`](./docs/VERCEL_DEPLOYMENT_GUIDE.md), [`docs/RAILWAY_DEPLOYMENT_GUIDE.md`](./docs/RAILWAY_DEPLOYMENT_GUIDE.md), and [`docs/FREE_TIER_COST_AUDIT.md`](./docs/FREE_TIER_COST_AUDIT.md).

---

## Disclaimer

THE SIGNAL is an educational scientific communication project. It is not medical advice, clinical guidance, or a substitute for consulting qualified healthcare professionals or official prescribing information.
