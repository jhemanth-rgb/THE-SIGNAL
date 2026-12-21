# THE SIGNAL — Production Deployment Architecture

**Document Status:** Stage 5A — Deployment Readiness Verified (Not Deployed Yet)  
**Cost Ceiling:** **₹0 / $0** (no credit cards, no paid add-ons, no databases)  
**Public Access Mandate:** Zero sign-in, zero authentication walls, zero Vercel Deployment Protection on Production.

---

## 1. Two-Service Decoupled Topology

```text
  Public Visitor (Incognito / Signed-Out Desktop or Mobile)
                          │  HTTPS (No Auth Required)
                          ▼
┌────────────────────────────────────────────────────────────────────┐
│  VERCEL HOBBY ($0/mo, Root: apps/web)                              │
│                                                                    │
│  • Next.js 15.5.31 + React 19.1.10 Static/ISR Edge Delivery (5m)   │
│  • Self-hosted Fonts (woff2) + Dynamic Three.js/R3F Chunks         │
│  • Bundled Verified Snapshot (`snapshot.v1.json`, SHA-256 checked) │
│  • Strict CSP + Security Headers (`next.config.ts`)                │
└───────────────────────────────┬────────────────────────────────────┘
                                │ Optional Server/ISR Fetch (2500ms timeout)
                                │ HTTPS JSON (Strict CORS allowlist)
                                ▼
┌────────────────────────────────────────────────────────────────────┐
│  RAILWAY FREE PLAN ($0/mo, Root: apps/api)                         │
│                                                                    │
│  • Python 3.12-slim Docker Container (`uvicorn`, dynamic `$PORT`)  │
│  • FastAPI + Pydantic v2 Provenance-Validated `/api/v1/*` API      │
│  • Sleeps after ~5–10 min idle; wakes on incoming HTTP request     │
│  • Health Probe: `GET /health` | Readiness: `GET /ready`           │
└────────────────────────────────────────────────────────────────────┘
```

---

## 2. Offline-First Resilience Against Cold Starts & Free-Tier Sleep

Because Railway's `$0/month` Free plan puts idle containers to sleep after ~5–10 minutes (and enforces a `$5/month` usage credit ceiling), the frontend **never blocks on Railway**:
1. At Vercel build time (`npm run build`), Next.js prerenders `/` using the Stage 1/4 validated snapshot (`src/data/snapshot.v1.json`).
2. When `NEXT_PUBLIC_API_BASE_URL` is configured, ISR (`revalidate = 300`) attempts a `2500ms` fetch against Railway `/api/v1/*`, validates every response with `zod` + citation integrity checks, and silently retains the verified snapshot if Railway is sleeping, unreachable, or returns an unexpected status.
3. Visitors always receive an immediate `200 OK` response with the autonomous living experience active from Frame 1.

---

## 3. Rollback & Public Access Verification

- **Vercel Rollback:** Instant 1-click rollback in Vercel Deployments (`Promote to Production` on the prior immutable deployment).
- **Railway Rollback:** Redeploy or roll back to the previous image deployment in Railway Deployment History.
- **Public No-Sign-In Verification:** Every release must be tested in a signed-out/incognito browser confirming HTTP `200 OK` on `/` without a Vercel SSO/Authentication redirect and HTTP `200 OK` on Railway `/health` and `/api/v1/meta`.
