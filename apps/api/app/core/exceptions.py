"""Centralized exception types and FastAPI error handlers."""

import logging
from typing import Any

from fastapi import FastAPI, HTTPException, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

logger = logging.getLogger("the_signal.errors")


class ResourceNotFoundError(Exception):
    """Raised when a requested scientific resource ID does not exist."""

    def __init__(self, resource: str, identifier: str) -> None:
        self.resource = resource
        self.identifier = identifier
        super().__init__(f"{resource} '{identifier}' not found.")


class RegistryNotReadyError(Exception):
    """Raised when the scientific content registry failed or has not completed validation."""


def _error_body(
    *,
    code: str,
    message: str,
    request_id: str | None = None,
    details: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    body: dict[str, Any] = {
        "error": {
            "code": code,
            "message": message,
        }
    }
    if request_id:
        body["error"]["request_id"] = request_id
    if details:
        body["error"]["details"] = details
    return body


def register_exception_handlers(app: FastAPI, *, is_production: bool) -> None:
    """Attach centralized JSON exception handlers that never leak internals."""

    @app.exception_handler(ResourceNotFoundError)
    async def handle_not_found(request: Request, exc: ResourceNotFoundError) -> JSONResponse:
        return JSONResponse(
            status_code=status.HTTP_404_NOT_FOUND,
            content=_error_body(
                code="RESOURCE_NOT_FOUND",
                message=f"Requested {exc.resource} was not found.",
                request_id=getattr(request.state, "request_id", None),
            ),
        )

    @app.exception_handler(RegistryNotReadyError)
    async def handle_not_ready(request: Request, exc: RegistryNotReadyError) -> JSONResponse:
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content=_error_body(
                code="REGISTRY_UNAVAILABLE",
                message="Scientific content registry is currently unavailable.",
                request_id=getattr(request.state, "request_id", None),
            ),
        )

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(
        request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        sanitized_details = [
            {
                "location": [str(part) for part in err.get("loc", [])],
                "message": err.get("msg", "Invalid parameter."),
                "type": err.get("type", "value_error"),
            }
            for err in exc.errors()
        ]
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            content=_error_body(
                code="VALIDATION_ERROR",
                message="Request parameters failed validation.",
                request_id=getattr(request.state, "request_id", None),
                details=sanitized_details if not is_production else None,
            ),
        )

    @app.exception_handler(HTTPException)
    async def handle_http_exception(request: Request, exc: HTTPException) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content=_error_body(
                code="HTTP_ERROR",
                message=str(exc.detail) if not is_production else "Request could not be processed.",
                request_id=getattr(request.state, "request_id", None),
            ),
        )

    @app.exception_handler(Exception)
    async def handle_unexpected_error(request: Request, exc: Exception) -> JSONResponse:
        logger.exception(
            "Unhandled server exception",
            extra={
                "request_id": getattr(request.state, "request_id", None),
                "path": request.url.path,
            },
        )
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content=_error_body(
                code="INTERNAL_SERVER_ERROR",
                message="An unexpected internal error occurred.",
                request_id=getattr(request.state, "request_id", None),
            ),
        )
