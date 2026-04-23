from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models import User, InterviewSession, InterviewQuestion, InterviewAnswer, AnswerEvaluation
from app.services.question_service import generate_default_questions
from datetime import datetime


def create_interview_session_service(
    user_id: int,
    role: str,
    level: str,
    interview_type: str,
    total_questions: int,
    db: Session,
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    new_session = InterviewSession(
        user_id=user_id,
        role=role,
        level=level,
        interview_type=interview_type,
        total_questions=total_questions,
    )

    db.add(new_session)
    db.commit()
    db.refresh(new_session)

    default_questions = generate_default_questions(
        role=role,
        interview_type=interview_type,
        total_questions=total_questions,
    )

    for question in default_questions:
        new_question = InterviewQuestion(
            session_id=new_session.id,
            question_text=question["question_text"],
            question_type=question["question_type"],
            order_index=question["order_index"],
        )
        db.add(new_question)

    db.commit()

    return new_session


def get_interview_sessions_service(db: Session):
    return db.query(InterviewSession).all()

def get_interview_session_detail_service(session_id: int, db: Session):
    session = db.query(InterviewSession).filter(InterviewSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")

    questions = (
        db.query(InterviewQuestion)
        .filter(InterviewQuestion.session_id == session_id)
        .order_by(InterviewQuestion.order_index.asc())
        .all()
    )

    result_questions = []

    for question in questions:
        answers = (
            db.query(InterviewAnswer)
            .filter(InterviewAnswer.question_id == question.id)
            .order_by(InterviewAnswer.id.asc())
            .all()
        )

        answer_data = []
        for answer in answers:
            evaluations = (
                db.query(AnswerEvaluation)
                .filter(AnswerEvaluation.answer_id == answer.id)
                .order_by(AnswerEvaluation.id.asc())
                .all()
            )

            answer_data.append({
                "id": answer.id,
                "answer_text": answer.answer_text,
                "created_at": answer.created_at,
                "evaluations": [
                    {
                        "id": ev.id,
                        "relevance_score": ev.relevance_score,
                        "clarity_score": ev.clarity_score,
                        "completeness_score": ev.completeness_score,
                        "strengths": ev.strengths,
                        "weaknesses": ev.weaknesses,
                        "improved_answer": ev.improved_answer,
                        "created_at": ev.created_at,
                    }
                    for ev in evaluations
                ],
            })

        result_questions.append({
            "id": question.id,
            "question_text": question.question_text,
            "question_type": question.question_type,
            "order_index": question.order_index,
            "answers": answer_data,
        })

    return {
        "id": session.id,
        "user_id": session.user_id,
        "role": session.role,
        "level": session.level,
        "interview_type": session.interview_type,
        "total_questions": session.total_questions,
        "status": session.status,
        "started_at": session.started_at,
        "ended_at": session.ended_at,
        "questions": result_questions,
    }

def complete_interview_session_service(session_id: int, db: Session):
    session = db.query(InterviewSession).filter(InterviewSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")

    session.status = "completed"
    session.ended_at = datetime.now()

    db.commit()
    db.refresh(session)

    return session