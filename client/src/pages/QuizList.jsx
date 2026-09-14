import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import DashboardShell from "../components/DashboardShell";
import { STUDENT_SIDEBAR_ITEMS } from "../constants/sidebar";

const DIFFICULTY_BADGE = { EASY: "badge-live", MEDIUM: "badge-soon", HARD: "badge-soon" };

export default function QuizList() {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [companyFilter, setCompanyFilter] = useState("");
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/companies").then(({ data }) => setCompanies(data.companies)).catch(() => {});
    api.get("/quizzes/attempts/mine").then(({ data }) => setAttempts(data.attempts)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError("");
    api
      .get("/quizzes", { params: companyFilter ? { companyId: companyFilter } : {} })
      .then(({ data }) => setQuizzes(data.quizzes))
      .catch(() => setError("Couldn't load quizzes."))
      .finally(() => setLoading(false));
  }, [companyFilter]);

  return (
    <DashboardShell items={STUDENT_SIDEBAR_ITEMS}>
      <span className="eyebrow">Quizzes</span>
      <h2 style={{ marginTop: 10, fontSize: 26 }}>Practice company-wise MCQs</h2>

      <div className="field mt-24" style={{ maxWidth: 300 }}>
        <label>Filter by company</label>
        <select className="input" value={companyFilter} onChange={(e) => setCompanyFilter(e.target.value)}>
          <option value="">All quizzes</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>{c.logoEmoji} {c.name}</option>
          ))}
        </select>
      </div>

      {error && <div className="error-text mt-24">{error}</div>}

      {loading ? (
        <div className="center-screen" style={{ minHeight: 200 }}><span className="spinner" /></div>
      ) : quizzes.length === 0 ? (
        <div className="glass-card mt-24 text-center"><p>No quizzes found for this filter yet.</p></div>
      ) : (
        <div className="feature-grid mt-24">
          {quizzes.map((q) => (
            <div className="glass-card" key={q.id}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span className="text-dim" style={{ fontSize: 13 }}>
                  {q.company ? `${q.company.logoEmoji} ${q.company.name}` : "General"}
                </span>
                <span className={`badge ${DIFFICULTY_BADGE[q.difficulty]}`}>{q.difficulty}</span>
              </div>
              <h3 style={{ fontSize: 16, marginTop: 8 }}>{q.title}</h3>
              {q.description && <p style={{ marginTop: 6, fontSize: 13 }}>{q.description}</p>}
              <p className="mt-8" style={{ fontSize: 12.5 }}>
                {q._count.questions} questions{q.durationMinutes ? ` · ~${q.durationMinutes} min` : ""}
              </p>
              <button className="btn btn-primary btn-sm mt-16" onClick={() => navigate(`/quizzes/${q.id}`)}>
                Start quiz
              </button>
            </div>
          ))}
        </div>
      )}

      {attempts.length > 0 && (
        <div className="glass-card mt-24">
          <h3 style={{ fontSize: 16, marginBottom: 12 }}>Your attempt history</h3>
          <div className="stack gap-8">
            {attempts.map((a) => (
              <div key={a.id} className="row" style={{ justifyContent: "space-between", fontSize: 13.5, padding: "8px 0", borderBottom: "1px solid var(--glass-border)" }}>
                <span>
                  {a.quiz.company ? `${a.quiz.company.logoEmoji} ` : ""}{a.quiz.title}
                </span>
                <span className="row gap-16">
                  <span className="text-dim">{new Date(a.createdAt).toLocaleDateString()}</span>
                  <span className="text-mono" style={{ fontWeight: 700 }}>{a.score}/{a.totalQuestions} ({a.percentage}%)</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
