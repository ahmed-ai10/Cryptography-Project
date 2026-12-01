from fastapi import APIRouter

from ...schemas.crypto import (
    AESDecryptRequest, AESDecryptResponse, AESEncryptRequest, AESEncryptResponse,
    AESKeyGenerationRequest, AESKeyResponse, RSADecryptRequest, RSADecryptResponse,
    RSAEncryptRequest, RSAEncryptResponse, RSAKeyGenerationRequest, RSAKeyPairResponse,
)
from ...services.modern import (
    aes_decrypt, aes_encrypt, generate_aes_key, generate_rsa_key_pair, rsa_decrypt, rsa_encrypt,
)

router = APIRouter(prefix="/api/modern", tags=["Modern cryptography"])


@router.post("/aes/generate-key", response_model=AESKeyResponse)
def create_aes_key(request: AESKeyGenerationRequest):
    return generate_aes_key(request.key_size)


@router.post("/aes/encrypt", response_model=AESEncryptResponse)
def encrypt_aes(request: AESEncryptRequest):
    return aes_encrypt(request.plaintext, request.key, request.associated_data)


@router.post("/aes/decrypt", response_model=AESDecryptResponse)
def decrypt_aes(request: AESDecryptRequest):
    return aes_decrypt(request.ciphertext, request.nonce, request.key, request.associated_data)


@router.post("/rsa/generate-keys", response_model=RSAKeyPairResponse)
def create_rsa_keys(request: RSAKeyGenerationRequest):
    return generate_rsa_key_pair(request.key_size)


@router.post("/rsa/encrypt", response_model=RSAEncryptResponse)
def encrypt_rsa(request: RSAEncryptRequest):
    return rsa_encrypt(request.plaintext, request.public_key)


@router.post("/rsa/decrypt", response_model=RSADecryptResponse)
def decrypt_rsa(request: RSADecryptRequest):
    return rsa_decrypt(request.ciphertext, request.private_key)
