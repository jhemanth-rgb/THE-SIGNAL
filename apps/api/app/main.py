"""FastAPI application factory and entrypoint for THE SIGNAL."""

from contextlib import asynccontextmanager
import logging
from pathlib import Path
from typing import AsyncIterator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import Settings, get_settings
from app.core.exceptions import register_exception_handlers
from app.core.logging import configure_logging
from app.core.security import SecurityAndObservabilityMiddleware, SlidingWindowRateLimiter
from app.routers import health, v1
from app.services.registry import load_and_validate_registry


def create_app(
    *,
    settings: Settings | None = None,
    data_dir: Path | None = None,
) -> FastAPI:
    """Create and configure THE SIGNAL FastAPI application."""
    active_settings = settings or get_settings()
    active_data_dir = data_dir or active_settings.data_dir
    logger = configure_logging(active_settings.log_level)

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        app.state.registry = load_and_validate_registry(active_data_dir)
        logger.info(
            "Scientific content registry validated and loaded (version=%s, hash=%s)",
            app.state.registry.dataset_version,
            app.state.registry.content_hash[:12],
        )
        yield
        app.state.registry = None

    app = FastAPI(
        title=active_settings.app_name,
        version=active_settings.app_version,
        description=(
            "Public, provenance-validated scientific content API for THE SIGNAL "
            "(Bevacizumab and VEGF-A signalling)."
        ),
        docs_url=None if active_settings.is_production else "/docs",
        redoc_url=None if active_settings.is_production else "/redoc",
        openapi_url=None if active_settings.is_production else "/openapi.json",
        lifespan=lifespan,
    )

    # Strict CORS allowlist (no wildcard credentials; public read-only API)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=active_settings.cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type", "Accept"],
        max_age=600,
    )

    rate_limiter = SlidingWindowRateLimiter(
        max_requests=active_settings.rate_limit_per_minute,
        window_seconds=60,
    )
    app.state.rate_limiter = rate_limiter

    app.add_middleware(
        SecurityAndObservabilityMiddleware,
        rate_limiter=rate_limiter,
        max_body_bytes=active_settings.max_request_body_bytes,
    )

    register_exception_handlers(app, is_production=active_settings.is_production)

    app.include_router(health.router)
    app.include_router(v1.router)

    return app


app = create_app()
