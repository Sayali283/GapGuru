from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_env: str = "development"
    app_secret: str = "dev-secret-change-in-prod"
    database_url: str = "sqlite:///./gapguru.db"
    supabase_url: str = ""
    supabase_anon_key: str = ""
    supabase_service_role_key: str = ""
    gemini_api_key: str = ""
    gemini_model: str = ""
    allowed_origins: str = "http://localhost:3000,http://localhost:3001"
    ai_request_timeout_seconds: int = 30
    ai_max_retries: int = 2


settings = Settings()
