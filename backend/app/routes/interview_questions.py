from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db import get_db
from app.schemas.interview_question import InterviewQuestionCreate, InterviewQuestionResponse
from app.services.question_service import (
    create_interview_question_service,
    get_interview_questions_service,
    get_questions_by_session_service,
)

router = APIRouter(tags=["Interview Questions"])


@router.post("/interview-questions", response_model=InterviewQuestionResponse)
def create_interview_question(question: InterviewQuestionCreate, db: Session = Depends(get_db)):
    return create_interview_question_service(
        session_id=question.session_id,
        question_text=question.question_text,
        question_type=question.question_type,
        order_index=question.order_index,
        db=db,
    )


@router.get("/interview-questions", response_model=List[InterviewQuestionResponse])
def get_interview_questions(db: Session = Depends(get_db)):
    return get_interview_questions_service(db)

@router.get("/interview-sessions/{session_id}/questions", response_model=List[InterviewQuestionResponse])
def get_questions_by_session(session_id: int, db: Session = Depends(get_db)):
    return get_questions_by_session_service(session_id, db)