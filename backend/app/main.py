import asyncio
from contextlib import asynccontextmanager
import logging
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from app.config import settings
from app.database import SessionLocal
from app.routers import clientes, dashboard, events, webhooks
from app.seed import init_db_and_seed
from app.services.sse_manager import sse_broker

logger = logging.getLogger("kobra")
STATIC_DIR = (Path(__file__).resolve().parent.parent / "static").resolve()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    sse_broker.bind_loop(asyncio.get_running_loop())
    db = SessionLocal()
    try:
        result = init_db_and_seed(db)
        logger.info("Kobra DB initialized: %s", result)
    finally:
        db.close()
    yield


app = FastAPI(
    title="Kobra API",
    description="CRM ligero de cobranza automatizada y reactivación instantánea vía CoDi",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_origin_regex=r"https://.*\.(pages\.dev|workers\.dev|up\.railway\.app|ngrok-free\.(app|dev)|trycloudflare\.com)",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(dashboard.router)
app.include_router(clientes.router)
app.include_router(webhooks.router)
app.include_router(events.router)


@app.get("/api/health", tags=["Health"])
def healthcheck() -> dict[str, object]:
    return {
        "status": "ok",
        "service": "kobra-backend",
        "pey_configured": settings.is_pey_configured,
        "webhook_secret_configured": settings.is_webhook_secret_configured,
        "sse_connections": sse_broker.active_connections,
    }


@app.get("/{full_path:path}", include_in_schema=False)
def serve_frontend_spa(full_path: str) -> FileResponse:
    if full_path == "api" or full_path.startswith("api/"):
        raise HTTPException(status_code=404, detail="Endpoint no encontrado")

    index_file = STATIC_DIR / "index.html"
    if not index_file.is_file():
        raise HTTPException(status_code=404, detail="Frontend no compilado")

    if full_path:
        candidate = (STATIC_DIR / full_path).resolve()
        if candidate.is_relative_to(STATIC_DIR) and candidate.is_file():
            return FileResponse(candidate)

    return FileResponse(index_file)
