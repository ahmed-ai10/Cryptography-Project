import base64
import binascii
import os

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding, rsa
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from fastapi import HTTPException


def _decode_base64(value: str, field_name: str) -> bytes:
    try:
        return base64.b64decode(value, validate=True)
    except (binascii.Error, ValueError) as exc:
        raise HTTPException(status_code=422, detail=f"{field_name} must be valid base64.") from exc


def generate_aes_key(key_size: int) -> dict:
    key = AESGCM.generate_key(bit_length=key_size)
    return {"key": base64.b64encode(key).decode("ascii"), "key_size": key_size}


def aes_encrypt(plaintext: str, encoded_key: str, associated_data: str | None = None) -> dict:
    key = _decode_base64(encoded_key, "key")
    if len(key) not in (16, 24, 32):
        raise HTTPException(status_code=422, detail="AES key must decode to 16, 24, or 32 bytes.")
    nonce = os.urandom(12)
    aad = associated_data.encode("utf-8") if associated_data is not None else None
    ciphertext = AESGCM(key).encrypt(nonce, plaintext.encode("utf-8"), aad)
    return {
        "ciphertext": base64.b64encode(ciphertext).decode("ascii"),
        "nonce": base64.b64encode(nonce).decode("ascii"),
    }


def aes_decrypt(ciphertext: str, nonce: str, encoded_key: str, associated_data: str | None = None) -> dict:
    key_bytes = _decode_base64(encoded_key, "key")
    if len(key_bytes) not in (16, 24, 32):
        raise HTTPException(status_code=422, detail="AES key must decode to 16, 24, or 32 bytes.")
    nonce_bytes = _decode_base64(nonce, "nonce")
    if len(nonce_bytes) != 12:
        raise HTTPException(status_code=422, detail="AES-GCM nonce must decode to exactly 12 bytes.")
    ciphertext_bytes = _decode_base64(ciphertext, "ciphertext")
    if len(ciphertext_bytes) < 16:
        raise HTTPException(status_code=422, detail="AES-GCM ciphertext is invalid or truncated.")
    aad = associated_data.encode("utf-8") if associated_data is not None else None
    try:
        plaintext = AESGCM(key_bytes).decrypt(nonce_bytes, ciphertext_bytes, aad)
    except InvalidTag as exc:
        raise HTTPException(status_code=400, detail="AES-GCM authentication failed; key, nonce, data, or associated data is incorrect.") from exc
    try:
        decoded = plaintext.decode("utf-8")
    except UnicodeDecodeError as exc:
        raise HTTPException(status_code=400, detail="Decrypted content is not valid UTF-8 text.") from exc
    return {"plaintext": decoded}


def generate_rsa_key_pair(key_size: int) -> dict:
    private_key = rsa.generate_private_key(public_exponent=65537, key_size=key_size)
    private_pem = private_key.private_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PrivateFormat.PKCS8,
        encryption_algorithm=serialization.NoEncryption(),
    )
    public_pem = private_key.public_key().public_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PublicFormat.SubjectPublicKeyInfo,
    )
    return {"public_key": public_pem.decode("ascii"), "private_key": private_pem.decode("ascii")}


def rsa_encrypt(plaintext: str, public_key_pem: str) -> dict:
    try:
        public_key = serialization.load_pem_public_key(public_key_pem.encode("utf-8"))
    except (ValueError, TypeError) as exc:
        raise HTTPException(status_code=422, detail="Invalid PEM public key.") from exc
    if not isinstance(public_key, rsa.RSAPublicKey):
        raise HTTPException(status_code=422, detail="Provided key is not an RSA public key.")
    max_bytes = (public_key.key_size + 7) // 8 - 2 * hashes.SHA256().digest_size - 2
    plaintext_bytes = plaintext.encode("utf-8")
    if len(plaintext_bytes) > max_bytes:
        raise HTTPException(status_code=422, detail=f"Plaintext exceeds RSA-OAEP limit of {max_bytes} bytes; use hybrid encryption for larger data.")
    ciphertext = public_key.encrypt(
        plaintext_bytes,
        padding.OAEP(mgf=padding.MGF1(algorithm=hashes.SHA256()), algorithm=hashes.SHA256(), label=None),
    )
    return {"ciphertext": base64.b64encode(ciphertext).decode("ascii")}


def rsa_decrypt(ciphertext: str, private_key_pem: str) -> dict:
    try:
        private_key = serialization.load_pem_private_key(private_key_pem.encode("utf-8"), password=None)
    except (ValueError, TypeError) as exc:
        raise HTTPException(status_code=422, detail="Invalid unencrypted PEM private key.") from exc
    if not isinstance(private_key, rsa.RSAPrivateKey):
        raise HTTPException(status_code=422, detail="Provided key is not an RSA private key.")
    ciphertext_bytes = _decode_base64(ciphertext, "ciphertext")
    if len(ciphertext_bytes) != (private_key.key_size + 7) // 8:
        raise HTTPException(status_code=400, detail="Ciphertext length does not match the RSA private key.")
    try:
        plaintext = private_key.decrypt(
            ciphertext_bytes,
            padding.OAEP(mgf=padding.MGF1(algorithm=hashes.SHA256()), algorithm=hashes.SHA256(), label=None),
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="RSA-OAEP decryption failed; ciphertext or key is incorrect.") from exc
    try:
        decoded = plaintext.decode("utf-8")
    except UnicodeDecodeError as exc:
        raise HTTPException(status_code=400, detail="Decrypted content is not valid UTF-8 text.") from exc
    return {"plaintext": decoded}
