const prisma = require("../config/prisma");

// GET /api/study-material?companyId=
async function list(req, res) {
  const { companyId } = req.query;
  const materials = await prisma.studyMaterial.findMany({
    where: companyId ? { companyId } : {},
    orderBy: { createdAt: "desc" },
    include: { company: { select: { id: true, name: true, logoEmoji: true } } },
  });
  res.json({ materials });
}

// POST /api/study-material (admin)
async function create(req, res) {
  const { companyId, title, type, url, description } = req.body;
  if (!title?.trim() || !url?.trim()) {
    return res.status(400).json({ message: "Title and URL are required." });
  }

  const material = await prisma.studyMaterial.create({
    data: {
      companyId: companyId || null,
      title: title.trim(),
      type: type || "ARTICLE",
      url: url.trim(),
      description,
    },
  });
  res.status(201).json({ material });
}

// PUT /api/study-material/:id (admin)
async function update(req, res) {
  const existing = await prisma.studyMaterial.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ message: "Study material not found." });

  const { companyId, title, type, url, description } = req.body;

  const material = await prisma.studyMaterial.update({
    where: { id: req.params.id },
    data: {
      ...(companyId !== undefined ? { companyId: companyId || null } : {}),
      ...(title !== undefined ? { title: title.trim() } : {}),
      ...(type !== undefined ? { type } : {}),
      ...(url !== undefined ? { url: url.trim() } : {}),
      ...(description !== undefined ? { description } : {}),
    },
  });
  res.json({ material });
}

// DELETE /api/study-material/:id (admin)
async function remove(req, res) {
  const existing = await prisma.studyMaterial.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ message: "Study material not found." });
  await prisma.studyMaterial.delete({ where: { id: req.params.id } });
  res.json({ message: "Study material deleted." });
}

module.exports = { list, create, update, remove };
