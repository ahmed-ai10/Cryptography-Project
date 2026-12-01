from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class APIModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


ClassicalAlgorithm = Literal[
    "caesar", "vigenere", "railfence", "playfair", "monoalphabetic"
]


class ClassicalRequest(APIModel):
    algorithm: ClassicalAlgorithm
    text: str = Field(min_length=1, max_length=1_000_000)
    key: str = Field(min_length=1, max_length=4096)


class ClassicalResponse(APIModel):
    result: str
    algorithm: ClassicalAlgorithm
    mode: Literal["encrypt", "decrypt"]


class AESKeyGenerationRequest(APIModel):
    key_size: Literal[128, 192, 256] = 256


class AESKeyResponse(APIModel):
    key: str
    key_size: Literal[128, 192, 256]
    encoding: Literal["base64"] = "base64"


class AESEncryptRequest(APIModel):
    plaintext: str = Field(min_length=1, max_length=1_000_000)
    key: str = Field(min_length=1, description="Base64-encoded AES key (16, 24, or 32 bytes).")
    associated_data: str | None = Field(default=None, max_length=65_536)


class AESDecryptRequest(APIModel):
    ciphertext: str = Field(min_length=1, max_length=2_000_000)
    nonce: str = Field(min_length=1, description="Base64-encoded 12-byte GCM nonce.")
    key: str = Field(min_length=1, description="Base64-encoded AES key (16, 24, or 32 bytes).")
    associated_data: str | None = Field(default=None, max_length=65_536)


class AESEncryptResponse(APIModel):
    ciphertext: str
    nonce: str
    algorithm: Literal["AES-GCM"] = "AES-GCM"
    encoding: Literal["base64"] = "base64"


class AESDecryptResponse(APIModel):
    plaintext: str


class RSAKeyGenerationRequest(APIModel):
    key_size: Literal[2048, 3072, 4096] = 2048


class RSAKeyPairResponse(APIModel):
    public_key: str
    private_key: str
    encoding: Literal["PEM"] = "PEM"


class RSAEncryptRequest(APIModel):
    plaintext: str = Field(min_length=1, max_length=1_000_000)
    public_key: str = Field(min_length=1, max_length=32_768)


class RSAEncryptResponse(APIModel):
    ciphertext: str
    algorithm: Literal["RSA-OAEP-SHA256"] = "RSA-OAEP-SHA256"
    encoding: Literal["base64"] = "base64"


class RSADecryptRequest(APIModel):
    ciphertext: str = Field(min_length=1, max_length=32_768)
    private_key: str = Field(min_length=1, max_length=32_768)


class RSADecryptResponse(APIModel):
    plaintext: str


class HashGenerateRequest(APIModel):
    text: str = Field(min_length=1, max_length=1_000_000)


class HashGenerateResponse(APIModel):
    hash: str
    algorithm: Literal["SHA-256"] = "SHA-256"


class HashVerifyRequest(APIModel):
    text: str = Field(min_length=1, max_length=1_000_000)
    hash: str = Field(min_length=64, max_length=64, pattern=r"^[0-9a-fA-F]{64}$")


class HashVerifyResponse(APIModel):
    match: bool
    computed_hash: str
    algorithm: Literal["SHA-256"] = "SHA-256"
