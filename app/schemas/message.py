from datetime import datetime

from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str
    service: str
    timestamp: datetime


class MessageResponse(BaseModel):
    message: str


class EchoRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=200)


class EchoResponse(BaseModel):
    echoed: str
