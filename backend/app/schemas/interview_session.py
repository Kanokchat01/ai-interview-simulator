from datetime import datetime
from pydantic import BaseModel


class InterviewSessionCreate(BaseModel):
    user_id: int
    role: str
    level: str
    interview_type: str
    total_questions: int = 5


class InterviewSessionResponse(BaseModel):
    id: int
    user_id: int
    role: str
    level: str
    interview_type: str
    total_questions: int
    status: str
    started_at: datetime
    ended_at: datetime | None = None

    class Config:
        from_attributes = True