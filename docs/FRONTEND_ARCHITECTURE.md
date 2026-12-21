# THE SIGNAL — Frontend Architecture (`apps/web`)

**Document Status:** Stage 2 — Implemented & Verified  
**Framework:** Next.js 15.3.4 (App Router), React 19.1.0, TypeScript 5.8.3 (`strict: true`), Tailwind CSS v4 + Custom CSS Tokens  
**Public Access:** Open without authentication, sign-in, or user accounts (`₹0 / $0` spend).

---

## 1. Directory Structure

```text
apps/web/
├── .env.example
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tsconfig.json
├── vitest.config.ts
├── vitest.setup.ts
├── scripts/
│   └── sync-snapshot.mjs          # Deterministic build-time sync from apps/api/app/data/snapshot.v1.json
└── src/
    ├── app/
    │   ├── globals.css            # Base light-table grid, focus rings, reduced-motion rules
    │   ├── layout.tsx             # Self-hosted Google Fonts (Instrument Serif, Plus Jakarta Sans, IBM Plex Mono)
    │   └── page.tsx               # Server entrypoint (`revalidate = 300`) loading validated content
    ├── components/
    │   ├── CitationDrawer.tsx     # Accessible slide-over provenance inspector (`Escape` / focus management)
    │   ├── ClinicalRealitySection.tsx  # Warm archival stone Ch. 06 indications, IV dosing & Boxed Warnings
    │   ├── EditorialShell.tsx     # 42% / 58% split-stage scrollytelling shell, hash nav, Epilogue ledger
    │   ├── ErrorBoundary.tsx      # React recovery boundary
    │   ├── PrologueMotif.tsx      # Custom SVG schematic (2mm hypoxia -> VEGF-A -> endothelial intercept)
    │   ├── PrologueSection.tsx    # Opening editorial composition ("A story of the signal that helps tumours grow.")
    │   ├── SpecimenStage.tsx      # Sticky right-hand optical specimen viewport (Stage 2 SVG plates)
    │   └── TopNavBar.tsx          # Restrained persistent nav, Plain/Deep toggle, mobile drawer
    ├── data/
    │   └── snapshot.v1.json       # Synchronized Stage 1 validated snapshot (SHA-256: 8c4daf37...)
    ├── lib/
    │   ├── content.ts             # Offline-resilient loader + Zod validation + citation integrity check
    │   ├── content.test.ts        # Snapshot fallback, byte-parity, and API validation unit tests
    │   └── schemas.ts             # Strict Zod contracts matching FastAPI v1 & snapshot.v1.json
    └── styles/
        └── tokens.css             # Core Obsidian/Stone and double-encoded biological color tokens
```

---

## 2. Offline-First Content & Resilience Pipeline

1. **Single Source of Truth:** `apps/api/app/data/snapshot.v1.json` is copied deterministically into `apps/web/src/data/snapshot.v1.json` via `scripts/sync-snapshot.mjs` during `npm run build` (preserving the bundled file on standalone Vercel deploys).
2. **Synchronous Baseline Validation:** `loadLocalSnapshotBundle()` validates the local snapshot with `ContentSnapshotSchema` (`zod`) and checks citation referential integrity across all chapters, mechanism steps, indications, and glossary terms.
3. **Optional Live API Hydration:** When `NEXT_PUBLIC_API_BASE_URL` is configured, `loadSignalContent()` fetches `/api/v1/meta`, `/chapters`, `/mechanism`, `/indications`, `/citations`, and `/glossary` with a `2500ms` timeout.
4. **Fail-Closed Acceptance:** Any network failure, non-200 status, `provenance_verified: false`, Zod schema mismatch, or missing citation ID leaves the validated Stage 1 snapshot active (`sourceMode: "snapshot_fallback"`).

---

## 3. Deferred to Stage 3 (Intentional Scope Boundary)

- **Three.js / React Three Fiber (`1BJ1` 3D Molecular Stage & Interactive Chapter 5 Signal Balance Scrubber):** Intentionally deferred to Stage 3 per `PROJECT_ROADMAP.md`. Chapters 03–05 currently render Stage 2 architectural optical SVG plates clearly labeled as Stage 2 plates backed by verified `mechanism.json` records.
