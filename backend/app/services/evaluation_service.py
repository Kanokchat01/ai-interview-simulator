from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models import InterviewAnswer, AnswerEvaluation
from app.services.ai_service import evaluate_answer_with_ai


def mock_evaluate_answer(answer_text: str):
    text_length = len(answer_text.split())

    relevance_score = 8
    clarity_score = 7
    completeness_score = 7

    strengths = "The answer addresses the question and provides useful information."
    weaknesses = "The answer could be more detailed and specific."
    improved_answer = (
        answer_text
        + " Additionally, I would provide a more concrete example and clearer structure."
    )

    if text_length >= 20:
        clarity_score = 8
        completeness_score = 8
        strengths = "The answer is fairly detailed and shows a reasonable explanation."
        weaknesses = "It could still be improved with a more structured example."

    if text_length >= 35:
        relevance_score = 9
        clarity_score = 9
        completeness_score = 9
        strengths = "The answer is detailed, relevant, and demonstrates strong understanding."
        weaknesses = "Minor improvement could be made by making the answer even more concise."

    return {
        "relevance_score": relevance_score,
        "clarity_score": clarity_score,
        "completeness_score": completeness_score,
        "strengths": strengths,
        "weaknesses": weaknesses,
        "improved_answer": improved_answer,
    }


def evaluate_answer_by_id(answer_id: int, db: Session):
    answer = db.query(InterviewAnswer).filter(InterviewAnswer.id == answer_id).first()
    if not answer:
        raise HTTPException(status_code=404, detail="Interview answer not found")

    try:
        evaluation_data = evaluate_answer_with_ai(
            question=answer.question.question_text,
            answer=answer.answer_text,
        )
        print("Using AI evaluation")
    except Exception as e:
        print("AI failed, fallback to mock:", repr(e))
        evaluation_data = mock_evaluate_answer(answer.answer_text)

    new_evaluation = AnswerEvaluation(
        answer_id=answer.id,
        relevance_score=evaluation_data["relevance_score"],
        clarity_score=evaluation_data["clarity_score"],
        completeness_score=evaluation_data["completeness_score"],
        strengths=evaluation_data["strengths"],
        weaknesses=evaluation_data["weaknesses"],
        improved_answer=evaluation_data["improved_answer"],
    )

    db.add(new_evaluation)
    db.commit()
    db.refresh(new_evaluation)

    return new_evaluation


def create_answer_evaluation_service(
    answer_id: int,
    relevance_score: int,
    clarity_score: int,
    completeness_score: int,
    strengths: str,
    weaknesses: str,
    improved_answer: str,
    db: Session,
):
    answer = db.query(InterviewAnswer).filter(InterviewAnswer.id == answer_id).first()
    if not answer:
        raise HTTPException(status_code=404, detail="Interview answer not found")

    new_evaluation = AnswerEvaluation(
        answer_id=answer_id,
        relevance_score=relevance_score,
        clarity_score=clarity_score,
        completeness_score=completeness_score,
        strengths=strengths,
        weaknesses=weaknesses,
        improved_answer=improved_answer,
    )

    db.add(new_evaluation)
    db.commit()
    db.refresh(new_evaluation)

    return new_evaluation


def get_answer_evaluations_service(db: Session):
    return db.query(AnswerEvaluation).all()