import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services.classical import caesar, monoalphabetic, playfair, rail_fence, vigenere

client = TestClient(app)


def test_caesar_encrypt_decrypt_preserves_case_and_punctuation():
    cipher = caesar("Hello, World!", "3")
    assert cipher == "Khoor, Zruog!"
    assert caesar(cipher, "3", decrypt=True) == "Hello, World!"


def test_vigenere_known_example():
    assert vigenere("ATTACKATDAWN", "LEMON") == "LXFOPVEFRNHR"
    encrypted = vigenere("Attack at dawn!", "LEMON")
    assert vigenere(encrypted, "LEMON", decrypt=True) == "Attack at dawn!"


def test_rail_fence_known_example():
    encrypted = rail_fence("WEAREDISCOVEREDFLEEATONCE", "3")
    assert encrypted == "WECRLTEERDSOEEFEAOCAIVDEN"
    assert rail_fence(encrypted, "3", decrypt=True) == "WEAREDISCOVEREDFLEEATONCE"


def test_playfair_known_example():
    encrypted = playfair("INSTRUMENTS", "MONARCHY")
    assert encrypted == "GATLMZCLRQXA"
    assert playfair(encrypted, "MONARCHY", decrypt=True) == "INSTRUMENTSX"


def test_monoalphabetic_round_trip():
    key = "QWERTYUIOPASDFGHJKLZXCVBNM"
    encrypted = monoalphabetic("Hello, World!", key)
    assert monoalphabetic(encrypted, key, decrypt=True) == "Hello, World!"


def test_invalid_monoalphabetic_key_fails():
    response = client.post("/api/classical/encrypt", json={
        "algorithm": "monoalphabetic", "text": "hello", "key": "not-a-valid-substitution"
    })
    assert response.status_code == 422
    assert "Monoalphabetic" in response.json()["detail"]


def test_classical_endpoint_response():
    response = client.post("/api/classical/encrypt", json={
        "algorithm": "caesar", "text": "Hello", "key": "3"
    })
    assert response.status_code == 200
    assert response.json() == {"result": "Khoor", "algorithm": "caesar", "mode": "encrypt"}


def test_unknown_algorithm_rejected_by_schema():
    response = client.post("/api/classical/encrypt", json={
        "algorithm": "rot13", "text": "hello", "key": "3"
    })
    assert response.status_code == 422
