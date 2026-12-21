"""Endpoint, schema, and public-access tests for THE SIGNAL API."""

from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app
from app.schemas.content import (
    ApiMetaResponse,
    ChapterDetailResponse,
    ChaptersListResponse,
    CitationDetailResponse,
    CitationsListResponse,
    GlossaryDetailResponse,
    GlossaryListResponse,
    HealthResponse,
    IndicationsResponse,
    MechanismResponse,
    ReadinessResponse,
    SignalBalanceResponse,
)


def _make_client() -> TestClient:
    settings = Settings(environment="test", allowed_origins="http://localhost:3000")
    return TestClient(create_app(settings=settings))


def test_health_and_readiness_endpoints() -> None:
    with _make_client() as client:
        health_res = client.get("/health")
        assert health_res.status_code == 200
        health = HealthResponse.model_validate(health_res.json())
        assert health.status == "ok"

        ready_res = client.get("/ready")
        assert ready_res.status_code == 200
        ready = ReadinessResponse.model_validate(ready_res.json())
        assert ready.status == "ready"
        assert ready.provenance_valid is True
        assert len(ready.content_hash) == 64
        assert ready.citation_count == 14
        assert ready.claim_count >= 20


def test_meta_endpoint_and_public_access() -> None:
    with _make_client() as client:
        res = client.get("/api/v1/meta")
        assert res.status_code == 200
        meta = ApiMetaResponse.model_validate(res.json())
        assert meta.api_version == "v1"
        assert meta.provenance_verified is True
        assert meta.public_access is True
        assert meta.applicable_fda_label == "BLA 125085 (DailyMed Rev. 10/2026; Sec. 1.1 rev. 09/2022)"
        assert meta.counts["chapters"] == 8
        assert meta.counts["mechanism_steps"] == 6
        assert meta.counts["citations"] == 14


def test_chapters_list_and_detail() -> None:
    with _make_client() as client:
        list_res = client.get("/api/v1/chapters")
        assert list_res.status_code == 200
        chapters = ChaptersListResponse.model_validate(list_res.json())
        assert chapters.count == 8
        assert [c.chapter_id for c in chapters.items] == [
            "prologue",
            "chapter-01",
            "chapter-02",
            "chapter-03",
            "chapter-04",
            "chapter-05",
            "chapter-06",
            "epilogue",
        ]

        detail_res = client.get("/api/v1/chapters/chapter-04")
        assert detail_res.status_code == 200
        detail = ChapterDetailResponse.model_validate(detail_res.json())
        assert detail.item.chapter_id == "chapter-04"
        resolved_ids = {c.citation_id for c in detail.resolved_citations}
        assert {"REF-FDA-PI", "REF-PRESTA-1997", "REF-MULLER-1998"}.issubset(resolved_ids)


def test_mechanism_endpoint_covers_six_ordered_steps() -> None:
    with _make_client() as client:
        res = client.get("/api/v1/mechanism")
        assert res.status_code == 200
        mech = MechanismResponse.model_validate(res.json())
        assert mech.count == 6
        assert [step.sequence_order for step in mech.steps] == [1, 2, 3, 4, 5, 6]
        assert "does not directly destroy cancer cells" in mech.guardrail_summary.lower()


def test_indications_distinguishes_approved_and_withdrawn_historical() -> None:
    with _make_client() as client:
        res = client.get("/api/v1/indications")
        assert res.status_code == 200
        ind = IndicationsResponse.model_validate(res.json())
        assert ind.counts_by_status["approved"] == 7
        assert ind.counts_by_status["withdrawn_historical"] == 1
        assert ind.counts_by_status["investigational_context"] == 1
        assert ind.administration_summary.mean_half_life_days == 20
        assert len(ind.boxed_warnings) == 3

        mbc = next(i for i in ind.items if i.indication_id == "ind-mbc-withdrawn")
        assert mbc.status == "withdrawn_historical"
        assert "REVOKED" in mbc.regimen_summary


def test_citations_and_glossary_endpoints() -> None:
    with _make_client() as client:
        cites_res = client.get("/api/v1/citations")
        assert cites_res.status_code == 200
        cites = CitationsListResponse.model_validate(cites_res.json())
        assert cites.count == 14

        cite_res = client.get("/api/v1/citations/REF-MULLER-1998")
        assert cite_res.status_code == 200
        cite = CitationDetailResponse.model_validate(cite_res.json())
        assert cite.item.pdb_id == "1BJ1"
        assert cite.item.pmid == "9753694"

        gloss_res = client.get("/api/v1/glossary")
        assert gloss_res.status_code == 200
        gloss = GlossaryListResponse.model_validate(gloss_res.json())
        assert gloss.count == 12

        term_res = client.get("/api/v1/glossary/vegf-a")
        assert term_res.status_code == 200
        term = GlossaryDetailResponse.model_validate(term_res.json())
        assert term.item.term_id == "vegf-a"
        assert len(term.resolved_citations) >= 1


def test_signal_balance_simulation_endpoint() -> None:
    with _make_client() as client:
        low_res = client.post(
            "/api/v1/simulation/signal-balance",
            json={"bevacizumab_pct": 0, "hypoxia_mode": "tumour_excess"},
        )
        high_res = client.post(
            "/api/v1/simulation/signal-balance",
            json={"bevacizumab_pct": 90, "hypoxia_mode": "tumour_excess"},
        )
        assert low_res.status_code == 200
        assert high_res.status_code == 200
        low = SignalBalanceResponse.model_validate(low_res.json())
        high = SignalBalanceResponse.model_validate(high_res.json())
        assert low.free_vegfa_index > high.free_vegfa_index
        assert low.vegfr2_activation_index > high.vegfr2_activation_index
        assert high.vegfr2_activation_index > 0.0  # never claims total absolute zero
        assert "does not directly destroy cancer cells" in high.scientific_disclaimer.lower()


def test_invalid_and_missing_identifiers_return_422_and_404() -> None:
    with _make_client() as client:
        # Valid pattern, non-existent IDs -> 404
        assert client.get("/api/v1/chapters/chapter-99").status_code == 404
        assert client.get("/api/v1/citations/REF-NONEXISTENT-999").status_code == 404
        assert client.get("/api/v1/glossary/nonexistent-term").status_code == 404

        # Invalid path parameter format (e.g., uppercase, dots, path-like chars) -> 422
        assert client.get("/api/v1/chapters/BAD_ID!").status_code == 422
        assert client.get("/api/v1/citations/not-a-ref").status_code == 422
        assert client.get("/api/v1/glossary/..bad").status_code == 422

        # No admin endpoints exposed
        assert client.get("/admin").status_code == 404
        assert client.post("/api/v1/chapters").status_code == 405
