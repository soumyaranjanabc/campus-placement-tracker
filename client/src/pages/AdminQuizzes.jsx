import { useEffect, useState } from "react";
import api from "../api/axios";
import DashboardShell from "../components/DashboardShell";
import { ADMIN_SIDEBAR_ITEMS } from "../constants/sidebar";

function newQuestion() {
  return { prompt: "", options: ["", ""], correctOptionIndex: 0, explanation: "" };
}

const EMPTY_FORM = {
  id: null,
  companyId: "",
  title: "",
  description: "",
  difficulty: "MEDIUM",
  durationMinutes: "",
  questions: [newQuestion()],
};

export default function AdminQuizzes() {
  const [quizzes, setQuizzes] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const [quizzesRes, companiesRes] = await Promise.all([api.get("/quizzes"), api.get("/companies")]);
      setQuizzes(quizzesRes.data.quizzes);
      setCompanies(companiesRes.data.companies);
    } catch (err) {
      setError("Couldn't load quizzes.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function startEdit(q) {
    try {
      const { data } = await api.get(`/quizzes/${q.id}`);
      setForm({
        id: data.quiz.id,
        companyId: data.quiz.companyId || "",
        title: data.quiz.title,
        description: data.quiz.description || "",
        difficulty: data.quiz.difficulty,
        durationMinutes: data.quiz.durationMinutes ?? "",
        questions: data.quiz.questions.map((qq) => ({
          prompt: qq.prompt,
          options: qq.options,
          correctOptionIndex: qq.correctOptionIndex,
          explanation: qq.explanation || "",
        })),
      });
      setShowForm(true);
    } catch (err) {
      setError("Couldn't load quiz for editing.");
    }
  }

  function startNew() {
    setForm(EMPTY_FORM);
    setShowForm(true);
  }

  function updateQuestion(index, field, value) {
    setForm((f) => ({
      ...f,
      questions: f.questions.map((q, i) => (i === index ? { ...q, [field]: value } : q)),
    }));
  }

  function updateOption(qIndex, optIndex, value) {
    setForm((f) => ({
      ...f,
      questions: f.questions.map((q, i) =>
        i === qIndex ? { ...q, options: q.options.map((o, oi) => (oi === optIndex ? value : o)) } : q
      ),
    }));
  }

  function addOption(qIndex) {
    setForm((f) => ({
      ...f,
      questions: f.questions.map((q, i) => (i === qIndex ? { ...q, options: [...q.options, ""] } : q)),
    }));
  }

  function removeOption(qIndex, optIndex) {
    setForm((f) => ({
      ...f,
      questions: f.questions.map((q, i) => {
        if (i !== qIndex) return q;
        const options = q.options.filter((_, oi) => oi !== optIndex);
        const correctOptionIndex = q.correctOptionIndex >= options.length ? 0 : q.correctOptionIndex;
        return { ...q, options, correctOptionIndex };
      }),
    }));
  }

  function addQuestion() {
    setForm((f) => ({ ...f, questions: [...f.questions, newQuestion()] }));
  }

  function removeQuestion(index) {
    setForm((f) => ({ ...f, questions: f.questions.filter((_, i) => i !== index) }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");

    for (const q of form.questions) {
      if (!q.prompt.trim() || q.options.some((o) => !o.trim())) {
        setError("Every question needs a prompt and all options filled in.");
        setSaving(false);
        return;
      }
    }

    const payload = {
      companyId: form.companyId || null,
      title: form.title,
      description: form.description,
      difficulty: form.difficulty,
      durationMinutes: form.durationMinutes === "" ? null : Number(form.durationMinutes),
      questions: form.questions,
    };

    try {
      if (form.id) {
        await api.put(`/quizzes/${form.id}`, payload);
      } else {
        await api.post("/quizzes", payload);
      }
      setShowForm(false);
      setForm(EMPTY_FORM);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || "Couldn't save quiz.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this quiz? All student attempts for it will also be removed.")) return;
    try {
      await api.delete(`/quizzes/${id}`);
      await load();
    } catch (err) {
      setError("Couldn't delete quiz.");
    }
  }

  return (
    <DashboardShell items={ADMIN_SIDEBAR_ITEMS}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <span className="eyebrow">Admin</span>
          <h2 style={{ marginTop: 10, fontSize: 26 }}>Manage Quizzes</h2>
        </div>
        <button className="btn btn-primary" onClick={startNew}>+ New quiz</button>
      </div>

      {error && <div className="error-text mt-24">{error}</div>}

      {showForm && (
        <form className="glass-card mt-24" onSubmit={handleSubmit}>
          <h3 style={{ fontSize: 16, marginBottom: 12 }}>{form.id ? "Edit quiz" : "New quiz"}</h3>
          <div className="row gap-16" style={{ flexWrap: "wrap" }}>
            <div className="field" style={{ flex: "1 1 200px" }}>
              <label>Company (optional)</label>
              <select className="input" value={form.companyId} onChange={(e) => setForm((f) => ({ ...f, companyId: e.target.value }))}>
                <option value="">General (no company)</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>{c.logoEmoji} {c.name}</option>
                ))}
              </select>
            </div>
            <div className="field" style={{ flex: "0 0 140px" }}>
              <label>Difficulty</label>
              <select className="input" value={form.difficulty} onChange={(e) => setForm((f) => ({ ...f, difficulty: e.target.value }))}>
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </div>
            <div className="field" style={{ flex: "0 0 140px" }}>
              <label>Duration (min)</label>
              <input className="input" type="number" value={form.durationMinutes} onChange={(e) => setForm((f) => ({ ...f, durationMinutes: e.target.value }))} />
            </div>
          </div>
          <div className="field">
            <label>Title</label>
            <input className="input" value={form.title} required onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          </div>
          <div className="field">
            <label>Description</label>
            <textarea className="input" rows={2} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          </div>

          <h4 style={{ fontSize: 14, marginTop: 20, marginBottom: 8 }}>Questions</h4>
          {form.questions.map((q, qIndex) => (
            <div key={qIndex} className="mt-16" style={{ padding: 16, borderRadius: 12, background: "rgba(255,255,255,0.03)", border: "1px solid var(--glass-border)" }}>
              <div className="field">
                <label>Question {qIndex + 1}</label>
                <textarea className="input" rows={2} value={q.prompt} onChange={(e) => updateQuestion(qIndex, "prompt", e.target.value)} />
              </div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-dim)" }}>Options (select the correct one)</label>
              {q.options.map((opt, optIndex) => (
                <div key={optIndex} className="row gap-8 mt-8">
                  <input
                    type="radio"
                    name={`correct-${qIndex}`}
                    checked={q.correctOptionIndex === optIndex}
                    onChange={() => updateQuestion(qIndex, "correctOptionIndex", optIndex)}
                  />
                  <input className="input" style={{ flex: 1 }} value={opt} onChange={(e) => updateOption(qIndex, optIndex, e.target.value)} />
                  {q.options.length > 2 && (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeOption(qIndex, optIndex)}>✕</button>
                  )}
                </div>
              ))}
              <button type="button" className="btn btn-ghost btn-sm mt-8" onClick={() => addOption(qIndex)}>+ Add option</button>

              <div className="field mt-8">
                <label>Explanation (shown after answering)</label>
                <textarea className="input" rows={2} value={q.explanation} onChange={(e) => updateQuestion(qIndex, "explanation", e.target.value)} />
              </div>

              {form.questions.length > 1 && (
                <button type="button" className="btn btn-ghost btn-sm" style={{ color: "var(--accent-rose)" }} onClick={() => removeQuestion(qIndex)}>
                  Remove question
                </button>
              )}
            </div>
          ))}
          <button type="button" className="btn btn-ghost btn-sm mt-16" onClick={addQuestion}>+ Add question</button>

          <div className="row gap-8 mt-24">
            <button className="btn btn-primary" disabled={saving}>{saving ? <span className="spinner" /> : "Save quiz"}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="center-screen" style={{ minHeight: 200 }}><span className="spinner" /></div>
      ) : (
        <div className="feature-grid mt-24">
          {quizzes.map((q) => (
            <div className="glass-card" key={q.id}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span className="text-dim" style={{ fontSize: 13 }}>{q.company ? `${q.company.logoEmoji} ${q.company.name}` : "General"}</span>
                <span className="badge badge-live">{q.difficulty}</span>
              </div>
              <h3 style={{ fontSize: 15.5, marginTop: 8 }}>{q.title}</h3>
              <p style={{ marginTop: 6, fontSize: 13 }}>{q._count.questions} questions</p>
              <div className="row gap-8 mt-16">
                <button className="btn btn-ghost btn-sm" onClick={() => startEdit(q)}>Edit</button>
                <button className="btn btn-ghost btn-sm" style={{ color: "var(--accent-rose)" }} onClick={() => handleDelete(q.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
