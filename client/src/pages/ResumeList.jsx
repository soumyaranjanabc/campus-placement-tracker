import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import DashboardShell from "../components/DashboardShell";
import { STUDENT_SIDEBAR_ITEMS } from "../constants/sidebar";

export default function ResumeList() {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  async function loadResumes() {
    setLoading(true);
    try {
      const { data } = await api.get("/resumes");
      setResumes(data.resumes);
    } catch (err) {
      setError("Couldn't load your resumes. Please refresh.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadResumes();
  }, []);

  async function handleCreate() {
    setCreating(true);
    try {
      const { data } = await api.post("/resumes", { title: "Untitled Resume" });
      navigate(`/resumes/${data.resume.id}`);
    } catch (err) {
      setError("Couldn't create a new resume. Please try again.");
      setCreating(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this resume? This can't be undone.")) return;
    setDeletingId(id);
    try {
      await api.delete(`/resumes/${id}`);
      setResumes((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setError("Couldn't delete that resume.");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleDownload(id, title) {
    try {
      const res = await api.get(`/resumes/${id}/pdf`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${title || "resume"}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError("Couldn't generate the PDF for that resume.");
    }
  }

  return (
    <DashboardShell items={STUDENT_SIDEBAR_ITEMS}>
      <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <span className="eyebrow">Resume Builder</span>
          <h2 style={{ marginTop: 10, fontSize: 26 }}>Your resumes</h2>
        </div>
        <button className="btn btn-primary" onClick={handleCreate} disabled={creating}>
          {creating ? <span className="spinner" /> : "+ New resume"}
        </button>
      </div>

      {error && <div className="error-text mt-24">{error}</div>}

      {loading ? (
        <div className="center-screen" style={{ minHeight: 200 }}>
          <span className="spinner" />
        </div>
      ) : resumes.length === 0 ? (
        <div className="glass-card mt-32 text-center">
          <p>You haven't built a resume yet.</p>
          <button className="btn btn-primary btn-sm mt-16" onClick={handleCreate} disabled={creating}>
            Build your first resume
          </button>
        </div>
      ) : (
        <div className="feature-grid mt-32">
          {resumes.map((r) => (
            <div className="glass-card" key={r.id}>
              <h3 style={{ fontSize: 16 }}>{r.title}</h3>
              <p style={{ marginTop: 6, fontSize: 12.5 }}>
                Updated {new Date(r.updatedAt).toLocaleDateString()}
              </p>
              <div className="row gap-8 mt-16" style={{ flexWrap: "wrap" }}>
                <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/resumes/${r.id}`)}>
                  Edit
                </button>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => navigate(`/resume-checker?resumeId=${r.id}`)}
                >
                  Run ATS check
                </button>
                <button className="btn btn-ghost btn-sm" onClick={() => handleDownload(r.id, r.title)}>
                  Download PDF
                </button>
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ color: "var(--accent-rose)" }}
                  onClick={() => handleDelete(r.id)}
                  disabled={deletingId === r.id}
                >
                  {deletingId === r.id ? <span className="spinner" /> : "Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
