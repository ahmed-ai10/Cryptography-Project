import hashlib
import hmac


def generate_sha256(text: str) -> dict:
    digest = hashlib.sha256(text.encode("utf-8")).hexdigest()
    return {"hash": digest}


def verify_sha256(text: str, expected_hash: str) -> dict:
    computed = hashlib.sha256(text.encode("utf-8")).hexdigest()
    return {"match": hmac.compare_digest(computed.lower(), expected_hash.lower()), "computed_hash": computed}
