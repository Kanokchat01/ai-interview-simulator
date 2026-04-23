# 🚀 AI Interview Simulator

A full-stack AI-powered web application for practicing mock interviews with automated answer evaluation and feedback.

---

## ✨ Features

* 🎯 Create interview sessions by role, level, and interview type
* 🤖 AI-powered answer evaluation (Relevance, Clarity, Completeness)
* 🧠 Intelligent feedback with strengths, weaknesses, and improved answers
* 💬 Chat-style interview interface
* 🔄 Resume unfinished interview sessions
* 📊 Detailed session summary with scoring analytics
* 🗂 Interview history tracking
* ⚡ Fallback to mock AI when API quota is unavailable

---

## 🖥 Demo

> (Add your demo video or GIF here later)

Example flow:

1. Create interview session
2. Answer questions
3. Receive AI feedback
4. View summary & history

---

## 🏗 Architecture

```
Frontend (Next.js)
   ↓
Backend API (FastAPI)
   ↓
PostgreSQL Database
   ↓
AI Evaluation Service (OpenAI / Mock fallback)
```

---

## 🛠 Tech Stack

### Frontend

* Next.js (App Router)
* TypeScript
* Tailwind CSS

### Backend

* FastAPI
* SQLAlchemy
* PostgreSQL
* Python

### AI

* OpenAI API (with fallback system)

---

## ⚙️ Installation & Setup

### 1. Clone Repository

```
git clone https://github.com/Kanokchat01/ai-interview-simulator.git
cd ai-interview-simulator
```

---

### 2. Backend Setup

```
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

Create `.env`:

```
DATABASE_URL=postgresql://postgres:password@localhost:5432/ai_interview_simulator
OPENAI_API_KEY=your_api_key_here
```

Run backend:

```
uvicorn app.main:app --reload
```

👉 API Docs: http://127.0.0.1:8000/docs

---

### 3. Frontend Setup

```
cd frontend
npm install
npm run dev
```

👉 Open: http://localhost:3000

---

## 🧪 Example Use Case

* Select role: Backend Developer
* Choose level: Junior / Mid / Senior
* Answer behavioral & technical questions
* Receive structured AI feedback instantly

---

## 📸 Screenshots

> (Add screenshots here)

---

## 📊 Evaluation Criteria

* **Relevance** → How well it answers the question
* **Clarity** → How clear and understandable it is
* **Completeness** → How detailed and thorough

---

## 🧠 AI Evaluation Logic

* Uses OpenAI API for intelligent evaluation
* Automatically falls back to mock evaluation if quota is exceeded
* Ensures uninterrupted user experience

---

## 🚀 Future Improvements

* 🎤 Voice-based interview
* 🧠 Real-time AI interviewer
* 📈 Analytics dashboard
* 🌐 Cloud deployment
* 🔐 Authentication system

---

## 👨‍💻 Author

**Kanokchat Samansuk**

* GitHub: https://github.com/Kanokchat01

---

## ⭐ If you like this project

Give it a star ⭐ on GitHub!
