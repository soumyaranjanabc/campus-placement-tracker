const prisma = require("../config/prisma");

// GET /api/companies
async function list(req, res) {
  const companies = await prisma.company.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { drives: true, studyMaterial: true } } },
  });
  res.json({ companies });
}

// GET /api/companies/:id
async function getOne(req, res) {
  const company = await prisma.company.findUnique({
    where: { id: req.params.id },
    include: {
      drives: { orderBy: { driveDate: "asc" } },
      studyMaterial: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!company) return res.status(404).json({ message: "Company not found." });
  res.json({ company });
}

// POST /api/companies (admin)
async function create(req, res) {
  const { name, logoEmoji, sector, website, description, minCgpa, keywords } = req.body;
  if (!name?.trim()) return res.status(400).json({ message: "Company name is required." });

  try {
    const company = await prisma.company.create({
      data: {
        name: name.trim(),
        logoEmoji: logoEmoji || "🏢",
        sector,
        website,
        description,
        minCgpa: minCgpa != null ? Number(minCgpa) : null,
        keywords: Array.isArray(keywords) ? keywords : [],
      },
    });
    res.status(201).json({ company });
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(409).json({ message: "A company with this name already exists." });
    }
    console.error("create company error:", err);
    res.status(500).json({ message: "Couldn't create company." });
  }
}

// PUT /api/companies/:id (admin)
async function update(req, res) {
  const existing = await prisma.company.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ message: "Company not found." });

  const { name, logoEmoji, sector, website, description, minCgpa, keywords } = req.body;

  const company = await prisma.company.update({
    where: { id: req.params.id },
    data: {
      ...(name !== undefined ? { name: name.trim() } : {}),
      ...(logoEmoji !== undefined ? { logoEmoji } : {}),
      ...(sector !== undefined ? { sector } : {}),
      ...(website !== undefined ? { website } : {}),
      ...(description !== undefined ? { description } : {}),
      ...(minCgpa !== undefined ? { minCgpa: minCgpa != null ? Number(minCgpa) : null } : {}),
      ...(keywords !== undefined ? { keywords: Array.isArray(keywords) ? keywords : [] } : {}),
    },
  });
  res.json({ company });
}

// DELETE /api/companies/:id (admin)
async function remove(req, res) {
  const existing = await prisma.company.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ message: "Company not found." });
  await prisma.company.delete({ where: { id: req.params.id } });
  res.json({ message: "Company deleted." });
}

module.exports = { list, getOne, create, update, remove };
