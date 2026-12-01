from fastapi import APIRouter

from ...ml.password_strength import PasswordStrengthService
from ...schemas.password import PasswordAnalysisRequest, PasswordAnalysisResponse

router = APIRouter(prefix="/api/ai", tags=["AI password analysis"])
password_service = PasswordStrengthService()


@router.post("/analyze-password", response_model=PasswordAnalysisResponse)
def analyze_password(request: PasswordAnalysisRequest):
    return password_service.evaluate(request.password)
