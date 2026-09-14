import { useEffect, useState } from "react";
import api from "../api/axios";
import DashboardShell from "../components/DashboardShell";
import { STUDENT_SIDEBAR_ITEMS } from "../constants/sidebar";

const EMPTY_FORM = { id: null, companyId: "", title: "", content: "", rating: 5, difficulty: "MEDIUM", result: "WAITING", isAnonymous: false };

const RESULT_BADGE = { SELECTED: "badge-live", NOT_SELECTED: "badge-soon", WAITING: "badge-soon" };

export default function Feedback() {
  const [companies, setCompanies] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [companyFilter, setCompanyFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/companies").then(({ data }) => setCompanies(data.companies)).catch(() => {});
  }, []);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/feedback", { params: companyFilter ? { companyId: companyFilter } : {} });
      setFeedback(data.feedback);
    } catch (err) {
      setError("Couldn't load feedback.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyFilter]);

  function startEdit(f) {
    setForm({ id: f.id, companyId: f.companyId, title: f.title, content: f.content, rating: f.rating, difficulty: f.difficulty, result: f.result, isAnonymous: f.isAnonymous });
    setShowForm(true);
  }

  function startNew() {
    setForm(EMPTY_FORM);
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (form.id) {
        await api.put(`/feedback/${form.id}`, form);
      } else {
        if (!form.companyId) throw { response: { data: { message: "Please select a company." } } };
        await api.post("/feedback", form);
      }
      setShowForm(false);
      setForm(EMPTY_FORM);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || "Couldn't save feedback.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this feedback?")) return;
    try {
      await api.delete(`/feedback/${id}`);
      await load();
    } catch (err) {
      setError("Couldn't delete feedback.");
    }
  }

  return (
    <DashboardShell items={STUDENT_SIDEBAR_ITEMS}>
      <div className="row" style={{ justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div>
          <span className="eyebrow">Feedback</span>
          <h2 style={{ marginTop: 10, fontSize: 26 }}>Real interview experiences</h2>
        </div>
        <button className="btn btn-primary" onClick={startNew}>+ Share your experience</button>
      </div>

      <div className="field mt-24" style={{ maxWidth: 300 }}>
        <label>Filter by company</label>
        <select className="input" value={companyFilter} onChange={(e) => setCompanyFilter(e.target.value)}>
          <option value="">All companies</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>{c.logoEmoji} {c.name}</option>
          ))}
        </select>
      </div>

      {error && <div className="error-text mt-24">{error}</div>}

      {showForm && (
        <form className="glass-card mt-24" onSubmit={handleSubmit}>
          <h3 style={{ fontSize: 16, marginBottom: 12 }}>{form.id ? "Edit your feedback" : "Share your experience"}</h3>
          <div className="row gap-16" style={{ flexWrap: "wrap" }}>
            <div className="field" style={{ flex: "1 1 200px" }}>
              <label>Company</label>
              <select className="input" value={form.companyId} onChange={(e) => setForm((f) => ({ ...f, companyId: e.target.value }))} disabled={!!form.id}>
                <option value="">Select a company…</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>{c.logoEmoji} {c.name}</option>
                ))}
              </select>
            </div>
            <div className="field" style={{ flex: "0 0 140px" }}>
              <label>Rating (1-5)</label>
              <select className="input" value={form.rating} onChange={(e) => setForm((f) => ({ ...f, rating: Number(e.target.value) }))}>
                {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} ★</option>)}
              </select>
            </div>
          </div>
          <div className="row gap-16" style={{ flexWrap: "wrap" }}>
            <div className="field" style={{ flex: "0 0 160px" }}>
              <label>Difficulty</label>
              <select className="input" value={form.difficulty} onChange={(e) => setForm((f) => ({ ...f, difficulty: e.target.value }))}>
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </div>
            <div className="field" style={{ flex: "0 0 160px" }}>
              <label>Result</label>
              <select className="input" value={form.result} onChange={(e) => setForm((f) => ({ ...f, result: e.target.value }))}>
                <option value="SELECTED">Selected</option>
                <option value="NOT_SELECTED">Not selected</option>
                <option value="WAITING">Waiting</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label>Title</label>
            <input className="input" value={form.title} required onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g. 3 rounds — DSA heavy, smooth process" />
          </div>
          <div className="field">
            <label>Your experience</label>
            <textarea className="input" rows={5} value={form.content} required onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))} placeholder="Describe the rounds, question types, and any tips for others." />
          </div>
          <label className="row gap-8" style={{ fontSize: 13.5, marginBottom: 16 }}>
            <input type="checkbox" checked={form.isAnonymous} onChange={(e) => setForm((f) => ({ ...f, isAnonymous: e.target.checked }))} />
            Post anonymously
          </label>
          <div className="row gap-8">
            <button className="btn btn-primary" disabled={saving}>{saving ? <span className="spinner" /> : "Post feedback"}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="center-screen" style={{ minHeight: 200 }}><span className="spinner" /></div>
      ) : feedback.length === 0 ? (
        <div className="glass-card mt-24 text-center"><p>No feedback yet for this filter — be the first to share!</p></div>
      ) : (
        <div className="stack gap-16 mt-24">
          {feedback.map((f) => (
            <div className="glass-card" key={f.id}>
              <div className="row" style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
                <div className="row gap-12">
                  <span style={{ fontSize: 22 }}>{f.company.logoEmoji}</span>
                  <div>
                    <h3 style={{ fontSize: 15.5 }}>{f.title}</h3>
                    <p style={{ fontSize: 12.5, marginTop: 4 }}>
                      {f.company.name} · {f.authorName} · {"★".repeat(f.rating)}{"☆".repeat(5 - f.rating)}
                    </p>
                  </div>
                </div>
                <div className="row gap-8">
                  <span className="badge badge-soon">{f.difficulty}</span>
                  <span className={`badge ${RESULT_BADGE[f.result]}`}>{f.result.replace("_", " ")}</span>
                </div>
              </div>
              <p className="mt-12" style={{ fontSize: 13.5 }}>{f.content}</p>
              <div className="row" style={{ justifyContent: "space-between", marginTop: 12 }}>
                <span className="text-dim" style={{ fontSize: 12 }}>{new Date(f.createdAt).toLocaleDateString()}</span>
                {f.isMine && (
                  <div className="row gap-8">
                    <button className="btn btn-ghost btn-sm" onClick={() => startEdit(f)}>Edit</button>
                    <button className="btn btn-ghost btn-sm" style={{ color: "var(--accent-rose)" }} onClick={() => handleDelete(f.id)}>Delete</button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
