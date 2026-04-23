"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

type Evaluation = {
  id: number;
  relevance_score: number;
  clarity_score: number;
  completeness_score: number;
  strengths: string;
  weaknesses: string;
  improved_answer: string;
  created_at: string;
};

type Answer = {
  id: number;
  answer_text: string;
  created_at: string;
  evaluations: Evaluation[];
};

type Question = {
  id: number;
  question_text: string;
  question_type: string;
  order_index: number;
  answers: Answer[];
};

type SessionDetail = {
  id: number;
  user_id: number;
  role: string;
  level: string;
  interview_type: string;
  total_questions: number;
  status: string;
  started_at: string;
  ended_at: string | null;
  questions: Question[];
};

export default function SessionDetailPage() {
  const params = useParams();
  const [session, setSession] = useState<SessionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSessionDetail = async () => {
      try {
        const response = await fetch(
          `http://127.0.0.1:8000/interview-sessions/${params.id}`
        );
        if (!response.ok) {
          throw new Error("Failed to fetch session details");
        }

        const data: SessionDetail = await response.json();
        setSession(data);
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

    if (params.id) {
      fetchSessionDetail();
    }
  }, [params.id]);

  const allEvaluations =
    session?.questions.flatMap((question) =>
      question.answers.flatMap((answer) => answer.evaluations)
    ) || [];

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

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-6xl rounded-2xl bg-white p-8 shadow">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Session Detail</h1>
            <p className="text-gray-600">
              Review questions, answers, and evaluations
            </p>
          </div>

          <div className="flex gap-3">
            <Link
              href="/history"
              className="rounded-lg bg-blue-600 px-4 py-2 text-white"
            >
              Back to History
            </Link>
            <Link
              href="/"
              className="rounded-lg bg-black px-4 py-2 text-white"
            >
              Home
            </Link>
          </div>
        </div>

        {loading && (
          <div className="rounded-lg bg-blue-50 p-4 text-blue-700">
            Loading session detail...
          </div>
        )}

        {error && (
          <div className="rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {session && (
          <>
            <div className="mb-6 rounded-xl border p-5">
              <h2 className="text-2xl font-semibold">Session #{session.id}</h2>

              <div className="mt-4 grid gap-3 md:grid-cols-3">
                <div className="rounded-lg bg-gray-50 p-3">
                  <p className="text-sm text-gray-500">Role</p>
                  <p className="font-medium">{session.role}</p>
                </div>

                <div className="rounded-lg bg-gray-50 p-3">
                  <p className="text-sm text-gray-500">Level</p>
                  <p className="font-medium">{session.level}</p>
                </div>

                <div className="rounded-lg bg-gray-50 p-3">
                  <p className="text-sm text-gray-500">Interview Type</p>
                  <p className="font-medium">{session.interview_type}</p>
                </div>

                <div className="rounded-lg bg-gray-50 p-3">
                  <p className="text-sm text-gray-500">Status</p>
                  <p className="font-medium">{session.status}</p>
                </div>

                <div className="rounded-lg bg-gray-50 p-3">
                  <p className="text-sm text-gray-500">Total Questions</p>
                  <p className="font-medium">{session.total_questions}</p>
                </div>

                <div className="rounded-lg bg-gray-50 p-3">
                  <p className="text-sm text-gray-500">Evaluations</p>
                  <p className="font-medium">{allEvaluations.length}</p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
                  Started at: {session.started_at}
                </div>
                <div className="rounded-lg bg-green-50 p-3 text-sm text-green-800">
                  Ended at: {session.ended_at ?? "Not finished yet"}
                </div>
              </div>
            </div>

            <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-xl bg-blue-50 p-4 shadow-sm">
                <p className="text-sm text-gray-500">Overall Average</p>
                <p className="text-3xl font-bold text-blue-700">
                  {overallAverage} / 10
                </p>
              </div>

              <div className="rounded-xl bg-green-50 p-4 shadow-sm">
                <p className="text-sm text-gray-500">Relevance</p>
                <p className="text-3xl font-bold text-green-700">
                  {averageScore("relevance_score")} / 10
                </p>
              </div>

              <div className="rounded-xl bg-yellow-50 p-4 shadow-sm">
                <p className="text-sm text-gray-500">Clarity</p>
                <p className="text-3xl font-bold text-yellow-700">
                  {averageScore("clarity_score")} / 10
                </p>
              </div>

              <div className="rounded-xl bg-purple-50 p-4 shadow-sm">
                <p className="text-sm text-gray-500">Completeness</p>
                <p className="text-3xl font-bold text-purple-700">
                  {averageScore("completeness_score")} / 10
                </p>
              </div>
            </div>

            <div className="space-y-6">
              {session.questions.map((question) => (
                <div key={question.id} className="rounded-xl border p-5">
                  <p className="text-sm text-gray-500">
                    Question {question.order_index} • {question.question_type}
                  </p>
                  <h3 className="mt-1 text-xl font-semibold">
                    {question.question_text}
                  </h3>

                  {question.answers.length === 0 ? (
                    <div className="mt-4 rounded-lg bg-yellow-100 p-3 text-yellow-800">
                      No answers yet.
                    </div>
                  ) : (
                    <div className="mt-4 space-y-4">
                      {question.answers.map((answer) => (
                        <div key={answer.id} className="rounded-lg bg-gray-50 p-4">
                          <p className="font-medium">Answer</p>
                          <p className="mt-2 whitespace-pre-wrap">
                            {answer.answer_text}
                          </p>

                          {answer.evaluations.length > 0 && (
                            <div className="mt-4 rounded-xl bg-purple-50 p-4">
                              <p className="font-semibold text-purple-900">
                                Latest Evaluation
                              </p>

                              {(() => {
                                const latest =
                                  answer.evaluations[
                                    answer.evaluations.length - 1
                                  ];

                                return (
                                  <>
                                    <div className="mt-3 grid gap-3 md:grid-cols-3">
                                      <div className="rounded-lg bg-white p-3">
                                        <p className="text-xs text-gray-500">
                                          Relevance
                                        </p>
                                        <p className="text-xl font-bold">
                                          {latest.relevance_score}
                                        </p>
                                      </div>

                                      <div className="rounded-lg bg-white p-3">
                                        <p className="text-xs text-gray-500">
                                          Clarity
                                        </p>
                                        <p className="text-xl font-bold">
                                          {latest.clarity_score}
                                        </p>
                                      </div>

                                      <div className="rounded-lg bg-white p-3">
                                        <p className="text-xs text-gray-500">
                                          Completeness
                                        </p>
                                        <p className="text-xl font-bold">
                                          {latest.completeness_score}
                                        </p>
                                      </div>
                                    </div>

                                    <div className="mt-3 space-y-2 text-sm">
                                      <p>
                                        <strong>Strengths:</strong>{" "}
                                        {latest.strengths}
                                      </p>
                                      <p>
                                        <strong>Weaknesses:</strong>{" "}
                                        {latest.weaknesses}
                                      </p>
                                      <p>
                                        <strong>Improved Answer:</strong>{" "}
                                        {latest.improved_answer}
                                      </p>
                                    </div>
                                  </>
                                );
                              })()}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}