# THE SIGNAL — Railway Backend Deployment Guide (`apps/api`)

**Target Plan:** Railway Free Plan (`$0 / month`, no credit card required; follows 30-day `$5` Trial)  
**Root Directory:** `apps/api`  
**Config Files:** `apps/api/Dockerfile`, `apps/api/railway.toml`, `apps/api/.dockerignore`

---

## 1. Service & Build Configuration

1. **Service Root Directory:** `apps/api`
2. **Builder:** `DOCKERFILE` (`railway.toml` points to `Dockerfile` using `python:3.12-slim` + non-root `appuser`).
3. **Dynamic Port Binding:** `Dockerfile` executes:
   ```sh
   uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --proxy-headers --forwarded-allow-ips='*'
   ```
   - `--proxy-headers` ensures `SlidingWindowRateLimiter` reads client IPs behind Railway's edge proxy.
4. **Health Check:** `railway.toml` sets `healthcheckPath = "/health"`, `healthcheckTimeout = 60`, `restartPolicyType = "ON_FAILURE"`.

---

## 2. Environment Variables (Railway Service Variables)

| Variable | Production Value | Purpose |
|---|---|---|
| `ENVIRONMENT` | `production` | Disables `/docs`, `/redoc`, `/openapi.json`; hides validation internals; forbids `*` CORS. |
| `LOG_LEVEL` | `INFO` | Structured single-line JSON logs. |
| `ALLOWED_ORIGINS` | `https://<your-vercel-project>.vercel.app` | Strict CORS allowlist (comma-separated if adding a custom domain). |
| `RATE_LIMIT_PER_MINUTE` | `120` | Sliding-window request limit (`/health` and `/ready` exempt). |
| `MAX_REQUEST_BODY_BYTES` | `16384` | Rejects oversized POST bodies (`413`). |

*(No database URL, Redis URL, or third-party API secrets are required.)*

---

## 3. Free-Tier Runtime Behavior & Python Compatibility

- **Sleep / Wake:** On Railway's `$0/month` Free plan, the FastAPI container sleeps after ~5–10 minutes without outbound activity and wakes on the next incoming request (slight cold-start latency). Because the Vercel frontend ships `snapshot.v1.json`, public visitors are never blocked while Railway wakes.
- **Python Version Check:** Local development ran on `Python 3.14.2`, while `Dockerfile` pins `python:3.12-slim`. `requirements.txt` pins `fastapi>=0.135.0,<1.0.0` so Starlette `HTTP_413_CONTENT_TOO_LARGE` and `HTTP_422_UNPROCESSABLE_CONTENT` constants resolve cleanly on Python 3.12.

---

## 4. Health Verification & Rollback

- Verify `GET https://<your-api>.up.railway.app/health` returns `{"status":"ok",...}` and `GET /ready` returns `{"status":"ready","provenance_valid":true,...}`.
- Verify `GET /docs` returns `404` in production mode.
- **Rollback:** In Railway → Service → **Deployments**, redeploy/roll back to the last verified green build.
