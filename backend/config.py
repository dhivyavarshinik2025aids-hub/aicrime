import os

class Settings:
    SECRET_KEY: str = os.getenv("SECRET_KEY", "karnataka_state_police_crimevision_secret_key_2026")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./crimevision.db")

settings = Settings()
