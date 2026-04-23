from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models import InterviewSession, InterviewQuestion


def create_interview_question_service(
    session_id: int,
    question_text: str,
    question_type: str,
    order_index: int,
    db: Session,
):
    session = db.query(InterviewSession).filter(InterviewSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")

    new_question = InterviewQuestion(
        session_id=session_id,
        question_text=question_text,
        question_type=question_type,
        order_index=order_index,
    )

    db.add(new_question)
    db.commit()
    db.refresh(new_question)

    return new_question


def get_interview_questions_service(db: Session):
    return db.query(InterviewQuestion).all()

def get_questions_by_session_service(session_id: int, db: Session):
    return (
        db.query(InterviewQuestion)
        .filter(InterviewQuestion.session_id == session_id)
        .order_by(InterviewQuestion.order_index.asc())
        .all()
    )

def generate_default_questions(role: str, interview_type: str, total_questions: int):
    technical_questions = [
        "What is the difference between REST and GraphQL?",
        "How would you design a scalable backend service?",
        "What is dependency injection in backend development?",
        "How do you optimize database queries?",
        "What is the difference between SQL and NoSQL?"
    ]

    behavioral_questions = [
        "Tell me about yourself.",
        "Describe a challenging project you worked on.",
        "How do you handle tight deadlines?",
        "Tell me about a time you solved a difficult problem.",
        "How do you work in a team?"
    ]

    mixed_questions = [
        "Tell me about yourself.",
        "What is the difference between REST and GraphQL?",
        "Describe a challenging project you worked on.",
        "How would you design a scalable backend service?",
        "How do you handle tight deadlines?"
    ]

    if interview_type.lower() == "technical":
        selected = technical_questions[:total_questions]
        q_type = "technical"
    elif interview_type.lower() == "behavioral":
        selected = behavioral_questions[:total_questions]
        q_type = "behavioral"
    else:
        selected = mixed_questions[:total_questions]

    result = []
    for i, question in enumerate(selected, start=1):
        if interview_type.lower() == "mixed":
            question_type = "behavioral" if i % 2 == 1 else "technical"
        else:
            question_type = q_type

        result.append({
            "question_text": question,
            "question_type": question_type,
            "order_index": i,
        })

    return result