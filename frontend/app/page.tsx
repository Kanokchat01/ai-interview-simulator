"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

type InterviewSessionResult = {
  id: number;
  user_id: number;
  role: string;
  level: string;
  interview_type: string;
  total_questions: number;
  status: string;
  started_at: string;
  ended_at: string | null;
};

type InterviewQuestion = {
  id: number;
  session_id: number;
  question_text: string;
  question_type: string;
  order_index: number;
  created_at: string;
};

type InterviewAnswer = {
  id: number;
  question_id: number;
  answer_text: string;
  created_at: string;
};

type AnswerEvaluation = {
  id: number;
  answer_id: number;
  relevance_score: number;
  clarity_score: number;
  completeness_score: number;
  strengths: string;
  weaknesses: string;
  improved_answer: string;
  created_at: string;
};

export default function Home() {
  const searchParams = useSearchParams();

  const [formData, setFormData] = useState({
    user_id: 1,
    role: "AI Engineer",
    level: "Junior",
    interview_type: "Technical",
    total_questions: 5,
  });

  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState<InterviewSessionResult | null>(null);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answerText, setAnswerText] = useState("");
  const [savedAnswer, setSavedAnswer] = useState<InterviewAnswer | null>(null);
  const [evaluation, setEvaluation] = useState<AnswerEvaluation | null>(null);
  const [allAnswers, setAllAnswers] = useState<InterviewAnswer[]>([]);
  const [allEvaluations, setAllEvaluations] = useState<AnswerEvaluation[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [sessionIdInput, setSessionIdInput] = useState("");
  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "user_id" || name === "total_questions"
          ? Number(value)
          : value,
    }));
  };

  const loadSessionById = async (sessionId: number) => {
  setError("");
  setQuestions([]);
  setSession(null);
  setCurrentIndex(0);
  setAnswerText("");
  setSavedAnswer(null);
  setEvaluation(null);
  setAllAnswers([]);
  setAllEvaluations([]);
  setIsCompleted(false);

  try {
    const sessionResponse = await fetch("http://127.0.0.1:8000/interview-sessions");

    if (!sessionResponse.ok) {
      throw new Error("Failed to load sessions");
    }

    const sessions: InterviewSessionResult[] = await sessionResponse.json();
    const matchedSession = sessions.find((item) => item.id === sessionId);

    if (!matchedSession) {
      throw new Error("Session not found");
    }

    const questionResponse = await fetch(
      `http://127.0.0.1:8000/interview-sessions/${sessionId}/questions`
    );

    if (!questionResponse.ok) {
      throw new Error("Failed to load questions for this session");
    }

    const questionData: InterviewQuestion[] = await questionResponse.json();

    if (questionData.length === 0) {
      throw new Error("No questions found in this session");
    }

    const loadedAnswers: InterviewAnswer[] = [];
    let answeredCount = 0;

    for (const question of questionData) {
      const answerResponse = await fetch(
        `http://127.0.0.1:8000/interview-questions/${question.id}/answers`
      );

      if (!answerResponse.ok) {
        throw new Error(`Failed to load answers for question ${question.id}`);
      }

      const answers: InterviewAnswer[] = await answerResponse.json();

      if (answers.length > 0) {
        const latestAnswer = answers[answers.length - 1];
        loadedAnswers.push(latestAnswer);
        answeredCount += 1;
      }
    }

    setSession(matchedSession);
    setQuestions(questionData);
    setAllAnswers(loadedAnswers);

    if (matchedSession.status === "completed") {
      setIsCompleted(true);
      setCurrentIndex(questionData.length - 1);
    } else {
      const nextIndex =
        answeredCount < questionData.length ? answeredCount : questionData.length - 1;
      setCurrentIndex(nextIndex);
    }
  } catch (err) {
    if (err instanceof Error) {
      setError(err.message);
    } else {
      setError("Error");
    }
  }
};

  const handleCreateSession = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSession(null);
    setQuestions([]);
    setCurrentIndex(0);
    setAnswerText("");
    setSavedAnswer(null);
    setEvaluation(null);
    setAllAnswers([]);
    setAllEvaluations([]);
    setIsCompleted(false);

    try {
      console.log("Sending formData:", formData);

      const response = await fetch("http://127.0.0.1:8000/interview-sessions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to create session");
      }

      const sessionData: InterviewSessionResult = await response.json();
      setSession(sessionData);

      const questionResponse = await fetch(
        `http://127.0.0.1:8000/interview-sessions/${sessionData.id}/questions`
      );

      if (!questionResponse.ok) {
        throw new Error("Failed to load questions for this session");
      }

      const questionData: InterviewQuestion[] = await questionResponse.json();
      setQuestions(questionData);

      if (questionData.length === 0) {
        setError(
          "Session created, but no questions were found. Please add questions for this session first in Swagger."
        );
      }
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unknown error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSession = async () => {
    const parsedSessionId = Number(sessionIdInput);

    if (!parsedSessionId) {
      setError("Please enter a valid session ID");
      return;
    }

    await loadSessionById(parsedSessionId);
  };

  useEffect(() => {
    const resumeId = searchParams.get("resume");

    if (resumeId) {
      const parsedId = Number(resumeId);
      if (parsedId) {
        loadSessionById(parsedId);
      }
    }
  }, [searchParams]);

  const handleSubmitAnswer = async () => {
    if (!questions[currentIndex]) return;

    setLoading(true);
    setError("");
    setSavedAnswer(null);
    setEvaluation(null);

    try {
      const answerResponse = await fetch("http://127.0.0.1:8000/interview-answers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question_id: questions[currentIndex].id,
          answer_text: answerText,
        }),
      });

      if (!answerResponse.ok) {
        const errorData = await answerResponse.json();
        throw new Error(errorData.detail || "Failed to save answer");
      }

      const answerData: InterviewAnswer = await answerResponse.json();
      setSavedAnswer(answerData);
      setAllAnswers((prev) => [...prev, answerData]);

      const evaluationResponse = await fetch(
        `http://127.0.0.1:8000/evaluate-answer/${answerData.id}`,
        {
          method: "POST",
        }
      );

      if (!evaluationResponse.ok) {
        const errorData = await evaluationResponse.json();
        throw new Error(errorData.detail || "Failed to evaluate answer");
      }

      const evaluationData: AnswerEvaluation = await evaluationResponse.json();
      setEvaluation(evaluationData);
      setAllEvaluations((prev) => [...prev, evaluationData]);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unknown error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleNextQuestion = async () => {
    setAnswerText("");
    setSavedAnswer(null);
    setEvaluation(null);
    setError("");

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      try {
        if (session) {
          const response = await fetch(
            `http://127.0.0.1:8000/interview-sessions/${session.id}/complete`,
            {
              method: "PUT",
            }
          );

          if (!response.ok) {
            throw new Error("Failed to complete session");
          }

          const updatedSession: InterviewSessionResult = await response.json();
          setSession(updatedSession);
        }

        setIsCompleted(true);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Failed to complete interview");
        }
      }
    }
  };

  const resetInterview = () => {
    setSession(null);
    setQuestions([]);
    setCurrentIndex(0);
    setAnswerText("");
    setSavedAnswer(null);
    setEvaluation(null);
    setAllAnswers([]);
    setAllEvaluations([]);
    setIsCompleted(false);
    setError("");
    setSessionIdInput("");
  };

  const averageScore = (
    key: "relevance_score" | "clarity_score" | "completeness_score"
  ) => {
    if (allEvaluations.length === 0) return "0.0";
    const total = allEvaluations.reduce((sum, item) => sum + item[key], 0);
    return (total / allEvaluations.length).toFixed(1);
  };

  const overallAverage =
    allEvaluations.length > 0
      ? (
          allEvaluations.reduce(
            (sum, item) =>
              sum +
              item.relevance_score +
              item.clarity_score +
              item.completeness_score,
            0
          ) /
          (allEvaluations.length * 3)
        ).toFixed(1)
      : "0.0";

  const currentQuestion = questions[currentIndex];
  const isInterviewMode = session !== null;

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-3xl rounded-2xl bg-white p-8 shadow">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="mb-2 text-3xl font-bold">AI Interview Simulator</h1>
            <p className="text-gray-600">
              Practice your mock interview with backend integration
            </p>
          </div>

          <a
            href="/history"
            className="rounded-lg bg-blue-600 px-4 py-2 text-white"
          >
            View History
          </a>
        </div>

        {!isInterviewMode && (
          <form onSubmit={handleCreateSession} className="space-y-4">
            <div>
              <label className="mb-1 block font-medium">User ID</label>
              <input
                type="number"
                name="user_id"
                value={formData.user_id}
                onChange={handleChange}
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium">Role</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full rounded-lg border p-3"
              >
                <option>AI Engineer</option>
                <option>Backend Developer</option>
                <option>Frontend Developer</option>
                <option>Full-Stack Developer</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-medium">Level</label>
              <select
                name="level"
                value={formData.level}
                onChange={handleChange}
                className="w-full rounded-lg border p-3"
              >
                <option>Junior</option>
                <option>Mid</option>
                <option>Senior</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-medium">Interview Type</label>
              <select
                name="interview_type"
                value={formData.interview_type}
                onChange={handleChange}
                className="w-full rounded-lg border p-3"
              >
                <option>Technical</option>
                <option>Behavioral</option>
                <option>Mixed</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-medium">Total Questions</label>
              <input
                type="number"
                name="total_questions"
                value={formData.total_questions}
                onChange={handleChange}
                className="w-full rounded-lg border p-3"
                min="1"
                max="20"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-black p-3 text-white"
            >
              {loading ? "Creating..." : "Create Interview Session"}
            </button>
          </form>
        )}

        {session && (
          <div className="mb-6 rounded-lg bg-green-100 p-4 text-green-800">
            <h2 className="mb-2 text-xl font-semibold">Session Created</h2>
            <pre className="overflow-x-auto text-sm">
              {JSON.stringify(session, null, 2)}
            </pre>
          </div>
        )}

        {isInterviewMode && currentQuestion && !isCompleted && (
          <div className="space-y-4">
            <div>
              <div className="mb-2 flex justify-between text-sm text-gray-600">
                <span>
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <span>
                  {Math.round(((currentIndex + 1) / questions.length) * 100)}%
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-gray-200">
                <div
                  className="h-3 rounded-full bg-blue-600 transition-all"
                  style={{
                    width: `${((currentIndex + 1) / questions.length) * 100}%`,
                  }}
                />
              </div>
            </div>

            <div className="flex justify-start">
              <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-blue-100 p-4 shadow-sm">
                <p className="text-xs text-blue-700">Interviewer</p>
                <h2 className="mt-1 text-xl font-semibold text-gray-900">
                  {currentQuestion.question_text}
                </h2>
                <p className="mt-2 text-sm text-gray-600">
                  Type: {currentQuestion.question_type}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border bg-white p-4 shadow-sm">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Your Answer
              </label>
              <textarea
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Type your answer here..."
                className="min-h-[160px] w-full rounded-xl border p-3 outline-none"
              />
            </div>

            <button
              onClick={handleSubmitAnswer}
              disabled={loading || !answerText.trim()}
              className="w-full rounded-lg bg-black p-3 text-white"
            >
              {loading ? "Submitting..." : "Submit Answer"}
            </button>
          </div>
        )}

        {savedAnswer && !isCompleted && (
          <div className="mt-6 flex justify-end">
            <div className="max-w-[85%] rounded-2xl rounded-br-md bg-gray-900 p-4 text-white shadow-sm">
              <p className="text-xs text-gray-300">You</p>
              <p className="mt-1 whitespace-pre-wrap">{savedAnswer.answer_text}</p>
            </div>
          </div>
        )}

        {evaluation && !isCompleted && (
          <div className="mt-6 rounded-2xl bg-purple-50 p-5 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-purple-900">
              Interview Feedback
            </h3>

            <div className="grid gap-3 md:grid-cols-3">
              <div className="rounded-xl bg-white p-3">
                <p className="text-sm text-gray-500">Relevance</p>
                <p className="text-2xl font-bold">{evaluation.relevance_score}</p>
              </div>
              <div className="rounded-xl bg-white p-3">
                <p className="text-sm text-gray-500">Clarity</p>
                <p className="text-2xl font-bold">{evaluation.clarity_score}</p>
              </div>
              <div className="rounded-xl bg-white p-3">
                <p className="text-sm text-gray-500">Completeness</p>
                <p className="text-2xl font-bold">{evaluation.completeness_score}</p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div className="rounded-xl bg-white p-4">
                <p className="font-semibold text-green-700">Strengths</p>
                <p className="mt-1 text-sm text-gray-700">{evaluation.strengths}</p>
              </div>

              <div className="rounded-xl bg-white p-4">
                <p className="font-semibold text-red-700">Weaknesses</p>
                <p className="mt-1 text-sm text-gray-700">{evaluation.weaknesses}</p>
              </div>

              <div className="rounded-xl bg-white p-4">
                <p className="font-semibold text-blue-700">Improved Answer</p>
                <p className="mt-1 text-sm text-gray-700">
                  {evaluation.improved_answer}
                </p>
              </div>
            </div>

            <button
              onClick={handleNextQuestion}
              className="mt-4 w-full rounded-xl bg-blue-600 p-3 text-white"
            >
              {currentIndex < questions.length - 1
                ? "Next Question"
                : "Finish Interview"}
            </button>
          </div>
        )}

        {isCompleted && (
          <div className="mt-6 rounded-lg border bg-white p-6 shadow">
            <h2 className="mb-4 text-2xl font-bold">Interview Summary</h2>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg bg-blue-50 p-4">
                <h3 className="font-semibold">Overall Average</h3>
                <p className="text-2xl font-bold">{overallAverage} / 10</p>
              </div>

              <div className="rounded-lg bg-green-50 p-4">
                <h3 className="font-semibold">Relevance Average</h3>
                <p className="text-2xl font-bold">
                  {averageScore("relevance_score")} / 10
                </p>
              </div>

              <div className="rounded-lg bg-yellow-50 p-4">
                <h3 className="font-semibold">Clarity Average</h3>
                <p className="text-2xl font-bold">
                  {averageScore("clarity_score")} / 10
                </p>
              </div>

              <div className="rounded-lg bg-purple-50 p-4">
                <h3 className="font-semibold">Completeness Average</h3>
                <p className="text-2xl font-bold">
                  {averageScore("completeness_score")} / 10
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="mb-3 text-xl font-semibold">
                Question-by-Question Review
              </h3>
              <div className="space-y-4">
                {questions.map((question, index) => {
                  const answer = allAnswers[index];
                  const evalItem = allEvaluations[index];

                  return (
                    <div key={question.id} className="rounded-lg border p-4">
                      <p className="font-semibold">
                        Q{index + 1}: {question.question_text}
                      </p>
                      <p className="mt-2 text-sm text-gray-700">
                        <strong>Your Answer:</strong> {answer?.answer_text || "-"}
                      </p>
                      <div className="mt-2 text-sm text-gray-700">
                        <p>
                          <strong>Relevance:</strong>{" "}
                          {evalItem?.relevance_score ?? "-"}
                        </p>
                        <p>
                          <strong>Clarity:</strong>{" "}
                          {evalItem?.clarity_score ?? "-"}
                        </p>
                        <p>
                          <strong>Completeness:</strong>{" "}
                          {evalItem?.completeness_score ?? "-"}
                        </p>
                        <p>
                          <strong>Strengths:</strong> {evalItem?.strengths ?? "-"}
                        </p>
                        <p>
                          <strong>Weaknesses:</strong>{" "}
                          {evalItem?.weaknesses ?? "-"}
                        </p>
                        <p>
                          <strong>Improved Answer:</strong>{" "}
                          {evalItem?.improved_answer ?? "-"}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              onClick={resetInterview}
              className="mt-6 w-full rounded-lg bg-black p-3 text-white"
            >
              Start New Interview
            </button>
          </div>
        )}

        {isInterviewMode && questions.length === 0 && !error && !isCompleted && (
          <div className="mt-6 rounded-lg bg-yellow-100 p-4 text-yellow-800">
            No questions found for this session yet.
          </div>
        )}

        {!isInterviewMode && (
          <div className="mt-6 border-t pt-6">
            <h2 className="mb-2 font-semibold">Load Existing Session</h2>

            <input
              type="number"
              placeholder="Enter session ID (e.g. 4)"
              value={sessionIdInput}
              onChange={(e) => setSessionIdInput(e.target.value)}
              className="w-full rounded-lg border p-3"
            />

            <button
              onClick={handleLoadSession}
              className="mt-2 w-full rounded-lg bg-blue-600 p-3 text-white"
            >
              Load Session
            </button>
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}
      </div>
    </main>
  );
}