from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models import InterviewQuestion, InterviewAnswer


def create_interview_answer_service(
    question_id: int,
    answer_text: str,
    db: Session,
):
    question = db.query(InterviewQuestion).filter(InterviewQuestion.id == question_id).first()
    if not question:
        raise HTTPException(status_code=404, detail="Interview question not found")

    new_answer = InterviewAnswer(
        question_id=question_id,
        answer_text=answer_text,
    )

    db.add(new_answer)
    db.commit()
    db.refresh(new_answer)

    return new_answer


def get_interview_answers_service(db: Session):
    return db.query(InterviewAnswer).all()

def get_answers_by_question_service(question_id: int, db: Session):
    return (
        db.query(InterviewAnswer)
        .filter(InterviewAnswer.question_id == question_id)
        .all()
    )