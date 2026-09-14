const prisma = require("../config/prisma");

function present(feedback, requesterId) {
  const isOwner = feedback.userId === requesterId;
  return {
    id: feedback.id,
    companyId: feedback.companyId,
    company: feedback.company,
    driveId: feedback.driveId,
    title: feedback.title,
    content: feedback.content,
    rating: feedback.rating,
    difficulty: feedback.difficulty,
    result: feedback.result,
    isAnonymous: feedback.isAnonymous,
    authorName: feedback.isAnonymous && !isOwner ? "Anonymous Student" : feedback.user.name,
    isMine: isOwner,
    createdAt: feedback.createdAt,
  };
}

// GET /api/feedback?companyId=
async function list(req, res) {
  const { companyId } = req.query;
  const feedback = await prisma.feedback.findMany({
    where: companyId ? { companyId } : {},
    orderBy: { createdAt: "desc" },
    include: { company: { select: { id: true, name: true, logoEmoji: true } }, user: { select: { name: true } } },
  });
  res.json({ feedback: feedback.map((f) => present(f, req.user.id)) });
}

// GET /api/feedback/mine
async function mine(req, res) {
  const feedback = await prisma.feedback.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: "desc" },
    include: { company: { select: { id: true, name: true, logoEmoji: true } }, user: { select: { name: true } } },
  });
  res.json({ feedback: feedback.map((f) => present(f, req.user.id)) });
}

// POST /api/feedback
async function create(req, res) {
  const { companyId, driveId, title, content, rating, difficulty, result, isAnonymous } = req.body;

  if (!companyId || !title?.trim() || !content?.trim() || !rating) {
    return res.status(400).json({ message: "Company, title, content, and rating are required." });
  }
  if (rating < 1 || rating > 5) {
    return res.status(400).json({ message: "Rating must be between 1 and 5." });
  }

  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) return res.status(404).json({ message: "Company not found." });

  const feedback = await prisma.feedback.create({
    data: {
      userId: req.user.id,
      companyId,
      driveId: driveId || null,
      title: title.trim(),
      content: content.trim(),
      rating: Number(rating),
      difficulty: difficulty || "MEDIUM",
      result: result || "WAITING",
      isAnonymous: !!isAnonymous,
    },
    include: { company: { select: { id: true, name: true, logoEmoji: true } }, user: { select: { name: true } } },
  });

  res.status(201).json({ feedback: present(feedback, req.user.id) });
}

// PUT /api/feedback/:id (owner only)
async function update(req, res) {
  const existing = await prisma.feedback.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ message: "Feedback not found." });
  if (existing.userId !== req.user.id) return res.status(403).json({ message: "You can only edit your own feedback." });

  const { title, content, rating, difficulty, result, isAnonymous } = req.body;

  const feedback = await prisma.feedback.update({
    where: { id: req.params.id },
    data: {
      ...(title !== undefined ? { title: title.trim() } : {}),
      ...(content !== undefined ? { content: content.trim() } : {}),
      ...(rating !== undefined ? { rating: Number(rating) } : {}),
      ...(difficulty !== undefined ? { difficulty } : {}),
      ...(result !== undefined ? { result } : {}),
      ...(isAnonymous !== undefined ? { isAnonymous: !!isAnonymous } : {}),
    },
    include: { company: { select: { id: true, name: true, logoEmoji: true } }, user: { select: { name: true } } },
  });

  res.json({ feedback: present(feedback, req.user.id) });
}

// DELETE /api/feedback/:id (owner or admin)
async function remove(req, res) {
  const existing = await prisma.feedback.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ message: "Feedback not found." });
  if (existing.userId !== req.user.id && req.user.role !== "ADMIN") {
    return res.status(403).json({ message: "You can only delete your own feedback." });
  }
  await prisma.feedback.delete({ where: { id: req.params.id } });
  res.json({ message: "Feedback deleted." });
}

module.exports = { list, mine, create, update, remove };
