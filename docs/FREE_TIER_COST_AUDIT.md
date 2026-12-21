# THE SIGNAL — Free-Tier Cost & Eligibility Audit (₹0 / $0)

**Audit Date:** 2026-12-21  
**Cost Target:** Strictly **₹0 / $0** (no credit card, no paid subscriptions, no overage billing).

---

## 1. Vercel Hobby Plan (Frontend: `apps/web`) — ELIGIBLE AT ₹0

- **Credit Card Required:** **No** (hard caps prevent surprise charges).
- **Eligibility:** Personal, non-commercial portfolio and educational projects — **THE SIGNAL** (internship scientific storytelling monograph) qualifies cleanly.
- **Verified Monthly Limits:**
  - Fast Data Transfer (Bandwidth): **100 GB / month**
  - Edge Requests & Function Invocations: **1,000,000 / month** each
  - Active CPU: **4 hours / month** | Provisioned Memory: **360 GB-hours / month**
  - Builds: **1 concurrent build**, **45 min** max build duration, **100 deployments/day**
  - Static File Limit: **100 MB** (`THE SIGNAL` total build footprint is `< 2 MB`!)
- **Hard-Cap Behavior:** If a monthly limit is reached, the project pauses until the next 30-day cycle rather than charging overages.
- **Public Access Without Paid Plan:** **Yes.** Production URLs are publicly reachable with zero sign-in as long as Vercel Deployment Protection is disabled (or set to Preview-only Standard Protection).

---

## 2. Railway Trial & Free Plan (Backend: `apps/api`) — ELIGIBLE AT ₹0 WITH SLEEP/CREDIT CAVEATS

- **Credit Card Required:** **No** for either the initial Trial or the ongoing Free plan.
- **Trial vs. Ongoing Free Plan:**
  - **Initial Trial (30 days):** New accounts receive a one-time **$5 credit** (up to 2 vCPU, 1 GB RAM) expiring after 30 days or once $5 is spent.
  - **Ongoing Free Plan ($0 / month):** After the trial, workspaces can run on Railway's `$0/month` **Free plan** with **$5 of monthly usage credits** (resetting monthly, non-rollover), capped at **1 project, up to 3 services, 1 vCPU, 0.5 GB RAM, 0.5 GB volume storage**.
- **Important Free-Tier Restrictions:**
  1. **Idle Sleep:** Containers on the Free plan run serverless-style and **sleep after ~5–10 minutes** without outbound traffic, waking on the next incoming HTTP request (causing brief cold-start latency).
  2. **Metered Usage Ceiling:** While awake, Railway meters active CPU (~$20/vCPU-mo), RAM (~$10/GB-mo), and egress ($0.05/GB) against the $5 monthly credit. An always-hit service could exhaust $5 credits before month-end; an idle/occasionally visited FastAPI service (`<120 MB RAM`, sleeping when idle) stays comfortably within $5/month.
  3. **Fallback Immunity:** Even if Railway is sleeping or reaches its monthly credit cap, **THE SIGNAL's frontend (`apps/web`) serves complete scientific content from `snapshot.v1.json`** with zero outage for public visitors.

---

## 3. Third-Party Asset & Service Cost Breakdown

| Component | Solution Used | Monthly Spend |
|---|---|---|
| Fonts | `Instrument Serif`, `Plus Jakarta Sans`, `IBM Plex Mono` (`next/font/google` self-hosted) | **₹0** |
| Structural Data | RCSB PDB `1BJ1` public coordinates (`pdb-1bj1.json`, 38 KB) | **₹0** |
| Regulatory & Literature Data | FDA `BLA 125085`, EMA EPAR, PubMed PMIDs | **₹0** |
| Database / Auth / Paid Analytics | None (Git-versioned JSON + zero auth + zero trackers) | **₹0** |
| **Total Monthly Spend** | — | **₹0 / $0** |
