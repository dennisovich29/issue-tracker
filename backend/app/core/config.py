from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

_ENV_FILE = Path(__file__).resolve().parents[2] / ".env"


class Settings(BaseSettings):
    ENVIRONMENT: str = "development"
    DATABASE_URL: str = (
        "postgresql+asyncpg://postgres:password@localhost:5434/issue_tracker"
    )
    REDIS_URL: str = "redis://localhost:6379/0"
    SECRET_KEY: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    MAX_SESSIONS_PER_USER: int = 5

    model_config = SettingsConfigDict(env_file=str(_ENV_FILE))


settings = Settings()  # type: ignore[call-arg]  # populated from env vars
