import { useEffect, useState } from "react";
import api from "../api/axios";
import DashboardShell from "../components/DashboardShell";
import { ADMIN_SIDEBAR_ITEMS } from "../constants/sidebar";

const EMPTY_FORM = { id: null, name: "", logoEmoji: "🏢", sector: "", website: "", description: "", minCgpa: "", keywords: "" };

export default function AdminCompanies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/companies");
      setCompanies(data.companies);
    } catch (err) {
      setError("Couldn't load companies.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function startEdit(c) {
    setForm({
      id: c.id,
      name: c.name,
      logoEmoji: c.logoEmoji,
      sector: c.sector || "",
      website: c.website || "",
      description: c.description || "",
      minCgpa: c.minCgpa ?? "",
      keywords: (c.keywords || []).join(", "),
    });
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
      name: form.name,
      logoEmoji: form.logoEmoji,
      sector: form.sector,
      website: form.website,
      description: form.description,
      minCgpa: form.minCgpa === "" ? null : Number(form.minCgpa),
      keywords: form.keywords.split(",").map((k) => k.trim()).filter(Boolean),
    };
    try {
      if (form.id) {
        await api.put(`/companies/${form.id}`, payload);
      } else {
        await api.post("/companies", payload);
      }
      setShowForm(false);
      setForm(EMPTY_FORM);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || "Couldn't save company.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this company? Its drives and study material will also be removed.")) return;
    try {
      await api.delete(`/companies/${id}`);
      await load();
    } catch (err) {
      setError("Couldn't delete company.");
    }
  }

  return (
    <DashboardShell items={ADMIN_SIDEBAR_ITEMS}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <span className="eyebrow">Admin</span>
          <h2 style={{ marginTop: 10, fontSize: 26 }}>Manage Companies</h2>
        </div>
        <button className="btn btn-primary" onClick={startNew}>+ New company</button>
      </div>

      {error && <div className="error-text mt-24">{error}</div>}

      {showForm && (
        <form className="glass-card mt-24" onSubmit={handleSubmit}>
          <h3 style={{ fontSize: 16, marginBottom: 12 }}>{form.id ? "Edit company" : "New company"}</h3>
          <div className="row gap-16" style={{ flexWrap: "wrap" }}>
            <TextField label="Name" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} required />
            <TextField label="Logo emoji" value={form.logoEmoji} onChange={(v) => setForm((f) => ({ ...f, logoEmoji: v }))} width={100} />
            <TextField label="Sector" value={form.sector} onChange={(v) => setForm((f) => ({ ...f, sector: v }))} />
            <TextField label="Website" value={form.website} onChange={(v) => setForm((f) => ({ ...f, website: v }))} />
            <TextField label="Min CGPA" value={form.minCgpa} onChange={(v) => setForm((f) => ({ ...f, minCgpa: v }))} type="number" width={120} />
          </div>
          <div className="field">
            <label>Description</label>
            <textarea className="input" rows={2} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="field">
            <label>Resume checker keywords (comma separated)</label>
            <input className="input" value={form.keywords} onChange={(e) => setForm((f) => ({ ...f, keywords: e.target.value }))} placeholder="java, sql, data structures" />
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
          {companies.map((c) => (
            <div className="glass-card" key={c.id}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span style={{ fontSize: 24 }}>{c.logoEmoji}</span>
                <span className="text-dim" style={{ fontSize: 12 }}>{c._count.drives} drives · {c._count.studyMaterial} resources</span>
              </div>
              <h3 style={{ fontSize: 16, marginTop: 8 }}>{c.name}</h3>
              <p style={{ marginTop: 6, fontSize: 13 }}>{c.sector}{c.minCgpa ? ` · Min CGPA ${c.minCgpa}` : ""}</p>
              <div className="row gap-8 mt-16">
                <button className="btn btn-ghost btn-sm" onClick={() => startEdit(c)}>Edit</button>
                <button className="btn btn-ghost btn-sm" style={{ color: "var(--accent-rose)" }} onClick={() => handleDelete(c.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}

function TextField({ label, value, onChange, type = "text", width, required }) {
  return (
    <div className="field" style={{ flex: width ? `0 0 ${width}px` : "1 1 180px", marginBottom: 0 }}>
      <label>{label}</label>
      <input className="input" type={type} value={value} required={required} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
