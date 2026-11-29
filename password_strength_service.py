import math
import re
from collections import Counter
from pathlib import Path
import joblib
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix

MODEL_PATH = Path("password_strength_rf.joblib")
FEATURE_COLS = [
    'length', 'upper', 'lower', 'digits', 'special',
    'unique_ratio', 'max_repeat_run', 'has_sequence', 'has_keyboard',
    'ends_with_digits', 'has_year', 'only_digits', 'only_letters',
    'classes_used', 'shannon'
]
LABEL_MAP = {0: "weak", 1: "moderate", 2: "strong"}


def extract_password_features(password: str) -> dict:
    if not isinstance(password, str) or len(password) == 0:
        return {col: 0.0 if col in ('unique_ratio', 'shannon') else 0 for col in FEATURE_COLS}

    length = len(password)
    upper = sum(1 for c in password if c.isupper())
    lower = sum(1 for c in password if c.islower())
    digits = sum(1 for c in password if c.isdigit())
    special = length - (upper + lower + digits)

    unique_ratio = len(set(password)) / length

    max_repeat_run = 1
    current_run = 1
    for i in range(1, length):
        if password[i] == password[i - 1]:
            current_run += 1
            if current_run > max_repeat_run:
                max_repeat_run = current_run
        else:
            current_run = 1

    has_sequence = 0
    lower_pw = password.lower()
    for i in range(length - 2):
        c1, c2, c3 = ord(lower_pw[i]), ord(lower_pw[i + 1]), ord(lower_pw[i + 2])
        if lower_pw[i:i + 3].isalpha() or lower_pw[i:i + 3].isdigit():
            if (c2 - c1 == 1 and c3 - c2 == 1) or (c1 - c2 == 1 and c2 - c3 == 1):
                has_sequence = 1
                break

    keyboard_rows = [
        "qwertyuiop", "asdfghjkl", "zxcvbnm",
        "1234567890", "1qaz", "2wsx", "3edc", "4rfv", "qazwsx"
    ]
    has_keyboard = 0
    for row in keyboard_rows:
        rev_row = row[::-1]
        for i in range(len(row) - 2):
            if row[i:i + 3] in lower_pw or rev_row[i:i + 3] in lower_pw:
                has_keyboard = 1
                break
        if has_keyboard:
            break

    ends_with_digits = 1 if password[-1].isdigit() else 0
    has_year = 1 if re.search(r'(19\d{2}|20\d{2})', password) else 0
    only_digits = 1 if digits == length else 0
    only_letters = 1 if (upper + lower) == length else 0

    classes_used = sum([
        1 if upper > 0 else 0,
        1 if lower > 0 else 0,
        1 if digits > 0 else 0,
        1 if special > 0 else 0
    ])

    counts = Counter(password)
    shannon = -sum((count / length) * math.log2(count / length) for count in counts.values())

    return {
        'length': length,
        'upper': upper,
        'lower': lower,
        'digits': digits,
        'special': special,
        'unique_ratio': round(unique_ratio, 4),
        'max_repeat_run': max_repeat_run,
        'has_sequence': has_sequence,
        'has_keyboard': has_keyboard,
        'ends_with_digits': ends_with_digits,
        'has_year': has_year,
        'only_digits': only_digits,
        'only_letters': only_letters,
        'classes_used': classes_used,
        'shannon': round(shannon, 4)
    }


def train_and_save_model(csv_path: str = "passwords.csv", model_path: Path = MODEL_PATH) -> RandomForestClassifier:
    data = pd.read_csv(csv_path)
    X = data.drop(columns=['strength', 'Unnamed: 0'], errors='ignore')[FEATURE_COLS]
    y = data['strength']

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    rf = RandomForestClassifier(
        n_estimators=200,
        max_depth=20,
        class_weight='balanced',
        n_jobs=-1,
        random_state=42
    )
    rf.fit(X_train, y_train)
    y_pred = rf.predict(X_test)

    print(classification_report(y_test, y_pred, target_names=['weak', 'moderate', 'strong']))
    print(confusion_matrix(y_test, y_pred))

    joblib.dump(rf, model_path)
    print(f"Model saved to {model_path}")
    return rf


def load_model(model_path: Path = MODEL_PATH) -> RandomForestClassifier:
    if not Path(model_path).exists():
        raise FileNotFoundError(f"Model file not found at '{model_path}'. Run training first.")
    return joblib.load(model_path)


class PasswordStrengthService:
    """Service class جاهزة للاستخدام المباشر جوه FastAPI أو Flask."""

    def __init__(self, model_path: Path = MODEL_PATH):
        self.model = load_model(model_path)

    def evaluate(self, password: str) -> dict:
        if not isinstance(password, str) or not password:
            raise ValueError("Password must be a non-empty string.")

        features = extract_password_features(password)
        X_new = pd.DataFrame([features])[FEATURE_COLS]

        raw_pred = self.model.predict(X_new)[0]
        label = LABEL_MAP.get(raw_pred, str(raw_pred))

        result = {
            "strength": label,
            "score": int(raw_pred) if isinstance(raw_pred, (int, float)) or str(raw_pred).isdigit() else None,
            "features": features,
        }

        if hasattr(self.model, "predict_proba"):
            probs = self.model.predict_proba(X_new)[0]
            classes = [LABEL_MAP.get(c, str(c)) for c in self.model.classes_]
            result["probabilities"] = {cls: round(float(p), 4) for cls, p in zip(classes, probs)}
            result["confidence"] = round(float(max(probs)), 4)

        return result


if __name__ == "__main__":
    # 1. تدريب وحفظ الموديل مرة واحدة
    train_and_save_model("passwords.csv", MODEL_PATH)

    # 2. محاكاة استدعاء الـ Backend
    service = PasswordStrengthService(MODEL_PATH)
    print(service.evaluate("P@ssw0rd2026!"))
