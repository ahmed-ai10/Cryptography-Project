import logging
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .api.routes import classical, hashing, modern, password

# Avoid application-level logging of request payloads, which may contain secrets.
logging.getLogger("uvicorn.access").setLevel(logging.WARNING)


def _allowed_origins() -> list[str]:
    configured = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    return [origin.strip() for origin in configured.split(",") if origin.strip()]


@asynccontextmanager
async def lifespan(_: FastAPI):
    yield


app = FastAPI(
    title="CipherShield API",
    description="Classical and modern cryptography, SHA-256, and password-strength analysis.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins(),
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Accept"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_: Request, exc: RequestValidationError):
    # Pydantic error objects can carry the rejected input (including passwords).
    # Return only structural metadata so invalid secrets are never echoed back.
    safe_errors = [
        {"loc": error.get("loc", ()), "msg": error.get("msg", "Invalid input."), "type": error.get("type", "value_error")}
        for error in exc.errors()
    ]
    return JSONResponse(status_code=422, content={"detail": safe_errors})


@app.get("/api/health", tags=["Health"])
def health():
    return {"status": "ok"}


app.include_router(classical.router)
app.include_router(modern.router)
app.include_router(hashing.router)
app.include_router(password.router)
