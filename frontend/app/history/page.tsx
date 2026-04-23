"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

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

export default function HistoryPage() {
  const [sessions, setSessions] = useState<InterviewSessionResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/interview-sessions");
        if (!response.ok) {
          throw new Error("Failed to fetch interview sessions");
        }

        const data: InterviewSessionResult[] = await response.json();
        setSessions(data.reverse());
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

    fetchSessions();
  }, []);

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-4xl rounded-2xl bg-white p-8 shadow">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Interview History</h1>
            <p className="text-gray-600">
              Review previously created interview sessions
            </p>
          </div>

          <Link
            href="/"
            className="rounded-lg bg-black px-4 py-2 text-white"
          >
            Back to Home
          </Link>
        </div>

        {loading && (
          <div className="rounded-lg bg-blue-50 p-4 text-blue-700">
            Loading sessions...
          </div>
        )}

        {error && (
          <div className="rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && sessions.length === 0 && (
          <div className="rounded-lg bg-yellow-100 p-4 text-yellow-800">
            No interview sessions found.
          </div>
        )}

        <div className="space-y-4">
          {sessions.map((session) => (
            <div
              key={session.id}
              className="rounded-xl border p-5 shadow-sm"
            >
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-xl font-semibold">
                    Session #{session.id}
                  </h2>
                  <p className="text-sm text-gray-600">
                    User ID: {session.user_id}
                  </p>
                </div>

                <span
                  className={`w-fit rounded-full px-3 py-1 text-sm ${
                    session.status === "completed"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-green-100 text-green-700"
                  }`}
                >
                  {session.status}
                </span>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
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
                  <p className="text-sm text-gray-500">Total Questions</p>
                  <p className="font-medium">{session.total_questions}</p>
                </div>
              </div>

              <div className="mt-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
                Started at: {session.started_at}
              </div>

              <div className="mt-4 flex gap-3">
                <Link
                  href={`/history/${session.id}`}
                  className="inline-block rounded-lg bg-blue-600 px-4 py-2 text-white"
                >
                  View Details
                </Link>

                {session.status === "in_progress" && (
                  <Link
                    href={`/?resume=${session.id}`}
                    className="inline-block rounded-lg bg-green-600 px-4 py-2 text-white"
                  >
                    Resume Session
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}