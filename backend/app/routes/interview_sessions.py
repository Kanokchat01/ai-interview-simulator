from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db import get_db
from app.schemas.interview_session import InterviewSessionCreate, InterviewSessionResponse
from app.services.interview_session_service import (
    create_interview_session_service,
    get_interview_sessions_service,
    get_interview_session_detail_service,
    complete_interview_session_service,
)

router = APIRouter(tags=["Interview Sessions"])


@router.post("/interview-sessions", response_model=InterviewSessionResponse)
def create_interview_session(session: InterviewSessionCreate, db: Session = Depends(get_db)):
    return create_interview_session_service(
        user_id=session.user_id,
        role=session.role,
        level=session.level,
        interview_type=session.interview_type,
        total_questions=session.total_questions,
        db=db,
    )


@router.get("/interview-sessions", response_model=List[InterviewSessionResponse])
def get_interview_sessions(db: Session = Depends(get_db)):
    return get_interview_sessions_service(db)

@router.get("/interview-sessions/{session_id}")
def get_interview_session_detail(session_id: int, db: Session = Depends(get_db)):
    return get_interview_session_detail_service(session_id, db)

@router.put("/interview-sessions/{session_id}/complete")
def complete_interview_session(session_id: int, db: Session = Depends(get_db)):
    return complete_interview_session_service(session_id, db)