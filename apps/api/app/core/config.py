"""Environment-based configuration for THE SIGNAL API."""

from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Typed runtime settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    app_name: str = "THE SIGNAL Scientific Content API"
    app_version: str = "1.0.0"
    api_v1_prefix: str = "/api/v1"
    environment: Literal["development", "test", "production"] = "development"
    log_level: Literal["DEBUG", "INFO", "WARNING", "ERROR"] = "INFO"

    allowed_origins: str = Field(
        default="http://localhost:3000,http://127.0.0.1:3000",
        description="Comma-separated list of allowed CORS origins.",
    )
    rate_limit_per_minute: int = Field(default=120, ge=10, le=5000)
    max_request_body_bytes: int = Field(default=16384, ge=1024, le=1048576)

    data_dir: Path = Field(
        default_factory=lambda: Path(__file__).resolve().parent.parent / "data"
    )

    @field_validator("allowed_origins")
    @classmethod
    def validate_allowed_origins(cls, value: str) -> str:
        origins = [item.strip() for item in value.split(",") if item.strip()]
        if not origins:
            raise ValueError("ALLOWED_ORIGINS must contain at least one origin.")
        return ",".join(origins)

    @property
    def cors_origins(self) -> list[str]:
        """Return parsed CORS allowlist origins."""
        origins = [item.strip() for item in self.allowed_origins.split(",") if item.strip()]
        if self.environment == "production" and "*" in origins:
            raise ValueError("Wildcard '*' CORS origin is forbidden in production.")
        return origins

    @property
    def is_production(self) -> bool:
        return self.environment == "production"


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Cached settings accessor."""
    return Settings()
