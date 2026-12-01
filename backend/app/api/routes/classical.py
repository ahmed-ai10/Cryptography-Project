from fastapi import APIRouter

from ...schemas.crypto import ClassicalRequest, ClassicalResponse
from ...services.classical import transform

router = APIRouter(prefix="/api/classical", tags=["Classical cryptography"])


@router.post("/encrypt", response_model=ClassicalResponse)
def encrypt(request: ClassicalRequest):
    result = transform(request.algorithm, request.text, request.key)
    return ClassicalResponse(result=result, algorithm=request.algorithm, mode="encrypt")


@router.post("/decrypt", response_model=ClassicalResponse)
def decrypt(request: ClassicalRequest):
    result = transform(request.algorithm, request.text, request.key, decrypt=True)
    return ClassicalResponse(result=result, algorithm=request.algorithm, mode="decrypt")
