# CipherShield Backend

A modular FastAPI backend for the CipherShield React application. Cryptographic tools perform real operations; passwords and request payloads are not persisted or application-logged.

> **Security note:** This is a local educational utility, not a hardened production service. Classical ciphers are not secure for protecting real information. RSA-OAEP is limited to short messages; use a reviewed hybrid-encryption design for larger payloads. Keep AES and RSA private keys secret. The RSA key endpoint returns an unencrypted private key for local demonstration—do not expose it over an untrusted network or store it in a client-side application.

## Requirements

- Python 3.10 or newer
- The repository's `passwords.csv` dataset (needed only to train the password model)

## Installation and run

From the repository root:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
python -m app.ml.train
uvicorn app.main:app --reload
```

The API listens at `http://127.0.0.1:8000`. Interactive Swagger documentation is at `http://127.0.0.1:8000/docs`; ReDoc is at `/redoc`. The model-training command reads `../passwords.csv` and writes `backend/models/password_strength_rf.joblib`. The model file is intentionally ignored by Git; retrain it locally after installing dependencies.

Set `CORS_ORIGINS` to a comma-separated list of trusted frontend origins. The default allows the Vite development origins `http://localhost:5173` and `http://127.0.0.1:5173`. Do not set wildcard origins for deployment.

## Endpoints

All endpoints accept and return JSON. Request bodies reject unknown fields. Validation failures return HTTP 422 without echoing rejected input. Invalid cryptographic input returns a clear JSON error. The API deliberately does not log request bodies or persist submitted text/passwords.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/classical/encrypt` | Classical encryption |
| POST | `/api/classical/decrypt` | Classical decryption |
| POST | `/api/modern/aes/generate-key` | Generate base64-encoded AES key |
| POST | `/api/modern/aes/encrypt` | AES-GCM encryption |
| POST | `/api/modern/aes/decrypt` | AES-GCM authenticated decryption |
| POST | `/api/modern/rsa/generate-keys` | Generate RSA PEM key pair |
| POST | `/api/modern/rsa/encrypt` | RSA-OAEP with SHA-256 |
| POST | `/api/modern/rsa/decrypt` | RSA-OAEP with SHA-256 decryption |
| POST | `/api/hash/generate` | SHA-256 digest |
| POST | `/api/hash/verify` | Constant-time digest verification |
| POST | `/api/ai/analyze-password` | ML password-strength prediction |

### Request examples

Classical cipher:

```json
{"algorithm":"caesar","text":"Hello, World!","key":"3"}
```

Supported algorithms: `caesar`, `vigenere`, `railfence`, `playfair`, `monoalphabetic`. Caesar accepts a shift from 0 to 25, Rail Fence accepts a positive rail count, Vigenère and Playfair require an English-letter keyword, and Monoalphabetic requires a permutation of all 26 English letters. Classical algorithms are educational only. Playfair outputs normalized uppercase letters and does not preserve spaces/punctuation.

AES-GCM key generation (`key_size` can be 128, 192, or 256):

```json
{"key_size":256}
```

Encryption:

```json
{"plaintext":"secret message","key":"<base64-key-from-generate-key>","associated_data":"optional context"}
```

AES encrypt returns base64 ciphertext and a randomly generated 12-byte nonce. Preserve both with the key; each encryption uses a fresh nonce. Decryption also requires the same associated data (or omit it on both requests).

RSA key generation (`key_size` can be 2048, 3072, or 4096):

```json
{"key_size":2048}
```

RSA encryption:

```json
{"plaintext":"short message","public_key":"-----BEGIN PUBLIC KEY-----\\n..."}
```

Use the returned private key with the `/rsa/decrypt` endpoint. With 2048-bit keys and SHA-256 OAEP, plaintext is limited to 190 bytes.

Hash generation:

```json
{"text":"content to hash"}
```

Verification:

```json
{"text":"content to hash","hash":"<64-character-hex-digest>"}
```

Password analysis:

```json
{"password":"example input"}
```

The password model must first be trained locally. The response includes `prediction` and `strength` (`weak`, `moderate`, or `strong`), a numeric class score when available, class probabilities when supported, and the engineered features. Do not submit real passwords to a public service.

## Frontend integration

The current frontend invokes mock functions. Configure its service calls to POST to the endpoints above at `http://localhost:8000`. API field names are explicit in the examples: classical uses `text` and `key`; AES uses `plaintext`/`ciphertext`, base64 `key`, and `nonce`; RSA uses PEM key fields; hash uses `text`. Password results expose model probabilities and engineered features. Do not treat the backend's RSA key-generation endpoint as a production key-management service.

## Tests

From `backend/` after installing requirements:

```powershell
pytest
```

The API also can be explored manually using Swagger UI (`/docs`) or imported into Postman from the OpenAPI JSON at `/openapi.json`.
