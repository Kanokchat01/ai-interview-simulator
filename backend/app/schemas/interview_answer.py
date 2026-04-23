from datetime import datetime
from pydantic import BaseModel


class InterviewAnswerCreate(BaseModel):
    question_id: int
    answer_text: str


class InterviewAnswerResponse(BaseModel):
    id: int
    question_id: int
    answer_text: str
    created_at: datetime

    class Config:
        from_attributes = True