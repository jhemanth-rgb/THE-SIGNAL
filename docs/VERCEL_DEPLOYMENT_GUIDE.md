# THE SIGNAL — Vercel Frontend Deployment Guide (`apps/web`)

**Target Plan:** Vercel Hobby (`$0 / month`, no credit card required)  
**Root Directory:** `apps/web`  
**Config File:** `apps/web/vercel.json`

---

## 1. Project Settings on Vercel

1. **Import Repository:** Connect the repository after Stage 5B approval (never deploy commercial/monetized products on Hobby; THE SIGNAL is an educational/portfolio monograph).
2. **Root Directory:** Set to `apps/web`.
3. **Framework Preset:** `Next.js` (auto-detected via `vercel.json`).
4. **Build & Install Commands:**
   - Install Command: `npm install`
   - Build Command: `npm run build` (runs `sync:snapshot` + `next build`)
   - Output Directory: `.next` (default)

---

## 2. Environment Variables (Vercel Project Settings)

Add only public, non-secret variables (never store secrets in `NEXT_PUBLIC_*`):

| Variable | Value | Required? |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | `https://<your-railway-service>.up.railway.app` (no trailing slash) | Optional (leave blank for pure snapshot mode) |
| `NEXT_PUBLIC_SITE_URL` | `https://<your-vercel-project>.vercel.app` | Optional |

---

## 3. Critical Public Access Setting (Deployment Protection)

To ensure visitors and reviewers open **THE SIGNAL** without signing in:
- In Vercel Project Settings → **Deployment Protection**:
  - Set **Vercel Authentication** to **Only Preview Deployments** (*Standard Protection*) or **Disabled** so the **Production** URL is 100% publicly accessible without sign-in.
  - Never enable Password Protection (paid Pro add-on) or lock Production behind Vercel Login.

---

## 4. Post-Deploy Verification & Rollback

1. Open the Production URL in a **signed-out / incognito** browser window.
2. Confirm `200 OK`, zero auth redirect, `Live · Auto-Playing` active on load, and `Chapter 04` 3D PDB `1BJ1` loading cleanly.
3. Verify HTTP headers (`Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`).
4. **Rollback:** Open Vercel → **Deployments** → select previous healthy deployment → **Instant Rollback**.
