from fastapi import APIRouter
from app.ai_insights import generate_ai_insights

router = APIRouter()

@router.get("/analytics/ai-insights")
def ai_insights():
    return generate_ai_insights()