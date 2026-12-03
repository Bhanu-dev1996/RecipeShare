from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "RecipeShare API"
    environment: str = "development"
    api_prefix: str = "/api/v1"
    database_url: str = "sqlite:///./recipeshare_dev.db"

    supabase_url: str = ""
    supabase_anon_key: str = ""
    supabase_publishable_key: str = ""
    supabase_jwt_secret: str = "dev-insecure-secret-change-in-prod"
    supabase_storage_bucket: str = "recipe-media"
    cors_origins: str = "http://localhost:3000,http://localhost:5173"

    max_image_bytes: int = 10 * 1024 * 1024  # 10 MB

    @property
    def active_supabase_client_key(self) -> str:
        return self.supabase_publishable_key or self.supabase_anon_key

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


settings = Settings()
