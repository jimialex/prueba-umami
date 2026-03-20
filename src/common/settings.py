from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    project_name: str = "prueba-posthog"
    description: str = "FastAPI backend for analytics orchestration"
    version: str = "0.1.0"
    environment: str = "development"
    app_host: str = "0.0.0.0"
    app_port: int = 8500
    database_url: str = "postgresql+psycopg://prueba_posthog:prueba_posthog@postgres:5432/prueba_posthog"
    cors_origins: list[str] = Field(
        default_factory=lambda: ["http://localhost:3500", "http://127.0.0.1:3500"]
    )


settings = Settings()
