"""FastAPI Main Application Entrypoint for DefaultGuard Platform."""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.core.config import settings
from backend.app.core.logging import setup_logging, logger
from backend.app.database.connection import init_db
from backend.app.services.model_service import model_service
from backend.app.api.routes import prediction, dashboard, history

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    setup_logging()
    logger.info("Initializing DefaultGuard database tables...")
    init_db()
    
    logger.info("Warming up Machine Learning model...")
    try:
        model_service.load_model()
        logger.info("ML model is ready for inference.")
    except Exception as exc:
        logger.error(f"Failed to load ML model at startup: {exc}")
    
    yield
    # Shutdown
    logger.info("Shutting down DefaultGuard backend.")

app = FastAPI(
    title="DefaultGuard API",
    description="Production-Ready Bank Loan Default Risk Prediction and Analytics API",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS if settings.BACKEND_CORS_ORIGINS else ["*"],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Root endpoint
@app.get("/", tags=["Health"])
def root():
    return {
        "service": "DefaultGuard API",
        "status": "online",
        "documentation": "/docs",
        "version": "1.0.0"
    }

# Health Check
@app.get("/api/v1/health", tags=["Health"])
def health_check():
    m_info = model_service.get_model_info()
    return {
        "status": "healthy",
        "service": "DefaultGuard API",
        "version": "1.0.0",
        "model_loaded": m_info["status"] == "healthy",
        "model_type": m_info["model_type"]
    }

# Register API Routers
app.include_router(prediction.router, prefix=settings.API_V1_STR)
app.include_router(dashboard.router, prefix=settings.API_V1_STR)
app.include_router(history.router, prefix=settings.API_V1_STR)
