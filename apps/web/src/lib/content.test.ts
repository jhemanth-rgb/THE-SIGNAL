import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadLocalSnapshotBundle, loadSignalContent } from "@/lib/content";

describe("Stage 1 Snapshot & Resilient Content Loader", () => {
  it("loads the Stage 1 local snapshot reliably with zero backend", () => {
    const bundle = loadLocalSnapshotBundle();
    expect(bundle.sourceMode).toBe("snapshot_fallback");
    expect(bundle.datasetVersion).toBe("2026.12.21-stage4");
    expect(bundle.contentHash).toMatch(/^[a-f0-9]{64}$/);
    expect(bundle.chapters).toHaveLength(8);
    expect(bundle.mechanismSteps).toHaveLength(6);
    expect(bundle.citations).toHaveLength(14);
    expect(bundle.indications).toHaveLength(9);
  });

  it("matches apps/api/app/data/snapshot.v1.json byte-for-byte", () => {
    const webSnap = path.resolve(process.cwd(), "src/data/snapshot.v1.json");
    const apiSnap = path.resolve(
      process.cwd(),
      "../api/app/data/snapshot.v1.json"
    );
    expect(fs.existsSync(apiSnap)).toBe(true);
    expect(fs.readFileSync(webSnap, "utf-8")).toBe(
      fs.readFileSync(apiSnap, "utf-8")
    );
  });

  it("falls back safely to local snapshot when Railway API is unreachable", async () => {
    const failingFetch: typeof fetch = async () => {
      throw new Error("ECONNREFUSED");
    };
    const bundle = await loadSignalContent({
      apiBaseUrl: "http://127.0.0.1:9999",
      fetchFn: failingFetch,
    });
    expect(bundle.sourceMode).toBe("snapshot_fallback");
    expect(bundle.chapters).toHaveLength(8);
  });

  it("rejects malformed or empty API responses and keeps valid snapshot content", async () => {
    const malformedFetch: typeof fetch = async () =>
      new Response(JSON.stringify({ unexpected: "corrupt" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });

    const bundle = await loadSignalContent({
      apiBaseUrl: "https://api.example.test",
      fetchFn: malformedFetch,
    });
    expect(bundle.sourceMode).toBe("snapshot_fallback");
    expect(bundle.citations).toHaveLength(14);
  });

  it("accepts valid schema-compliant responses from the FastAPI backend", async () => {
    const baseline = loadLocalSnapshotBundle();
    const rawSnapshot = JSON.parse(
      fs.readFileSync(
        path.resolve(process.cwd(), "src/data/snapshot.v1.json"),
        "utf-8"
      )
    );

    const mockApiFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url.endsWith("/api/v1/meta")) {
        return Response.json({
          api_version: "v1",
          schema_version: rawSnapshot.schema_version,
          dataset_version: rawSnapshot.dataset_version,
          content_hash: rawSnapshot.content_hash,
          applicable_fda_label: rawSnapshot.applicable_fda_label,
          counts: rawSnapshot.counts,
          provenance_verified: true,
          public_access: true,
        });
      }
      if (url.endsWith("/api/v1/chapters")) {
        return Response.json({
          api_version: "v1",
          dataset_version: rawSnapshot.dataset_version,
          count: rawSnapshot.payload.chapters.items.length,
          items: rawSnapshot.payload.chapters.items,
        });
      }
      if (url.endsWith("/api/v1/mechanism")) {
        return Response.json({
          api_version: "v1",
          dataset_version: rawSnapshot.dataset_version,
          guardrail_summary: rawSnapshot.payload.mechanism.guardrail_summary,
          count: rawSnapshot.payload.mechanism.steps.length,
          steps: rawSnapshot.payload.mechanism.steps,
        });
      }
      if (url.endsWith("/api/v1/indications")) {
        return Response.json({
          api_version: "v1",
          dataset_version: rawSnapshot.dataset_version,
          applicable_label_version:
            rawSnapshot.payload.indications.applicable_label_version,
          administration_summary:
            rawSnapshot.payload.indications.administration_summary,
          boxed_warnings: rawSnapshot.payload.indications.boxed_warnings,
          misconception_guardrails:
            rawSnapshot.payload.indications.misconception_guardrails,
          counts_by_status: {
            approved: 7,
            withdrawn_historical: 1,
            investigational_context: 1,
          },
          items: rawSnapshot.payload.indications.items,
        });
      }
      if (url.endsWith("/api/v1/citations")) {
        return Response.json({
          api_version: "v1",
          dataset_version: rawSnapshot.dataset_version,
          count: rawSnapshot.payload.citations.items.length,
          items: rawSnapshot.payload.citations.items,
        });
      }
      if (url.endsWith("/api/v1/glossary")) {
        return Response.json({
          api_version: "v1",
          dataset_version: rawSnapshot.dataset_version,
          count: rawSnapshot.payload.glossary.items.length,
          items: rawSnapshot.payload.glossary.items,
        });
      }
      return new Response("Not found", { status: 404 });
    };

    const hydrated = await loadSignalContent({
      apiBaseUrl: "https://api.example.test",
      fetchFn: mockApiFetch,
    });
    expect(hydrated.sourceMode).toBe("live_api");
    expect(hydrated.contentHash).toBe(baseline.contentHash);
  });
});
