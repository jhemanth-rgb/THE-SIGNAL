"""Health and readiness probe endpoints."""

from fastapi import APIRouter, Request, Response, status

from app.core.config import get_settings
from app.schemas.content import HealthResponse, ReadinessResponse
from app.services.registry import ValidatedRegistry

router = APIRouter(tags=["probes"])


@router.get("/health", response_model=HealthResponse, summary="Service liveness probe")
async def get_health() -> HealthResponse:
    settings = get_settings()
    return HealthResponse(
        status="ok",
        service=settings.app_name,
        version=settings.app_version,
        environment=settings.environment,
    )


@router.get("/ready", response_model=ReadinessResponse, summary="Registry readiness probe")
async def get_ready(request: Request, response: Response) -> ReadinessResponse:
    registry: ValidatedRegistry | None = getattr(request.app.state, "registry", None)
    if registry is None:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        return ReadinessResponse(
            status="not_ready",
            dataset_version="unavailable",
            content_hash="",
            provenance_valid=False,
            citation_count=0,
            claim_count=0,
        )

    return ReadinessResponse(
        status="ready",
        dataset_version=registry.dataset_version,
        content_hash=registry.content_hash,
        provenance_valid=True,
        citation_count=registry.counts["citations"],
        claim_count=registry.counts["claims"],
    )
