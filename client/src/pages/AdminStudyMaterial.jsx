import { useEffect, useState } from "react";
import api from "../api/axios";
import DashboardShell from "../components/DashboardShell";
import { ADMIN_SIDEBAR_ITEMS } from "../constants/sidebar";

const EMPTY_FORM = { id: null, companyId: "", title: "", type: "ARTICLE", url: "", description: "" };

export default function AdminStudyMaterial() {
  const [materials, setMaterials] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const [materialsRes, companiesRes] = await Promise.all([api.get("/study-material"), api.get("/companies")]);
      setMaterials(materialsRes.data.materials);
      setCompanies(companiesRes.data.companies);
    } catch (err) {
      setError("Couldn't load study material.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function startEdit(m) {
    setForm({ id: m.id, companyId: m.companyId || "", title: m.title, type: m.type, url: m.url, description: m.description || "" });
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
    const payload = {
      companyId: form.companyId || null,
      title: form.title,
      type: form.type,
      url: form.url,
      description: form.description,
    };
    try {
      if (form.id) {
        await api.put(`/study-material/${form.id}`, payload);
      } else {
        await api.post("/study-material", payload);
      }
      setShowForm(false);
      setForm(EMPTY_FORM);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || "Couldn't save study material.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this study material entry?")) return;
    try {
      await api.delete(`/study-material/${id}`);
      await load();
    } catch (err) {
      setError("Couldn't delete study material.");
    }
  }

  return (
    <DashboardShell items={ADMIN_SIDEBAR_ITEMS}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <span className="eyebrow">Admin</span>
          <h2 style={{ marginTop: 10, fontSize: 26 }}>Manage Study Material</h2>
        </div>
        <button className="btn btn-primary" onClick={startNew}>+ New resource</button>
      </div>

      {error && <div className="error-text mt-24">{error}</div>}

      {showForm && (
        <form className="glass-card mt-24" onSubmit={handleSubmit}>
          <h3 style={{ fontSize: 16, marginBottom: 12 }}>{form.id ? "Edit resource" : "New resource"}</h3>
          <div className="row gap-16" style={{ flexWrap: "wrap" }}>
            <div className="field" style={{ flex: "1 1 200px" }}>
              <label>Company (optional — leave blank for general)</label>
              <select className="input" value={form.companyId} onChange={(e) => setForm((f) => ({ ...f, companyId: e.target.value }))}>
                <option value="">General (no company)</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>{c.logoEmoji} {c.name}</option>
                ))}
              </select>
            </div>
            <div className="field" style={{ flex: "0 0 160px" }}>
              <label>Type</label>
              <select className="input" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
                <option value="ARTICLE">Article</option>
                <option value="VIDEO">Video</option>
                <option value="PRACTICE">Practice</option>
                <option value="NOTES">Notes</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label>Title</label>
            <input className="input" value={form.title} required onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          </div>
          <div className="field">
            <label>URL</label>
            <input className="input" type="url" value={form.url} required onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))} placeholder="https://..." />
          </div>
          <div className="field">
            <label>Description</label>
            <textarea className="input" rows={2} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="row gap-8">
            <button className="btn btn-primary" disabled={saving}>{saving ? <span className="spinner" /> : "Save"}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="center-screen" style={{ minHeight: 200 }}><span className="spinner" /></div>
      ) : (
        <div className="feature-grid mt-24">
          {materials.map((m) => (
            <div className="glass-card" key={m.id}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span className="text-dim" style={{ fontSize: 13 }}>{m.company ? `${m.company.logoEmoji} ${m.company.name}` : "General"}</span>
                <span className="badge badge-live">{m.type}</span>
              </div>
              <h3 style={{ fontSize: 15.5, marginTop: 8 }}>{m.title}</h3>
              {m.description && <p style={{ marginTop: 6, fontSize: 13 }}>{m.description}</p>}
              <div className="row gap-8 mt-16">
                <button className="btn btn-ghost btn-sm" onClick={() => startEdit(m)}>Edit</button>
                <button className="btn btn-ghost btn-sm" style={{ color: "var(--accent-rose)" }} onClick={() => handleDelete(m.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
