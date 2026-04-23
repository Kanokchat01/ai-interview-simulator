from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db import get_db
from app.schemas.interview_answer import InterviewAnswerCreate, InterviewAnswerResponse
from app.services.answer_service import (
    create_interview_answer_service,
    get_interview_answers_service,
    get_answers_by_question_service,
)

router = APIRouter(tags=["Interview Answers"])


@router.post("/interview-answers", response_model=InterviewAnswerResponse)
def create_interview_answer(answer: InterviewAnswerCreate, db: Session = Depends(get_db)):
    return create_interview_answer_service(
        question_id=answer.question_id,
        answer_text=answer.answer_text,
        db=db,
    )


@router.get("/interview-answers", response_model=List[InterviewAnswerResponse])
def get_interview_answers(db: Session = Depends(get_db)):
    return get_interview_answers_service(db)

@router.get("/interview-questions/{question_id}/answers", response_model=List[InterviewAnswerResponse])
def get_answers_by_question(question_id: int, db: Session = Depends(get_db)):
    return get_answers_by_question_service(question_id, db)