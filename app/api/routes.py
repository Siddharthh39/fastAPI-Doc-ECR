from datetime import datetime, timezone

from fastapi import APIRouter, Depends

from app.core.config import Settings, get_settings
from app.schemas.message import EchoRequest, EchoResponse, HealthResponse, MessageResponse

router = APIRouter(tags=["api"])


@router.get("/health", response_model=HealthResponse)
async def health(settings: Settings = Depends(get_settings)) -> HealthResponse:
    return HealthResponse(
        status="ok",
        service=settings.app_name,
        timestamp=datetime.now(timezone.utc),
    )


@router.get("/message", response_model=MessageResponse)
async def message() -> MessageResponse:
    return MessageResponse(message="Hello from FastAPI backend!")


@router.post("/echo", response_model=EchoResponse)
async def echo(payload: EchoRequest) -> EchoResponse:
    return EchoResponse(echoed=payload.text)
