from pydantic import Field

from .crypto import APIModel


class PasswordAnalysisRequest(APIModel):
    password: str = Field(min_length=1, max_length=1024)


class PasswordAnalysisResponse(APIModel):
    prediction: str
    strength: str
    score: int | None = None
    probabilities: dict[str, float] | None = None
    confidence: float | None = None
    features: dict[str, int | float]
