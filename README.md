# AI Interview Simulator

AI Interview Simulator is a full-stack web application for practicing mock interviews with automated answer evaluation.

## Features

- Create interview sessions by role, level, and interview type
- Automatically generate default interview questions
- Answer questions in a chat-style interview UI
- Automatically evaluate answers with AI-ready evaluation flow
- Fallback to mock evaluation when AI quota is unavailable
- Resume unfinished interview sessions
- View interview history
- View detailed session results with question-by-question review
- Track interview completion status

## Tech Stack

### Frontend
- Next.js
- TypeScript
- Tailwind CSS

### Backend
- FastAPI
- SQLAlchemy
- PostgreSQL

### Other
- OpenAI API integration with fallback mock evaluation

## Project Structure

```bash
ai-interview-simulator/
│
├── backend/
│   ├── app/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── db.py
│   │   └── main.py
│   └── .env
│
├── frontend/
│   ├── app/
│   │   ├── history/
│   │   └── page.tsx
│   └── ...
│
└── README.md


How to Run


Backend
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload


Frontend
cd frontend
npm install
npm run dev


Environment Variables

Backend .env

DATABASE_URL=your_postgresql_connection_string
OPENAI_API_KEY=your_openai_api_key