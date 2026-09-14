const PDFDocument = require("pdfkit");
const { withDefaults } = require("../utils/resumeText");

/**
 * Streams a plain, ATS-friendly resume PDF (single column, no tables/graphics
 * that trip up parsers) directly onto the given response.
 */
function streamResumePdf(resume, res) {
  const c = withDefaults(resume.content);
  const doc = new PDFDocument({ size: "A4", margin: 50 });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${slugify(resume.title)}.pdf"`);
  doc.pipe(res);

  const p = c.personal || {};

  doc.font("Helvetica-Bold").fontSize(22).text(p.fullName || resume.title, { align: "center" });

  const contactLine = [p.email, p.phone, p.location].filter(Boolean).join("  |  ");
  const linksLine = [p.linkedin, p.github, p.portfolio].filter(Boolean).join("  |  ");

  doc.moveDown(0.3);
  doc.font("Helvetica").fontSize(10).fillColor("#333333").text(contactLine, { align: "center" });
  if (linksLine) {
    doc.text(linksLine, { align: "center" });
  }
  doc.fillColor("#000000");

  if (c.summary) {
    sectionHeader(doc, "Summary");
    doc.font("Helvetica").fontSize(10.5).text(c.summary);
  }

  if (c.education?.length) {
    sectionHeader(doc, "Education");
    c.education.forEach((e) => {
      doc.font("Helvetica-Bold").fontSize(11).text(`${e.school || ""}`);
      doc.font("Helvetica").fontSize(10).text(
        `${[e.degree, e.field].filter(Boolean).join(" in ")}${e.gpa ? "  ·  GPA: " + e.gpa : ""}`
      );
      doc.font("Helvetica-Oblique").fontSize(9.5).fillColor("#555555").text(
        [e.startDate, e.endDate].filter(Boolean).join(" - ")
      );
      doc.fillColor("#000000").moveDown(0.4);
    });
  }

  if (c.skills?.length) {
    sectionHeader(doc, "Skills");
    doc.font("Helvetica").fontSize(10.5).text(c.skills.join("  ·  "));
  }

  if (c.experience?.length) {
    sectionHeader(doc, "Experience");
    c.experience.forEach((e) => {
      doc.font("Helvetica-Bold").fontSize(11).text(`${e.role || ""}${e.company ? " — " + e.company : ""}`);
      doc.font("Helvetica-Oblique").fontSize(9.5).fillColor("#555555").text(
        [e.startDate, e.current ? "Present" : e.endDate].filter(Boolean).join(" - ")
      );
      doc.fillColor("#000000");
      (e.bullets || []).forEach((b) => bulletPoint(doc, b));
      doc.moveDown(0.4);
    });
  }

  if (c.projects?.length) {
    sectionHeader(doc, "Projects");
    c.projects.forEach((proj) => {
      doc.font("Helvetica-Bold").fontSize(11).text(
        `${proj.name || ""}${proj.techStack ? " (" + proj.techStack + ")" : ""}`
      );
      (proj.bullets || []).forEach((b) => bulletPoint(doc, b));
      doc.moveDown(0.4);
    });
  }

  if (c.certifications?.length) {
    sectionHeader(doc, "Certifications");
    c.certifications.forEach((cert) => {
      doc.font("Helvetica").fontSize(10.5).text(
        `${cert.name || ""}${cert.issuer ? " — " + cert.issuer : ""}${cert.date ? " (" + cert.date + ")" : ""}`
      );
    });
  }

  doc.end();
}

function sectionHeader(doc, title) {
  doc.moveDown(0.6);
  doc.font("Helvetica-Bold").fontSize(13).fillColor("#1a1a2e").text(title.toUpperCase());
  doc.moveTo(doc.x, doc.y + 2).lineTo(doc.page.width - doc.page.margins.right, doc.y + 2).strokeColor("#cccccc").stroke();
  doc.fillColor("#000000").moveDown(0.4);
}

function bulletPoint(doc, text) {
  doc.font("Helvetica").fontSize(10.2).text(`•  ${text}`, { indent: 10 });
}

function slugify(title) {
  return (title || "resume").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "resume";
}

module.exports = { streamResumePdf };
