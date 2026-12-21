"""Snapshot determinism, readiness failure, CORS, rate-limiting, and security tests."""

import json
from pathlib import Path

from fastapi.testclient import TestClient
import pytest

from app.core.config import Settings
from app.main import create_app
from app.services.snapshot import (
    DEFAULT_SNAPSHOT_PATH,
    generate_snapshot_file,
    verify_snapshot_file,
)


DATA_DIR = Path(__file__).resolve().parent.parent / "app" / "data"


def test_snapshot_is_reproducible_and_matches_committed_file(tmp_path: Path) -> None:
    snap_a = tmp_path / "snap_a.json"
    snap_b = tmp_path / "snap_b.json"

    first = generate_snapshot_file(DATA_DIR, snap_a)
    second = generate_snapshot_file(DATA_DIR, snap_b)

    assert first.content_hash == second.content_hash
    assert snap_a.read_bytes() == snap_b.read_bytes()
    assert verify_snapshot_file(DATA_DIR, DEFAULT_SNAPSHOT_PATH) is True

    # Tampered snapshot must fail verification
    tampered = json.loads(snap_a.read_text(encoding="utf-8"))
    tampered["payload"]["chapters"]["items"][0]["chapter_title"] = "Tampered Title"
    tampered_path = tmp_path / "tampered.json"
    tampered_path.write_text(json.dumps(tampered), encoding="utf-8")
    assert verify_snapshot_file(DATA_DIR, tampered_path) is False


def test_security_headers_and_cors_allowlist() -> None:
    settings = Settings(
        environment="production",
        allowed_origins="https://the-signal.vercel.app",
    )
    app = create_app(settings=settings)
    with TestClient(app) as client:
        # Production disables interactive OpenAPI/docs exposure
        assert client.get("/docs").status_code == 404
        assert client.get("/openapi.json").status_code == 404

        res = client.get(
            "/api/v1/meta",
            headers={"Origin": "https://the-signal.vercel.app"},
        )
        assert res.status_code == 200
        assert res.headers["access-control-allow-origin"] == "https://the-signal.vercel.app"
        assert res.headers["x-content-type-options"] == "nosniff"
        assert res.headers["x-frame-options"] == "DENY"
        assert res.headers["referrer-policy"] == "strict-origin-when-cross-origin"
        assert "X-Request-ID" in res.headers

        # Disallowed origin receives no ACAO header
        disallowed = client.get(
            "/api/v1/meta",
            headers={"Origin": "https://evil.example.com"},
        )
        assert "access-control-allow-origin" not in disallowed.headers


def test_production_forbids_wildcard_cors() -> None:
    settings = Settings(environment="production", allowed_origins="*")
    with pytest.raises(ValueError, match="Wildcard"):
        _ = settings.cors_origins


def test_rate_limit_and_payload_size_guardrails() -> None:
    settings = Settings(
        environment="test",
        allowed_origins="http://localhost:3000",
        rate_limit_per_minute=10,
        max_request_body_bytes=1024,
    )
    app = create_app(settings=settings)
    with TestClient(app) as client:
        oversized = {"bevacizumab_pct": 50, "padding": "x" * 2048}
        too_big = client.post("/api/v1/simulation/signal-balance", json=oversized)
        assert too_big.status_code == 413

        # Remaining 10 requests succeed, 11th triggers 429; /health remains exempt
        for _ in range(10):
            assert client.get("/api/v1/meta").status_code == 200
        limited = client.get("/api/v1/meta")
        assert limited.status_code == 429
        assert limited.json()["error"]["code"] == "RATE_LIMIT_EXCEEDED"
        assert client.get("/health").status_code == 200


def test_ready_returns_503_if_registry_unloaded() -> None:
    settings = Settings(environment="test", allowed_origins="http://localhost:3000")
    app = create_app(settings=settings)
    # Call without entering lifespan context so app.state.registry is absent
    client = TestClient(app)
    res = client.get("/ready")
    assert res.status_code == 503
    assert res.json()["status"] == "not_ready"

    meta_res = client.get("/api/v1/meta")
    assert meta_res.status_code == 503
    assert meta_res.json()["error"]["code"] == "REGISTRY_UNAVAILABLE"
