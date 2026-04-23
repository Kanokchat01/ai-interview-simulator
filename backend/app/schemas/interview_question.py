from datetime import datetime
from pydantic import BaseModel


class InterviewQuestionCreate(BaseModel):
    session_id: int
    question_text: str
    question_type: str
    order_index: int


class InterviewQuestionResponse(BaseModel):
    id: int
    session_id: int
    question_text: str
    question_type: str
    order_index: int
    created_at: datetime

    class Config:
        from_attributes = True