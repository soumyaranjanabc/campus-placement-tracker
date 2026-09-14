const DEFAULT_CONTENT = {
  personal: { fullName: "", email: "", phone: "", location: "", linkedin: "", github: "", portfolio: "" },
  summary: "",
  education: [],
  experience: [],
  projects: [],
  skills: [],
  certifications: [],
};

function withDefaults(content) {
  return { ...DEFAULT_CONTENT, ...(content || {}) };
}

/**
 * Flattens the builder's structured resume JSON into plain text, in roughly
 * the same order it will appear in the PDF. Used both for the ATS analyzer
 * and as a quick way to reason about resume completeness.
 */
function resumeContentToText(content) {
  const c = withDefaults(content);
  const lines = [];

  const p = c.personal || {};
  lines.push(p.fullName || "");
  lines.push([p.email, p.phone, p.location].filter(Boolean).join(" | "));
  lines.push([p.linkedin, p.github, p.portfolio].filter(Boolean).join(" | "));

  if (c.summary) {
    lines.push("SUMMARY");
    lines.push(c.summary);
  }

  if (c.education?.length) {
    lines.push("EDUCATION");
    c.education.forEach((e) => {
      lines.push(`${e.degree || ""} ${e.field ? "in " + e.field : ""} - ${e.school || ""}`);
      lines.push([e.startDate, e.endDate].filter(Boolean).join(" - ") + (e.gpa ? ` | GPA: ${e.gpa}` : ""));
    });
  }

  if (c.skills?.length) {
    lines.push("SKILLS");
    lines.push(c.skills.join(", "));
  }

  if (c.experience?.length) {
    lines.push("EXPERIENCE");
    c.experience.forEach((e) => {
      lines.push(`${e.role || ""} - ${e.company || ""}`);
      lines.push([e.startDate, e.current ? "Present" : e.endDate].filter(Boolean).join(" - "));
      (e.bullets || []).forEach((b) => lines.push(`- ${b}`));
    });
  }

  if (c.projects?.length) {
    lines.push("PROJECTS");
    c.projects.forEach((proj) => {
      lines.push(`${proj.name || ""}${proj.techStack ? " (" + proj.techStack + ")" : ""}`);
      (proj.bullets || []).forEach((b) => lines.push(`- ${b}`));
    });
  }

  if (c.certifications?.length) {
    lines.push("CERTIFICATIONS");
    c.certifications.forEach((cert) => {
      lines.push(`${cert.name || ""} - ${cert.issuer || ""} ${cert.date ? "(" + cert.date + ")" : ""}`);
    });
  }

  return lines.filter(Boolean).join("\n");
}

module.exports = { resumeContentToText, withDefaults, DEFAULT_CONTENT };
