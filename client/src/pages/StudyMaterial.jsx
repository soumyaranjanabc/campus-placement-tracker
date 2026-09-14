import { useEffect, useState } from "react";
import api from "../api/axios";
import DashboardShell from "../components/DashboardShell";
import { STUDENT_SIDEBAR_ITEMS } from "../constants/sidebar";

const TYPE_LABELS = {
  ARTICLE: "Article",
  VIDEO: "Video",
  PRACTICE: "Practice",
  NOTES: "Notes",
};

export default function StudyMaterial() {
  const [companies, setCompanies] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [companyFilter, setCompanyFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/companies").then(({ data }) => setCompanies(data.companies)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError("");
    api
      .get("/study-material", { params: companyFilter ? { companyId: companyFilter } : {} })
      .then(({ data }) => setMaterials(data.materials))
      .catch(() => setError("Couldn't load study material."))
      .finally(() => setLoading(false));
  }, [companyFilter]);

  return (
    <DashboardShell items={STUDENT_SIDEBAR_ITEMS}>
      <span className="eyebrow">Study Material</span>
      <h2 style={{ marginTop: 10, fontSize: 26 }}>Prep resources by company</h2>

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

      {loading ? (
        <div className="center-screen" style={{ minHeight: 200 }}>
          <span className="spinner" />
        </div>
      ) : materials.length === 0 ? (
        <div className="glass-card mt-24 text-center">
          <p>No study material found for this filter yet.</p>
        </div>
      ) : (
        <div className="feature-grid mt-24">
          {materials.map((m) => (
            <a key={m.id} href={m.url} target="_blank" rel="noopener noreferrer" className="glass-card" style={{ display: "block" }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                {m.company ? (
                  <span className="row gap-8" style={{ fontSize: 13 }}>
                    <span>{m.company.logoEmoji}</span> {m.company.name}
                  </span>
                ) : (
                  <span className="text-dim" style={{ fontSize: 13 }}>General</span>
                )}
                <span className="badge badge-live">{TYPE_LABELS[m.type] || m.type}</span>
              </div>
              <h3 style={{ fontSize: 15.5, marginTop: 12 }}>{m.title}</h3>
              {m.description && <p style={{ marginTop: 8, fontSize: 13 }}>{m.description}</p>}
              <p className="mt-16" style={{ fontSize: 12.5, color: "var(--accent-indigo-soft)" }}>Open resource →</p>
            </a>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
