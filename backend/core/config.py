import os
from pydantic import BaseModel, Field, field_validator
from functools import lru_cache

class Settings(BaseModel):
    JWT_SECRET_KEY: str = Field(..., description="Secret key for JWT")
    CORS_ORIGINS: str = Field(..., description="Comma separated CORS origins")
    DEV_MODE: bool = Field(default=False, description="Development mode bypasses strict auth")
    AI_PROVIDER_CREDENTIALS: str | None = Field(default=None, description="Optional AI credentials")
    MCP_ENDPOINTS: str | None = Field(default=None, description="Optional MCP endpoints")

    @field_validator("JWT_SECRET_KEY")
    def jwt_secret_key_must_not_be_empty(cls, v):
        if not v:
            raise ValueError("JWT_SECRET_KEY environment variable is not set or empty")
        return v

@lru_cache()
def get_settings() -> Settings:
    return Settings(
        JWT_SECRET_KEY=os.environ.get("JWT_SECRET_KEY", ""),
        CORS_ORIGINS=os.environ.get("CORS_ORIGINS", "http://localhost:3000"),
        DEV_MODE=os.environ.get("DEV_MODE", "false").lower() == "true",
        AI_PROVIDER_CREDENTIALS=os.environ.get("AI_PROVIDER_CREDENTIALS"),
        MCP_ENDPOINTS=os.environ.get("MCP_ENDPOINTS")
    )
