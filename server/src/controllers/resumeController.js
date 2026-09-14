const prisma = require("../config/prisma");
const { streamResumePdf } = require("../services/pdfGenerator");
const { DEFAULT_CONTENT } = require("../utils/resumeText");

// GET /api/resumes
async function list(req, res) {
  const resumes = await prisma.resume.findMany({
    where: { userId: req.user.id },
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, createdAt: true, updatedAt: true },
  });
  res.json({ resumes });
}

// POST /api/resumes
async function create(req, res) {
  const { title, content } = req.body;
  const resume = await prisma.resume.create({
    data: {
      userId: req.user.id,
      title: title?.trim() || "Untitled Resume",
      content: content || DEFAULT_CONTENT,
    },
  });
  res.status(201).json({ resume });
}

// GET /api/resumes/:id
async function getOne(req, res) {
  const resume = await prisma.resume.findUnique({ where: { id: req.params.id } });
  if (!resume || resume.userId !== req.user.id) {
    return res.status(404).json({ message: "Resume not found." });
  }
  res.json({ resume });
}

// PUT /api/resumes/:id
async function update(req, res) {
  const existing = await prisma.resume.findUnique({ where: { id: req.params.id } });
  if (!existing || existing.userId !== req.user.id) {
    return res.status(404).json({ message: "Resume not found." });
  }

  const { title, content } = req.body;
  const resume = await prisma.resume.update({
    where: { id: req.params.id },
    data: {
      ...(title !== undefined ? { title: title.trim() || "Untitled Resume" } : {}),
      ...(content !== undefined ? { content } : {}),
    },
  });
  res.json({ resume });
}

// DELETE /api/resumes/:id
async function remove(req, res) {
  const existing = await prisma.resume.findUnique({ where: { id: req.params.id } });
  if (!existing || existing.userId !== req.user.id) {
    return res.status(404).json({ message: "Resume not found." });
  }
  await prisma.resume.delete({ where: { id: req.params.id } });
  res.json({ message: "Resume deleted." });
}

// GET /api/resumes/:id/pdf
async function downloadPdf(req, res) {
  const resume = await prisma.resume.findUnique({ where: { id: req.params.id } });
  if (!resume || resume.userId !== req.user.id) {
    return res.status(404).json({ message: "Resume not found." });
  }
  streamResumePdf(resume, res);
}

module.exports = { list, create, getOne, update, remove, downloadPdf };
