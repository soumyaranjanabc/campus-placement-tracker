const prisma = require("../config/prisma");
const pdfParse = require("pdf-parse");
const { analyzeResumeText } = require("../services/resumeAnalyzer");
const { resumeContentToText } = require("../utils/resumeText");

async function getTargetCompany(targetCompanyId) {
  if (!targetCompanyId) return null;
  const company = await prisma.company.findUnique({ where: { id: targetCompanyId } });
  if (!company) return null;
  return { name: company.name, keywords: company.keywords };
}

async function saveCheckAndUpdateScore({ userId, resumeId, source, targetCompanyName, extractedText, result }) {
  const check = await prisma.resumeCheck.create({
    data: {
      userId,
      resumeId: resumeId || null,
      source,
      targetCompany: targetCompanyName || null,
      extractedText: extractedText.slice(0, 20000), // guard against pathological input
      score: result.score,
      breakdown: result.breakdown,
      issues: result.issues,
    },
  });

  await prisma.user.update({
    where: { id: userId },
    data: { latestResumeScore: result.score },
  });

  return check;
}

// GET /api/resume-check/companies
async function listCompanies(req, res) {
  const companies = await prisma.company.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
  res.json({ companies });
}

// POST /api/resume-check/text  { text, targetCompanyId }
async function analyzeText(req, res) {
  try {
    const { text, targetCompanyId } = req.body;
    if (!text || text.trim().length < 30) {
      return res.status(400).json({ message: "Please paste more of your resume text (at least a few lines)." });
    }

    const targetCompany = await getTargetCompany(targetCompanyId);
    const result = analyzeResumeText(text, { targetCompany });
    const check = await saveCheckAndUpdateScore({
      userId: req.user.id,
      source: "PASTE",
      targetCompanyName: targetCompany?.name,
      extractedText: text,
      result,
    });

    res.json({ check, ...result });
  } catch (err) {
    console.error("analyzeText error:", err);
    res.status(500).json({ message: "Something went wrong while analyzing your resume." });
  }
}

// POST /api/resume-check/upload  (multipart: file, targetCompanyId)
async function analyzeUpload(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please attach a PDF file." });
    }

    const parsed = await pdfParse(req.file.buffer);
    const text = parsed.text;

    if (!text || text.trim().length < 30) {
      return res.status(400).json({ message: "Couldn't read enough text from that PDF. Try a text-based (not scanned) PDF." });
    }

    const targetCompany = await getTargetCompany(req.body.targetCompanyId);
    const result = analyzeResumeText(text, { targetCompany });
    const check = await saveCheckAndUpdateScore({
      userId: req.user.id,
      source: "UPLOAD",
      targetCompanyName: targetCompany?.name,
      extractedText: text,
      result,
    });

    res.json({ check, ...result });
  } catch (err) {
    console.error("analyzeUpload error:", err);
    res.status(500).json({ message: "Something went wrong while reading your PDF." });
  }
}

// POST /api/resume-check/resume/:resumeId  { targetCompanyId }
async function analyzeSavedResume(req, res) {
  try {
    const resume = await prisma.resume.findUnique({ where: { id: req.params.resumeId } });
    if (!resume || resume.userId !== req.user.id) {
      return res.status(404).json({ message: "Resume not found." });
    }

    const text = resumeContentToText(resume.content);
    const targetCompany = await getTargetCompany(req.body.targetCompanyId);
    const result = analyzeResumeText(text, { targetCompany });
    const check = await saveCheckAndUpdateScore({
      userId: req.user.id,
      resumeId: resume.id,
      source: "BUILDER",
      targetCompanyName: targetCompany?.name,
      extractedText: text,
      result,
    });

    res.json({ check, ...result });
  } catch (err) {
    console.error("analyzeSavedResume error:", err);
    res.status(500).json({ message: "Something went wrong while analyzing your resume." });
  }
}

// GET /api/resume-check/history
async function history(req, res) {
  const checks = await prisma.resumeCheck.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
    select: { id: true, score: true, source: true, targetCompany: true, createdAt: true, resumeId: true },
  });
  res.json({ checks });
}

module.exports = { listCompanies, analyzeText, analyzeUpload, analyzeSavedResume, history };
