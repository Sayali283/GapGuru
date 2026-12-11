from fastapi import APIRouter

from app.core.config import get_settings

router = APIRouter()


@router.get("/health", tags=["system"])
async def health_check() -> dict[str, str]:
    """Return service health status without exposing secrets."""
    settings = get_settings()
    return {
        "status": "ok",
        "service": "gapguru-api",
        "environment": settings.app_env,
    }
