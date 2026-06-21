"""Настройки приложения. Значения берутся из переменных окружения,
при их отсутствии используются значения по умолчанию (режим разработки)."""
import os


class Settings:
    # Секретный ключ для подписи JWT-токенов. В продакшене задаётся через окружение.
    SECRET_KEY: str = os.getenv("SECRET_KEY", "dev-secret-change-me-please-0xC0FFEE")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 60 * 24))

    # Строка подключения к БД. По умолчанию — локальный файл SQLite.
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./technomarket.db")

    # Разрешённые источники для CORS (адреса фронтенда).
    CORS_ORIGINS: list[str] = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")


settings = Settings()
