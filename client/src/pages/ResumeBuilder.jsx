import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import DashboardShell from "../components/DashboardShell";
import { STUDENT_SIDEBAR_ITEMS } from "../constants/sidebar";

const EMPTY_CONTENT = {
  personal: { fullName: "", email: "", phone: "", location: "", linkedin: "", github: "", portfolio: "" },
  summary: "",
  education: [],
  experience: [],
  projects: [],
  skills: [],
  certifications: [],
};

function newId() {
  return Math.random().toString(36).slice(2, 10);
}

export default function ResumeBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState("Untitled Resume");
  const [content, setContent] = useState(EMPTY_CONTENT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedAt, setSavedAt] = useState(null);
  const [skillInput, setSkillInput] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get(`/resumes/${id}`);
        setTitle(data.resume.title);
        setContent({ ...EMPTY_CONTENT, ...data.resume.content });
      } catch (err) {
        setError("Couldn't load this resume.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  function updatePersonal(field, value) {
    setContent((c) => ({ ...c, personal: { ...c.personal, [field]: value } }));
  }

  // ---- Education ----
  function addEducation() {
    setContent((c) => ({
      ...c,
      education: [...c.education, { id: newId(), school: "", degree: "", field: "", startDate: "", endDate: "", gpa: "" }],
    }));
  }
  function updateEducation(id, field, value) {
    setContent((c) => ({
      ...c,
      education: c.education.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
    }));
  }
  function removeEducation(id) {
    setContent((c) => ({ ...c, education: c.education.filter((e) => e.id !== id) }));
  }

  // ---- Experience ----
  function addExperience() {
    setContent((c) => ({
      ...c,
      experience: [...c.experience, { id: newId(), company: "", role: "", startDate: "", endDate: "", current: false, bullets: [] }],
    }));
  }
  function updateExperience(id, field, value) {
    setContent((c) => ({
      ...c,
      experience: c.experience.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
    }));
  }
  function removeExperience(id) {
    setContent((c) => ({ ...c, experience: c.experience.filter((e) => e.id !== id) }));
  }

  // ---- Projects ----
  function addProject() {
    setContent((c) => ({
      ...c,
      projects: [...c.projects, { id: newId(), name: "", techStack: "", link: "", bullets: [] }],
    }));
  }
  function updateProject(id, field, value) {
    setContent((c) => ({
      ...c,
      projects: c.projects.map((p) => (p.id === id ? { ...p, [field]: value } : p)),
    }));
  }
  function removeProject(id) {
    setContent((c) => ({ ...c, projects: c.projects.filter((p) => p.id !== id) }));
  }

  // ---- Certifications ----
  function addCertification() {
    setContent((c) => ({
      ...c,
      certifications: [...c.certifications, { id: newId(), name: "", issuer: "", date: "" }],
    }));
  }
  function updateCertification(id, field, value) {
    setContent((c) => ({
      ...c,
      certifications: c.certifications.map((cert) => (cert.id === id ? { ...cert, [field]: value } : cert)),
    }));
  }
  function removeCertification(id) {
    setContent((c) => ({ ...c, certifications: c.certifications.filter((cert) => cert.id !== id) }));
  }

  // ---- Skills ----
  function addSkillFromInput() {
    const value = skillInput.trim().replace(/,$/, "");
    if (value && !content.skills.includes(value)) {
      setContent((c) => ({ ...c, skills: [...c.skills, value] }));
    }
    setSkillInput("");
  }
  function handleSkillKeyDown(e) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkillFromInput();
    }
  }
  function removeSkill(skill) {
    setContent((c) => ({ ...c, skills: c.skills.filter((s) => s !== skill) }));
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    try {
      await api.put(`/resumes/${id}`, { title, content });
      setSavedAt(new Date());
    } catch (err) {
      setError("Couldn't save your resume. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDownload() {
    try {
      await handleSave();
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
      setError("Couldn't generate the PDF.");
    }
  }

  if (loading) {
    return (
      <DashboardShell items={STUDENT_SIDEBAR_ITEMS}>
        <div className="center-screen" style={{ minHeight: 200 }}>
          <span className="spinner" />
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell items={STUDENT_SIDEBAR_ITEMS}>
      <div className="row" style={{ justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div style={{ flex: 1, minWidth: 240 }}>
          <span className="eyebrow">Resume Builder</span>
          <input
            className="input mt-8"
            style={{ fontSize: 20, fontFamily: "var(--font-display)", fontWeight: 700 }}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Resume title"
          />
        </div>
        <div className="row gap-8" style={{ alignSelf: "flex-end" }}>
          <button className="btn btn-ghost" onClick={() => navigate("/resumes")}>
            Back
          </button>
          <button className="btn btn-ghost" onClick={() => navigate(`/resume-checker?resumeId=${id}`)}>
            Run ATS check
          </button>
          <button className="btn btn-ghost" onClick={handleDownload}>
            Download PDF
          </button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? <span className="spinner" /> : "Save"}
          </button>
        </div>
      </div>

      {error && <div className="error-text mt-24">{error}</div>}
      {savedAt && !error && <div className="success-text mt-24">Saved at {savedAt.toLocaleTimeString()}</div>}

      {/* Personal info */}
      <SectionCard title="Personal Info">
        <div className="row gap-16" style={{ flexWrap: "wrap" }}>
          <Field label="Full name" value={content.personal.fullName} onChange={(v) => updatePersonal("fullName", v)} />
          <Field label="Email" value={content.personal.email} onChange={(v) => updatePersonal("email", v)} />
          <Field label="Phone" value={content.personal.phone} onChange={(v) => updatePersonal("phone", v)} />
          <Field label="Location" value={content.personal.location} onChange={(v) => updatePersonal("location", v)} />
          <Field label="LinkedIn" value={content.personal.linkedin} onChange={(v) => updatePersonal("linkedin", v)} />
          <Field label="GitHub" value={content.personal.github} onChange={(v) => updatePersonal("github", v)} />
          <Field label="Portfolio" value={content.personal.portfolio} onChange={(v) => updatePersonal("portfolio", v)} />
        </div>
      </SectionCard>

      {/* Summary */}
      <SectionCard title="Summary">
        <textarea
          className="input"
          rows={3}
          placeholder="A 2-3 sentence pitch about who you are and what you're looking for."
          value={content.summary}
          onChange={(e) => setContent((c) => ({ ...c, summary: e.target.value }))}
        />
      </SectionCard>

      {/* Education */}
      <SectionCard title="Education" onAdd={addEducation} addLabel="+ Add education">
        {content.education.map((e) => (
          <RepeatableRow key={e.id} onRemove={() => removeEducation(e.id)}>
            <div className="row gap-16" style={{ flexWrap: "wrap" }}>
              <Field label="School" value={e.school} onChange={(v) => updateEducation(e.id, "school", v)} />
              <Field label="Degree" value={e.degree} onChange={(v) => updateEducation(e.id, "degree", v)} />
              <Field label="Field of study" value={e.field} onChange={(v) => updateEducation(e.id, "field", v)} />
              <Field label="Start" value={e.startDate} onChange={(v) => updateEducation(e.id, "startDate", v)} placeholder="2022" />
              <Field label="End" value={e.endDate} onChange={(v) => updateEducation(e.id, "endDate", v)} placeholder="2026" />
              <Field label="GPA" value={e.gpa} onChange={(v) => updateEducation(e.id, "gpa", v)} />
            </div>
          </RepeatableRow>
        ))}
        {content.education.length === 0 && <EmptyHint text="No education added yet." />}
      </SectionCard>

      {/* Skills */}
      <SectionCard title="Skills">
        <div className="row gap-8" style={{ flexWrap: "wrap", marginBottom: 12 }}>
          {content.skills.map((s) => (
            <span key={s} className="badge badge-live" style={{ cursor: "pointer" }} onClick={() => removeSkill(s)}>
              {s} ✕
            </span>
          ))}
        </div>
        <input
          className="input"
          placeholder="Type a skill and press Enter (e.g. Python, SQL, React)"
          value={skillInput}
          onChange={(e) => setSkillInput(e.target.value)}
          onKeyDown={handleSkillKeyDown}
          onBlur={addSkillFromInput}
        />
      </SectionCard>

      {/* Experience */}
      <SectionCard title="Experience" onAdd={addExperience} addLabel="+ Add experience">
        {content.experience.map((e) => (
          <RepeatableRow key={e.id} onRemove={() => removeExperience(e.id)}>
            <div className="row gap-16" style={{ flexWrap: "wrap" }}>
              <Field label="Company" value={e.company} onChange={(v) => updateExperience(e.id, "company", v)} />
              <Field label="Role" value={e.role} onChange={(v) => updateExperience(e.id, "role", v)} />
              <Field label="Start" value={e.startDate} onChange={(v) => updateExperience(e.id, "startDate", v)} placeholder="Jun 2025" />
              <Field
                label="End"
                value={e.endDate}
                onChange={(v) => updateExperience(e.id, "endDate", v)}
                placeholder="Aug 2025"
                disabled={e.current}
              />
              <label className="field" style={{ justifyContent: "flex-end" }}>
                <span style={{ visibility: "hidden" }}>.</span>
                <span className="row gap-8" style={{ fontSize: 13, color: "var(--ink-dim)" }}>
                  <input
                    type="checkbox"
                    checked={e.current}
                    onChange={(ev) => updateExperience(e.id, "current", ev.target.checked)}
                  />
                  Currently working here
                </span>
              </label>
            </div>
            <div className="field">
              <label>Bullet points (one per line)</label>
              <textarea
                className="input"
                rows={3}
                placeholder={"Developed a caching layer that reduced API latency by 42%\nLed a team of 3 interns"}
                value={(e.bullets || []).join("\n")}
                onChange={(ev) => updateExperience(e.id, "bullets", ev.target.value.split("\n"))}
              />
            </div>
          </RepeatableRow>
        ))}
        {content.experience.length === 0 && <EmptyHint text="No experience added yet." />}
      </SectionCard>

      {/* Projects */}
      <SectionCard title="Projects" onAdd={addProject} addLabel="+ Add project">
        {content.projects.map((p) => (
          <RepeatableRow key={p.id} onRemove={() => removeProject(p.id)}>
            <div className="row gap-16" style={{ flexWrap: "wrap" }}>
              <Field label="Project name" value={p.name} onChange={(v) => updateProject(p.id, "name", v)} />
              <Field label="Tech stack" value={p.techStack} onChange={(v) => updateProject(p.id, "techStack", v)} />
              <Field label="Link (optional)" value={p.link} onChange={(v) => updateProject(p.id, "link", v)} />
            </div>
            <div className="field">
              <label>Bullet points (one per line)</label>
              <textarea
                className="input"
                rows={3}
                placeholder={"Architected a fault-tolerant scheduler handling 10k jobs/minute"}
                value={(p.bullets || []).join("\n")}
                onChange={(ev) => updateProject(p.id, "bullets", ev.target.value.split("\n"))}
              />
            </div>
          </RepeatableRow>
        ))}
        {content.projects.length === 0 && <EmptyHint text="No projects added yet." />}
      </SectionCard>

      {/* Certifications */}
      <SectionCard title="Certifications" onAdd={addCertification} addLabel="+ Add certification">
        {content.certifications.map((c) => (
          <RepeatableRow key={c.id} onRemove={() => removeCertification(c.id)}>
            <div className="row gap-16" style={{ flexWrap: "wrap" }}>
              <Field label="Name" value={c.name} onChange={(v) => updateCertification(c.id, "name", v)} />
              <Field label="Issuer" value={c.issuer} onChange={(v) => updateCertification(c.id, "issuer", v)} />
              <Field label="Date" value={c.date} onChange={(v) => updateCertification(c.id, "date", v)} />
            </div>
          </RepeatableRow>
        ))}
        {content.certifications.length === 0 && <EmptyHint text="No certifications added yet." />}
      </SectionCard>

      <div className="row gap-8 mt-24">
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? <span className="spinner" /> : "Save resume"}
        </button>
      </div>
    </DashboardShell>
  );
}

function SectionCard({ title, children, onAdd, addLabel }) {
  return (
    <div className="glass-card mt-24">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h3 style={{ fontSize: 16 }}>{title}</h3>
        {onAdd && (
          <button className="btn btn-ghost btn-sm" onClick={onAdd}>
            {addLabel}
          </button>
        )}
      </div>
      <div className="mt-16">{children}</div>
    </div>
  );
}

function RepeatableRow({ children, onRemove }) {
  return (
    <div
      className="mt-16"
      style={{ padding: 16, borderRadius: 12, background: "rgba(255,255,255,0.03)", border: "1px solid var(--glass-border)" }}
    >
      {children}
      <button className="btn btn-ghost btn-sm mt-8" style={{ color: "var(--accent-rose)" }} onClick={onRemove}>
        Remove
      </button>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, disabled }) {
  return (
    <div className="field" style={{ flex: "1 1 180px", marginBottom: 0 }}>
      <label>{label}</label>
      <input className="input" value={value || ""} placeholder={placeholder} disabled={disabled} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function EmptyHint({ text }) {
  return <p style={{ fontSize: 13.5 }}>{text}</p>;
}
