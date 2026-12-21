"""Security headers, request-size guardrails, and sliding-window rate limiting."""

import logging
import time
import uuid
from collections import defaultdict, deque
from threading import Lock
from typing import Awaitable, Callable

from fastapi import Request, Response, status
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.types import ASGIApp

logger = logging.getLogger("the_signal.security")


class SlidingWindowRateLimiter:
    """In-memory per-IP sliding-window rate limiter (zero external dependencies)."""

    def __init__(self, max_requests: int, window_seconds: int = 60) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._lock = Lock()

    def allow(self, client_key: str) -> tuple[bool, int]:
        now = time.monotonic()
        cutoff = now - self.window_seconds
        with self._lock:
            bucket = self._hits[client_key]
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()
            if len(bucket) >= self.max_requests:
                return False, 0
            bucket.append(now)
            remaining = max(0, self.max_requests - len(bucket))
            return True, remaining

    def reset(self) -> None:
        with self._lock:
            self._hits.clear()


class SecurityAndObservabilityMiddleware(BaseHTTPMiddleware):
    """Enforces request size limits, rate limits, security headers, and request IDs."""

    def __init__(
        self,
        app: ASGIApp,
        *,
        rate_limiter: SlidingWindowRateLimiter,
        max_body_bytes: int,
    ) -> None:
        super().__init__(app)
        self.rate_limiter = rate_limiter
        self.max_body_bytes = max_body_bytes

    async def dispatch(
        self, request: Request, call_next: Callable[[Request], Awaitable[Response]]
    ) -> Response:
        request_id = str(uuid.uuid4())
        request.state.request_id = request_id
        start = time.perf_counter()

        # Check Content-Length header if present
        content_length = request.headers.get("content-length")
        if content_length is not None:
            try:
                if int(content_length) > self.max_body_bytes:
                    return JSONResponse(
                        status_code=status.HTTP_413_CONTENT_TOO_LARGE,
                        content={
                            "error": {
                                "code": "PAYLOAD_TOO_LARGE",
                                "message": "Request body exceeds allowed size limit.",
                                "request_id": request_id,
                            }
                        },
                    )
            except ValueError:
                return JSONResponse(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    content={
                        "error": {
                            "code": "INVALID_CONTENT_LENGTH",
                            "message": "Invalid Content-Length header.",
                            "request_id": request_id,
                        }
                    },
                )

        # Enforce actual body size for chunked bodies
        if request.method in {"POST", "PUT", "PATCH"}:
            body = await request.body()
            if len(body) > self.max_body_bytes:
                return JSONResponse(
                    status_code=status.HTTP_413_CONTENT_TOO_LARGE,
                    content={
                        "error": {
                            "code": "PAYLOAD_TOO_LARGE",
                            "message": "Request body exceeds allowed size limit.",
                            "request_id": request_id,
                        }
                    },
                )

        client_ip = request.client.host if request.client else "unknown"
        # Health endpoints remain exempt from rate-limiting so platform probes never fail
        remaining = self.rate_limiter.max_requests
        if request.url.path not in {"/health", "/ready"}:
            allowed, remaining = self.rate_limiter.allow(client_ip)
            if not allowed:
                return JSONResponse(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    headers={"Retry-After": "60"},
                    content={
                        "error": {
                            "code": "RATE_LIMIT_EXCEEDED",
                            "message": "Too many requests. Please try again shortly.",
                            "request_id": request_id,
                        }
                    },
                )

        response = await call_next(request)
        duration_ms = round((time.perf_counter() - start) * 1000, 2)

        # Standard security headers
        response.headers["X-Request-ID"] = request_id
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
        response.headers["X-RateLimit-Limit"] = str(self.rate_limiter.max_requests)
        response.headers["X-RateLimit-Remaining"] = str(remaining)

        if request.url.path.startswith("/api/v1/") and request.method == "GET":
            response.headers.setdefault("Cache-Control", "public, max-age=300")
        else:
            response.headers.setdefault("Cache-Control", "no-store")

        logger.info(
            "Request completed",
            extra={
                "request_id": request_id,
                "method": request.method,
                "path": request.url.path,
                "status_code": response.status_code,
                "duration_ms": duration_ms,
            },
        )
        return response
