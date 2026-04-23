from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.db import engine, Base, test_connection
from app.routes import users
from app.routes import interview_sessions
from app.routes import interview_questions
from app.routes import interview_answers
from app.routes import evaluations

Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"message": "AI Interview Simulator Backend is running"}


@app.get("/test-db")
def test_db():
    result = test_connection()
    return {"database_connection": "success", "result": result}


app.include_router(users.router)
app.include_router(interview_sessions.router)
app.include_router(interview_questions.router)
app.include_router(interview_answers.router)
app.include_router(evaluations.router)