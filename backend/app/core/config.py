import os
import sys
import logging
from pathlib import Path
from dotenv import load_dotenv

# Search locations for .env files (Current directory, parent directory, and root)
base_dir = Path(__file__).resolve().parent.parent.parent  # backend/ directory
root_dir = base_dir.parent                                 # monorepo root

env_mode = os.getenv("ENVIRONMENT", "development").lower()
target_env_file = ".env.production" if env_mode == "production" else ".env.development"

candidate_paths = [
    root_dir / target_env_file,
    base_dir / target_env_file,
    root_dir / ".env",
    base_dir / ".env",
    Path(".env")
]

# Load first matching environment file
loaded_file = None
for path in candidate_paths:
    if path.exists() and path.is_file():
        load_dotenv(dotenv_path=path, override=False)
        loaded_file = str(path)
        break

logger = logging.getLogger("app.config")
if loaded_file:
    logger.info(f"Loaded environment variables from: {loaded_file}")

class Settings:
    PROJECT_NAME: str = os.getenv("PROJECT_NAME", "Busan Songjeong Urban Accessibility API")
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    
    # Environment & Debug Flags
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development").lower()
    DEBUG: bool = os.getenv("DEBUG", "true").lower() in ("true", "1", "yes")

    # Security Configuration
    SECRET_KEY: str = os.getenv("SECRET_KEY", "dev_secret_key_busan_accessibility_2026_demo_only")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))

    # Governor agent (Letsur OpenAI-compatible gateway via Google ADK / LiteLLM)
    LETSUR_API_KEY: str = os.getenv("LETSUR_API_KEY") or os.getenv("OPENAI_API_KEY") or ""
    LETSUR_BASE_URL: str = os.getenv("LETSUR_BASE_URL", "https://gw.letsur.ai/v1")
    LETSUR_MODEL: str = os.getenv("LETSUR_MODEL", "claude-sonnet-4-6")
    
    # Database Connection Parameters from ENV
    POSTGRES_HOST: str = os.getenv("POSTGRES_HOST", "db")
    POSTGRES_PORT: str = os.getenv("POSTGRES_PORT", "5432")
    POSTGRES_USER: str = os.getenv("POSTGRES_USER", "postgres")
    POSTGRES_PASSWORD: str = os.getenv("POSTGRES_PASSWORD", "postgres")
    POSTGRES_DB: str = os.getenv("POSTGRES_DB", "accessibility_db")
    
    @property
    def DATABASE_URL(self) -> str:
        explicit_url = os.getenv("DATABASE_URL")
        # Detect if running inside a Docker container
        is_container = os.path.exists("/.dockerenv") or os.getenv("IS_DOCKER", "false").lower() == "true"
        
        if explicit_url:
            if not is_container and "@db:" in explicit_url:
                return explicit_url.replace("@db:5432", "@localhost:5001").replace("@db:", "@localhost:5001")
            return explicit_url
            
        host = self.POSTGRES_HOST
        port = self.POSTGRES_PORT
        if not is_container and host == "db":
            host = "localhost"
            port = "5001"
            
        return f"postgresql://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}@{host}:{port}/{self.POSTGRES_DB}"
    
    # Allowed Hosts & CORS Origins
    @property
    def ALLOWED_HOSTS(self) -> list[str]:
        raw = os.getenv("ALLOWED_HOSTS", "localhost,127.0.0.1")
        return [h.strip() for h in raw.split(",") if h.strip()]
    
    @property
    def CORS_ORIGINS(self) -> list[str]:
        raw = os.getenv("CORS_ORIGINS", "http://localhost:4000,http://127.0.0.1:4000")
        if raw.strip() == "*":
            return ["*"]
        return [origin.strip() for origin in raw.split(",") if origin.strip()]

    @property
    def IS_PRODUCTION(self) -> bool:
        return self.ENVIRONMENT == "production"

    @property
    def IS_DEVELOPMENT(self) -> bool:
        return self.ENVIRONMENT == "development"

    def validate_security(self):
        """Perform security validation on startup."""
        if self.IS_PRODUCTION:
            if "dev_secret_key" in self.SECRET_KEY or "CHANGE_THIS" in self.SECRET_KEY:
                logger.warning(
                    "[SECURITY WARNING] Production mode detected with insecure SECRET_KEY! "
                    "Please set a strong SECRET_KEY in your environment."
                )
            if "*" in self.CORS_ORIGINS:
                logger.warning(
                    "[SECURITY WARNING] Production mode detected with wildcard '*' CORS origin! "
                    "Restrict CORS_ORIGINS to trusted frontend domains."
                )

settings = Settings()
settings.validate_security()

