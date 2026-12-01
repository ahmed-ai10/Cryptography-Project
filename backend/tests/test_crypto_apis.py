import base64

from fastapi.testclient import TestClient

from app.main import app
from app.services.hashing import generate_sha256, verify_sha256
from app.services.modern import aes_decrypt, aes_encrypt, generate_aes_key, generate_rsa_key_pair, rsa_decrypt, rsa_encrypt

client = TestClient(app)


def test_aes_gcm_round_trip_and_authentication():
    key = generate_aes_key(256)["key"]
    encrypted = aes_encrypt("secret message", key, "context")
    assert aes_decrypt(encrypted["ciphertext"], encrypted["nonce"], key, "context")["plaintext"] == "secret message"
    try:
        aes_decrypt(encrypted["ciphertext"], encrypted["nonce"], key, "wrong context")
    except Exception as exc:
        assert getattr(exc, "status_code", None) == 400
    else:
        raise AssertionError("AES-GCM should reject altered associated data")


def test_aes_endpoints_round_trip():
    key = client.post("/api/modern/aes/generate-key", json={"key_size": 128})
    assert key.status_code == 200
    encrypted = client.post("/api/modern/aes/encrypt", json={"plaintext": "hello", "key": key.json()["key"]})
    assert encrypted.status_code == 200
    response = client.post("/api/modern/aes/decrypt", json={
        "ciphertext": encrypted.json()["ciphertext"],
        "nonce": encrypted.json()["nonce"],
        "key": key.json()["key"],
    })
    assert response.status_code == 200
    assert response.json()["plaintext"] == "hello"


def test_aes_rejects_invalid_key():
    response = client.post("/api/modern/aes/encrypt", json={"plaintext": "hello", "key": "bad"})
    assert response.status_code == 422


def test_rsa_oaep_round_trip_and_endpoints():
    pair = generate_rsa_key_pair(2048)
    ciphertext = rsa_encrypt("short secret", pair["public_key"])["ciphertext"]
    assert rsa_decrypt(ciphertext, pair["private_key"])["plaintext"] == "short secret"

    encrypted_response = client.post("/api/modern/rsa/encrypt", json={
        "plaintext": "endpoint secret", "public_key": pair["public_key"]
    })
    assert encrypted_response.status_code == 200
    decrypted_response = client.post("/api/modern/rsa/decrypt", json={
        "ciphertext": encrypted_response.json()["ciphertext"], "private_key": pair["private_key"]
    })
    assert decrypted_response.status_code == 200
    assert decrypted_response.json()["plaintext"] == "endpoint secret"


def test_rsa_rejects_oversized_plaintext():
    pair = generate_rsa_key_pair(2048)
    response = client.post("/api/modern/rsa/encrypt", json={
        "plaintext": "x" * 191, "public_key": pair["public_key"]
    })
    assert response.status_code == 422


def test_hash_generation_and_verification():
    digest = generate_sha256("hello")["hash"]
    assert digest == "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824"
    assert verify_sha256("hello", digest)["match"] is True
    assert verify_sha256("hello!", digest)["match"] is False


def test_hash_endpoints():
    generated = client.post("/api/hash/generate", json={"text": "hello"})
    assert generated.status_code == 200
    verified = client.post("/api/hash/verify", json={"text": "hello", "hash": generated.json()["hash"]})
    assert verified.status_code == 200
    assert verified.json()["match"] is True
    invalid = client.post("/api/hash/verify", json={"text": "hello", "hash": "bad"})
    assert invalid.status_code == 422


def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
