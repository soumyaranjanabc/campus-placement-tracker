import { useEffect, useState } from "react";
import api from "../api/axios";
import DashboardShell from "../components/DashboardShell";
import { ADMIN_SIDEBAR_ITEMS } from "../constants/sidebar";

const EMPTY_FORM = {
  id: null,
  companyId: "",
  role: "",
  ctcLpa: "",
  driveDate: "",
  applicationDeadline: "",
  minCgpa: "",
  eligibleBranches: "",
  status: "UPCOMING",
  description: "",
};

function toDateInput(d) {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 10);
}

export default function AdminDrives() {
  const [drives, setDrives] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const [drivesRes, companiesRes] = await Promise.all([api.get("/placement-drives"), api.get("/companies")]);
      setDrives(drivesRes.data.drives);
      setCompanies(companiesRes.data.companies);
    } catch (err) {
      setError("Couldn't load drives.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function startEdit(d) {
    setForm({
      id: d.id,
      companyId: d.companyId,
      role: d.role,
      ctcLpa: d.ctcLpa ?? "",
      driveDate: toDateInput(d.driveDate),
      applicationDeadline: toDateInput(d.applicationDeadline),
      minCgpa: d.minCgpa ?? "",
      eligibleBranches: (d.eligibleBranches || []).join(", "),
      status: d.status,
      description: d.description || "",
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
      companyId: form.companyId,
      role: form.role,
      ctcLpa: form.ctcLpa === "" ? null : Number(form.ctcLpa),
      driveDate: form.driveDate || null,
      applicationDeadline: form.applicationDeadline || null,
      minCgpa: form.minCgpa === "" ? null : Number(form.minCgpa),
      eligibleBranches: form.eligibleBranches.split(",").map((b) => b.trim()).filter(Boolean),
      status: form.status,
      description: form.description,
    };
    try {
      if (form.id) {
        await api.put(`/placement-drives/${form.id}`, payload);
      } else {
        if (!payload.companyId) throw { response: { data: { message: "Please select a company." } } };
        await api.post("/placement-drives", payload);
      }
      setShowForm(false);
      setForm(EMPTY_FORM);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || "Couldn't save drive.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this drive? Student tracking for it will also be removed.")) return;
    try {
      await api.delete(`/placement-drives/${id}`);
      await load();
    } catch (err) {
      setError("Couldn't delete drive.");
    }
  }

  return (
    <DashboardShell items={ADMIN_SIDEBAR_ITEMS}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <span className="eyebrow">Admin</span>
          <h2 style={{ marginTop: 10, fontSize: 26 }}>Manage Placement Drives</h2>
        </div>
        <button className="btn btn-primary" onClick={startNew}>+ New drive</button>
      </div>

      {error && <div className="error-text mt-24">{error}</div>}

      {showForm && (
        <form className="glass-card mt-24" onSubmit={handleSubmit}>
          <h3 style={{ fontSize: 16, marginBottom: 12 }}>{form.id ? "Edit drive" : "New drive"}</h3>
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
            <TextField label="Role" value={form.role} onChange={(v) => setForm((f) => ({ ...f, role: v }))} required />
            <TextField label="CTC (LPA)" value={form.ctcLpa} onChange={(v) => setForm((f) => ({ ...f, ctcLpa: v }))} type="number" width={120} />
            <TextField label="Min CGPA" value={form.minCgpa} onChange={(v) => setForm((f) => ({ ...f, minCgpa: v }))} type="number" width={120} />
          </div>
          <div className="row gap-16 mt-16" style={{ flexWrap: "wrap" }}>
            <TextField label="Drive date" value={form.driveDate} onChange={(v) => setForm((f) => ({ ...f, driveDate: v }))} type="date" width={180} />
            <TextField label="Application deadline" value={form.applicationDeadline} onChange={(v) => setForm((f) => ({ ...f, applicationDeadline: v }))} type="date" width={180} />
            <div className="field" style={{ flex: "0 0 160px" }}>
              <label>Status</label>
              <select className="input" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
                <option value="UPCOMING">Upcoming</option>
                <option value="ONGOING">Ongoing</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label>Eligible branches (comma separated)</label>
            <input className="input" value={form.eligibleBranches} onChange={(e) => setForm((f) => ({ ...f, eligibleBranches: e.target.value }))} placeholder="CSE, IT, ECE" />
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
        <div className="stack gap-16 mt-24">
          {drives.map((d) => (
            <div className="glass-card" key={d.id}>
              <div className="row" style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
                <div className="row gap-12">
                  <span style={{ fontSize: 22 }}>{d.company.logoEmoji}</span>
                  <div>
                    <strong>{d.company.name}</strong> — {d.role}
                    <p style={{ fontSize: 12.5, marginTop: 4 }}>
                      {d.ctcLpa ? `₹${d.ctcLpa} LPA · ` : ""}Min CGPA {d.minCgpa ?? "—"}
                    </p>
                  </div>
                </div>
                <span className="badge badge-live">{d.status}</span>
              </div>
              <div className="row gap-8 mt-16">
                <button className="btn btn-ghost btn-sm" onClick={() => startEdit(d)}>Edit</button>
                <button className="btn btn-ghost btn-sm" style={{ color: "var(--accent-rose)" }} onClick={() => handleDelete(d.id)}>Delete</button>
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
