import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api/axios";
import DashboardShell from "../components/DashboardShell";
import ReadinessRing from "../components/ReadinessRing";
import { STUDENT_SIDEBAR_ITEMS } from "../constants/sidebar";
import { useAuth } from "../context/AuthContext";

const CATEGORY_LABELS = {
  contactInfo: "Contact Info",
  sections: "Standard Sections",
  quantifiableImpact: "Quantifiable Impact",
  actionVerbs: "Action Verbs",
  keywordMatch: "Keyword Match",
  length: "Length",
  professionalTone: "Professional Tone",
};

export default function ResumeChecker() {
  const { refreshUser } = useAuth();
  const [searchParams] = useSearchParams();
  const preselectedResumeId = searchParams.get("resumeId");

  const [tab, setTab] = useState(preselectedResumeId ? "saved" : "paste");
  const [companies, setCompanies] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [targetCompanyId, setTargetCompanyId] = useState("");
  const [selectedResumeId, setSelectedResumeId] = useState(preselectedResumeId || "");
  const [pasteText, setPasteText] = useState("");
  const [file, setFile] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    async function loadInitial() {
      try {
        const [companiesRes, resumesRes, historyRes] = await Promise.all([
          api.get("/resume-check/companies"),
          api.get("/resumes"),
          api.get("/resume-check/history"),
        ]);
        setCompanies(companiesRes.data.companies);
        setResumes(resumesRes.data.resumes);
        setHistory(historyRes.data.checks);
      } catch (err) {
        // non-fatal — page still works without history/companies preloaded
      }
    }
    loadInitial();
  }, []);

  async function handleAnalyze() {
    setError("");
    setResult(null);
    setAnalyzing(true);
    try {
      let data;
      if (tab === "saved") {
        if (!selectedResumeId) throw { response: { data: { message: "Please select a resume first." } } };
        const res = await api.post(`/resume-check/resume/${selectedResumeId}`, { targetCompanyId: targetCompanyId || undefined });
        data = res.data;
      } else if (tab === "upload") {
        if (!file) throw { response: { data: { message: "Please attach a PDF file first." } } };
        const form = new FormData();
        form.append("file", file);
        if (targetCompanyId) form.append("targetCompanyId", targetCompanyId);
        const res = await api.post("/resume-check/upload", form, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        data = res.data;
      } else {
        if (pasteText.trim().length < 30) {
          throw { response: { data: { message: "Please paste more of your resume text (at least a few lines)." } } };
        }
        const res = await api.post("/resume-check/text", { text: pasteText, targetCompanyId: targetCompanyId || undefined });
        data = res.data;
      }

      setResult(data);
      const historyRes = await api.get("/resume-check/history");
      setHistory(historyRes.data.checks);
      refreshUser();
    } catch (err) {
      setError(err?.response?.data?.message || "Something went wrong while analyzing your resume.");
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <DashboardShell items={STUDENT_SIDEBAR_ITEMS}>
      <span className="eyebrow">Resume Checker</span>
      <h2 style={{ marginTop: 10, fontSize: 26 }}>Get an instant ATS-style score</h2>
      <p style={{ marginTop: 6, fontSize: 14 }}>
        Rule-based analysis — no external AI calls, fully explainable, and free to run as often as you like.
      </p>

      <div className="glass-card mt-24">
        <div className="tab-row">
          <button className={`tab-btn ${tab === "saved" ? "active" : ""}`} onClick={() => setTab("saved")}>
            Saved resume
          </button>
          <button className={`tab-btn ${tab === "upload" ? "active" : ""}`} onClick={() => setTab("upload")}>
            Upload PDF
          </button>
          <button className={`tab-btn ${tab === "paste" ? "active" : ""}`} onClick={() => setTab("paste")}>
            Paste text
          </button>
        </div>

        <div className="mt-24">
          {tab === "saved" && (
            <div className="field">
              <label>Choose a saved resume</label>
              {resumes.length === 0 ? (
                <p style={{ fontSize: 13.5 }}>You don't have any saved resumes yet — build one first.</p>
              ) : (
                <select className="input" value={selectedResumeId} onChange={(e) => setSelectedResumeId(e.target.value)}>
                  <option value="">Select a resume…</option>
                  {resumes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {tab === "upload" && (
            <div className="field">
              <label>Upload a PDF (text-based, not scanned)</label>
              <label className="dropzone">
                {file ? file.name : "Click to choose a PDF file (max 5MB)"}
                <input
                  type="file"
                  accept="application/pdf"
                  style={{ display: "none" }}
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
          )}

          {tab === "paste" && (
            <div className="field">
              <label>Paste your resume text</label>
              <textarea
                className="input"
                rows={10}
                placeholder="Paste the full text of your resume here…"
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
              />
            </div>
          )}

          <div className="field">
            <label>Target company (optional — for keyword matching)</label>
            <select className="input" value={targetCompanyId} onChange={(e) => setTargetCompanyId(e.target.value)}>
              <option value="">No specific company</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {error && <div className="error-text">{error}</div>}

          <button className="btn btn-primary" onClick={handleAnalyze} disabled={analyzing}>
            {analyzing ? <span className="spinner" /> : "Analyze resume"}
          </button>
        </div>
      </div>

      {result && (
        <div className="glass-card mt-24">
          <div className="row gap-24" style={{ flexWrap: "wrap", alignItems: "flex-start" }}>
            <ReadinessRing score={result.score} size={110} />

            <div style={{ flex: 1, minWidth: 260 }}>
              <h3 style={{ fontSize: 16, marginBottom: 12 }}>Score breakdown</h3>
              {Object.entries(result.breakdown).map(([key, val]) => (
                <div key={key} className="mt-8">
                  <div className="row" style={{ justifyContent: "space-between", fontSize: 13 }}>
                    <span>{CATEGORY_LABELS[key] || key}</span>
                    <span className="text-mono">
                      {val.score}/{val.max}
                    </span>
                  </div>
                  <div className="progress-bar-track mt-8">
                    <div className="progress-bar-fill" style={{ width: `${(val.score / val.max) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <h3 style={{ fontSize: 16, marginTop: 28, marginBottom: 12 }}>Feedback</h3>
          {result.issues.map((issue, i) => (
            <div key={i} className={`issue-item issue-${issue.level}`}>
              {issue.message}
            </div>
          ))}

          {result.breakdown.keywordMatch?.matchedKeywords?.length > 0 && (
            <div className="mt-16">
              <p style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)" }}>Matched keywords</p>
              <div className="row gap-8 mt-8" style={{ flexWrap: "wrap" }}>
                {result.breakdown.keywordMatch.matchedKeywords.map((k) => (
                  <span key={k} className="badge badge-live">
                    {k}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {history.length > 0 && (
        <div className="glass-card mt-24">
          <h3 style={{ fontSize: 16, marginBottom: 12 }}>Past checks</h3>
          <div className="stack gap-8">
            {history.map((h) => (
              <div key={h.id} className="row" style={{ justifyContent: "space-between", fontSize: 13.5, padding: "8px 0", borderBottom: "1px solid var(--glass-border)" }}>
                <span>
                  {h.source === "BUILDER" ? "Builder resume" : h.source === "UPLOAD" ? "Uploaded PDF" : "Pasted text"}
                  {h.targetCompany ? ` · ${h.targetCompany}` : ""}
                </span>
                <span className="row gap-16">
                  <span className="text-dim">{new Date(h.createdAt).toLocaleDateString()}</span>
                  <span className="text-mono" style={{ fontWeight: 700 }}>
                    {h.score}%
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
