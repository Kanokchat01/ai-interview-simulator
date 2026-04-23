from sqlalchemy import Column, Integer, ForeignKey, Text, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db import Base


class AnswerEvaluation(Base):
    __tablename__ = "answer_evaluations"

    id = Column(Integer, primary_key=True, index=True)
    answer_id = Column(Integer, ForeignKey("interview_answers.id"), nullable=False)

    relevance_score = Column(Integer, nullable=False)
    clarity_score = Column(Integer, nullable=False)
    completeness_score = Column(Integer, nullable=False)

    strengths = Column(Text, nullable=False)
    weaknesses = Column(Text, nullable=False)
    improved_answer = Column(Text, nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    answer = relationship("InterviewAnswer", back_populates="evaluations")