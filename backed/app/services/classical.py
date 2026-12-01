import string

from fastapi import HTTPException

ALPHABET = string.ascii_uppercase
PLAYFAIR_ALPHABET = "ABCDEFGHIKLMNOPQRSTUVWXYZ"


def _require_int_key(key: str, name: str, minimum: int, maximum: int) -> int:
    value = key.strip()
    if not value.isascii() or not value.isdecimal():
        raise ValueError(f"{name} key must be an integer from {minimum} to {maximum}.")
    number = int(value)
    if not minimum <= number <= maximum:
        raise ValueError(f"{name} key must be between {minimum} and {maximum}.")
    return number


def caesar(text: str, key: str, decrypt: bool = False) -> str:
    shift = _require_int_key(key, "Caesar", 0, 25)
    if decrypt:
        shift = -shift
    result = []
    for char in text:
        if "A" <= char <= "Z":
            result.append(chr((ord(char) - ord("A") + shift) % 26 + ord("A")))
        elif "a" <= char <= "z":
            result.append(chr((ord(char) - ord("a") + shift) % 26 + ord("a")))
        else:
            result.append(char)
    return "".join(result)


def vigenere(text: str, key: str, decrypt: bool = False) -> str:
    keyword = key.strip()
    if not keyword or not keyword.isascii() or not keyword.isalpha():
        raise ValueError("Vigenere key must contain only English letters A-Z.")
    shifts = [ord(char.upper()) - ord("A") for char in keyword]
    result = []
    key_index = 0
    direction = -1 if decrypt else 1
    for char in text:
        if "A" <= char <= "Z":
            base = ord("A")
        elif "a" <= char <= "z":
            base = ord("a")
        else:
            result.append(char)
            continue
        shift = shifts[key_index % len(shifts)] * direction
        result.append(chr((ord(char) - base + shift) % 26 + base))
        key_index += 1
    return "".join(result)


def rail_fence(text: str, key: str, decrypt: bool = False) -> str:
    rails = _require_int_key(key, "Rail Fence", 1, 100_000)
    if rails == 1 or rails >= len(text):
        return text
    cycle = 2 * rails - 2
    row_for_index = [min(index % cycle, cycle - index % cycle) for index in range(len(text))]
    if not decrypt:
        rows = [[] for _ in range(rails)]
        for char, row in zip(text, row_for_index):
            rows[row].append(char)
        return "".join("".join(row) for row in rows)

    row_counts = [row_for_index.count(row) for row in range(rails)]
    rows = []
    offset = 0
    for count in row_counts:
        rows.append(list(text[offset:offset + count]))
        offset += count
    cursors = [0] * rails
    result = []
    for row in row_for_index:
        result.append(rows[row][cursors[row]])
        cursors[row] += 1
    return "".join(result)


def _playfair_square(key: str) -> list[list[str]]:
    normalized = "".join(char for char in key.upper() if "A" <= char <= "Z").replace("J", "I")
    if not normalized:
        raise ValueError("Playfair key must contain at least one English letter.")
    ordered = []
    for char in normalized + PLAYFAIR_ALPHABET:
        if char in PLAYFAIR_ALPHABET and char not in ordered:
            ordered.append(char)
    return [ordered[index:index + 5] for index in range(0, 25, 5)]


def playfair(text: str, key: str, decrypt: bool = False) -> str:
    square = _playfair_square(key)
    positions = {char: (row, col) for row, line in enumerate(square) for col, char in enumerate(line)}
    clean_text = "".join(char for char in text.upper() if "A" <= char <= "Z").replace("J", "I")
    if decrypt and len(clean_text) % 2:
        raise ValueError("Playfair ciphertext must contain an even number of English letters.")

    pairs = []
    if decrypt:
        pairs = [clean_text[index:index + 2] for index in range(0, len(clean_text), 2)]
    else:
        index = 0
        while index < len(clean_text):
            first = clean_text[index]
            if index + 1 >= len(clean_text):
                pairs.append(first + ("Q" if first == "X" else "X"))
                index += 1
            elif first == clean_text[index + 1]:
                pairs.append(first + ("Q" if first == "X" else "X"))
                index += 1
            else:
                pairs.append(first + clean_text[index + 1])
                index += 2

    output = []
    direction = -1 if decrypt else 1
    for pair in pairs:
        first, second = pair
        row_a, col_a = positions[first]
        row_b, col_b = positions[second]
        if row_a == row_b:
            output.extend((square[row_a][(col_a + direction) % 5], square[row_b][(col_b + direction) % 5]))
        elif col_a == col_b:
            output.extend((square[(row_a + direction) % 5][col_a], square[(row_b + direction) % 5][col_b]))
        else:
            output.extend((square[row_a][col_b], square[row_b][col_a]))
    return "".join(output)


def monoalphabetic(text: str, key: str, decrypt: bool = False) -> str:
    substitution = key.strip()
    if len(substitution) != 26 or not substitution.isascii() or not substitution.isalpha():
        raise ValueError("Monoalphabetic key must be exactly 26 English letters.")
    substitution = substitution.upper()
    if set(substitution) != set(ALPHABET):
        raise ValueError("Monoalphabetic key must contain each English letter exactly once.")
    source = substitution if decrypt else ALPHABET
    target = ALPHABET if decrypt else substitution
    mapping = str.maketrans(source + source.lower(), target + target.lower())
    return text.translate(mapping)


ALGORITHMS = {
    "caesar": caesar,
    "vigenere": vigenere,
    "railfence": rail_fence,
    "playfair": playfair,
    "monoalphabetic": monoalphabetic,
}


def transform(algorithm: str, text: str, key: str, decrypt: bool = False) -> str:
    try:
        cipher = ALGORITHMS[algorithm]
    except KeyError as exc:
        raise HTTPException(status_code=422, detail="Unsupported classical cipher algorithm.") from exc
    try:
        return cipher(text, key, decrypt)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
