"""Train and save the password-strength classifier from the project CSV.

Run from the backend directory: python -m app.ml.train
"""
from pathlib import Path

import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.model_selection import train_test_split

from .password_strength import DEFAULT_MODEL_PATH, FEATURE_COLS, LABEL_MAP

PROJECT_ROOT = Path(__file__).resolve().parents[3]
DEFAULT_DATASET_PATH = PROJECT_ROOT / "passwords.csv"


def train_and_save_model(
    csv_path: Path | str = DEFAULT_DATASET_PATH,
    model_path: Path | str = DEFAULT_MODEL_PATH,
):
    data = pd.read_csv(csv_path)
    missing = [column for column in [*FEATURE_COLS, "strength"] if column not in data.columns]
    if missing:
        raise ValueError(f"Dataset is missing required columns: {', '.join(missing)}")
    X = data[FEATURE_COLS].copy()
    y = pd.to_numeric(data["strength"], errors="raise").astype(int)
    if not set(y.unique()).issubset({0, 1, 2}):
        raise ValueError("Dataset strength labels must be 0 (weak), 1 (moderate), or 2 (strong).")
    if y.value_counts().min() < 2:
        raise ValueError("At least two dataset rows per strength class are required for stratified splitting.")

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    model = RandomForestClassifier(
        n_estimators=200,
        max_depth=20,
        class_weight="balanced",
        n_jobs=-1,
        random_state=42,
    )
    model.fit(X_train, y_train)
    predictions = model.predict(X_test)
    print(classification_report(y_test, predictions, labels=[0, 1, 2], target_names=[LABEL_MAP[i] for i in range(3)], zero_division=0))
    print(confusion_matrix(y_test, predictions, labels=[0, 1, 2]))

    output = Path(model_path)
    output.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, output)
    print(f"Model saved to {output}")
    return model


if __name__ == "__main__":
    train_and_save_model()
