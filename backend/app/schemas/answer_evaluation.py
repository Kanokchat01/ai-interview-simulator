from datetime import datetime
from pydantic import BaseModel


class AnswerEvaluationCreate(BaseModel):
    answer_id: int
    relevance_score: int
    clarity_score: int
    completeness_score: int
    strengths: str
    weaknesses: str
    improved_answer: str


class AnswerEvaluationResponse(BaseModel):
    id: int
    answer_id: int
    relevance_score: int
    clarity_score: int
    completeness_score: int
    strengths: str
    weaknesses: str
    improved_answer: str
    created_at: datetime

    class Config:
        from_attributes = True