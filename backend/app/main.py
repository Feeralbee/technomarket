"""Точка входа приложения ТехноМаркет (FastAPI)."""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .database import Base, engine, SessionLocal
from .routers import auth, catalog, orders, admin
from . import seed


@asynccontextmanager
async def lifespan(app: FastAPI):
    """При старте создаёт таблицы и наполняет БД демо-данными, если она пуста."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed.seed_if_empty(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="ТехноМаркет API",
    description="REST API информационной системы интернет-магазина бытовой техники.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(catalog.router)
app.include_router(orders.router)
app.include_router(admin.router)


@app.get("/api/health", tags=["Служебные"])
def health():
    """Проверка работоспособности сервиса."""
    return {"status": "ok", "service": "technomarket", "version": "1.0.0"}
