from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db import get_db
from app.schemas.answer_evaluation import AnswerEvaluationCreate, AnswerEvaluationResponse
from app.services.evaluation_service import (
    create_answer_evaluation_service,
    get_answer_evaluations_service,
    evaluate_answer_by_id,
)

router = APIRouter(tags=["Evaluations"])


@router.post("/answer-evaluations", response_model=AnswerEvaluationResponse)
def create_answer_evaluation(evaluation: AnswerEvaluationCreate, db: Session = Depends(get_db)):
    return create_answer_evaluation_service(
        answer_id=evaluation.answer_id,
        relevance_score=evaluation.relevance_score,
        clarity_score=evaluation.clarity_score,
        completeness_score=evaluation.completeness_score,
        strengths=evaluation.strengths,
        weaknesses=evaluation.weaknesses,
        improved_answer=evaluation.improved_answer,
        db=db,
    )


@router.get("/answer-evaluations", response_model=List[AnswerEvaluationResponse])
def get_answer_evaluations(db: Session = Depends(get_db)):
    return get_answer_evaluations_service(db)


@router.post("/evaluate-answer/{answer_id}", response_model=AnswerEvaluationResponse)
def evaluate_answer(answer_id: int, db: Session = Depends(get_db)):
    return evaluate_answer_by_id(answer_id, db)