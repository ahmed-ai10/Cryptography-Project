from fastapi import APIRouter

from ...schemas.crypto import HashGenerateRequest, HashGenerateResponse, HashVerifyRequest, HashVerifyResponse
from ...services.hashing import generate_sha256, verify_sha256

router = APIRouter(prefix="/api/hash", tags=["SHA-256 hashing"])


@router.post("/generate", response_model=HashGenerateResponse)
def generate(request: HashGenerateRequest):
    return generate_sha256(request.text)


@router.post("/verify", response_model=HashVerifyResponse)
def verify(request: HashVerifyRequest):
    return verify_sha256(request.text, request.hash)
