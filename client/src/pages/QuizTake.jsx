import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import DashboardShell from "../components/DashboardShell";
import { STUDENT_SIDEBAR_ITEMS } from "../constants/sidebar";
import { useAuth } from "../context/AuthContext";

export default function QuizTake() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    api
      .get(`/quizzes/${id}`)
      .then(({ data }) => setQuiz(data.quiz))
      .catch(() => setError("Couldn't load this quiz."))
      .finally(() => setLoading(false));
  }, [id]);

  function selectAnswer(questionId, selectedIndex) {
    setAnswers((prev) => ({ ...prev, [questionId]: selectedIndex }));
  }

  async function handleSubmit() {
    setSubmitting(true);
    setError("");
    try {
      const payload = {
        answers: quiz.questions.map((q) => ({ questionId: q.id, selectedIndex: answers[q.id] ?? null })),
      };
      const { data } = await api.post(`/quizzes/${id}/attempt`, payload);
      setResult(data);
      refreshUser();
    } catch (err) {
      setError(err?.response?.data?.message || "Couldn't submit your answers.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <DashboardShell items={STUDENT_SIDEBAR_ITEMS}>
        <div className="center-screen" style={{ minHeight: 200 }}><span className="spinner" /></div>
      </DashboardShell>
    );
  }

  if (error && !quiz) {
    return (
      <DashboardShell items={STUDENT_SIDEBAR_ITEMS}>
        <div className="error-text">{error}</div>
      </DashboardShell>
    );
  }

  const allAnswered = quiz && quiz.questions.every((q) => answers[q.id] !== undefined);

  return (
    <DashboardShell items={STUDENT_SIDEBAR_ITEMS}>
      <button className="btn btn-ghost btn-sm" onClick={() => navigate("/quizzes")}>← Back to quizzes</button>

      <span className="eyebrow mt-16" style={{ display: "block" }}>
        {quiz.company ? `${quiz.company.logoEmoji} ${quiz.company.name}` : "General"}
      </span>
      <h2 style={{ marginTop: 10, fontSize: 26 }}>{quiz.title}</h2>
      {quiz.description && <p style={{ marginTop: 6, fontSize: 14 }}>{quiz.description}</p>}

      {error && <div className="error-text mt-24">{error}</div>}

      {!result ? (
        <>
          <div className="stack gap-16 mt-24">
            {quiz.questions.map((q, i) => (
              <div className="glass-card" key={q.id}>
                <p style={{ fontSize: 14.5, fontWeight: 600, marginBottom: 12 }}>
                  {i + 1}. {q.prompt}
                </p>
                <div className="stack gap-8">
                  {q.options.map((opt, idx) => (
                    <label
                      key={idx}
                      className="row gap-12"
                      style={{
                        padding: "10px 14px",
                        borderRadius: 10,
                        border: "1px solid var(--glass-border)",
                        background: answers[q.id] === idx ? "var(--glass-bg-strong)" : "transparent",
                        cursor: "pointer",
                        fontSize: 13.5,
                      }}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        checked={answers[q.id] === idx}
                        onChange={() => selectAnswer(q.id, idx)}
                      />
                      {opt}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button className="btn btn-primary mt-24" onClick={handleSubmit} disabled={!allAnswered || submitting}>
            {submitting ? <span className="spinner" /> : "Submit answers"}
          </button>
          {!allAnswered && <p className="mt-8" style={{ fontSize: 12.5 }}>Answer all questions to submit.</p>}
        </>
      ) : (
        <div className="mt-24">
          <div className="glass-card text-center">
            <h3 style={{ fontSize: 22 }}>You scored {result.score}/{result.totalQuestions}</h3>
            <p style={{ fontSize: 15, marginTop: 6, color: "var(--accent-mint)", fontWeight: 700 }}>{result.percentage}%</p>
          </div>

          <div className="stack gap-16 mt-24">
            {result.results.map((r, i) => (
              <div className="glass-card" key={r.questionId}>
                <p style={{ fontSize: 14.5, fontWeight: 600 }}>{i + 1}. {r.prompt}</p>
                <div className="stack gap-8 mt-12">
                  {r.options.map((opt, idx) => {
                    const isCorrect = idx === r.correctOptionIndex;
                    const isSelected = idx === r.selectedIndex;
                    let style = { padding: "8px 12px", borderRadius: 8, fontSize: 13.5, border: "1px solid var(--glass-border)" };
                    if (isCorrect) style = { ...style, borderColor: "var(--accent-mint)", background: "rgba(53,214,166,0.1)" };
                    else if (isSelected && !isCorrect) style = { ...style, borderColor: "var(--accent-rose)", background: "rgba(245,99,111,0.1)" };
                    return (
                      <div key={idx} style={style}>
                        {opt} {isCorrect ? "✓" : isSelected ? "✕" : ""}
                      </div>
                    );
                  })}
                </div>
                {r.explanation && <p className="mt-8" style={{ fontSize: 12.5 }}>{r.explanation}</p>}
              </div>
            ))}
          </div>

          <button className="btn btn-primary mt-24" onClick={() => navigate("/quizzes")}>Back to quizzes</button>
        </div>
      )}
    </DashboardShell>
  );
}
