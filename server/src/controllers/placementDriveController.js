const prisma = require("../config/prisma");

// GET /api/placement-drives?status=&companyId=
async function list(req, res) {
  const { status, companyId } = req.query;

  const drives = await prisma.placementDrive.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(companyId ? { companyId } : {}),
    },
    orderBy: { driveDate: "asc" },
    include: { company: true },
  });

  // Merge in the current student's own tracked status per drive, if any
  if (req.user.role === "STUDENT") {
    const applications = await prisma.application.findMany({
      where: { userId: req.user.id, driveId: { in: drives.map((d) => d.id) } },
    });
    const byDriveId = Object.fromEntries(applications.map((a) => [a.driveId, a]));
    const enriched = drives.map((d) => ({ ...d, myApplication: byDriveId[d.id] || null }));
    return res.json({ drives: enriched });
  }

  res.json({ drives });
}

// GET /api/placement-drives/mine  (student's tracked applications)
async function mine(req, res) {
  const applications = await prisma.application.findMany({
    where: { userId: req.user.id },
    orderBy: { updatedAt: "desc" },
    include: { drive: { include: { company: true } } },
  });
  res.json({ applications });
}

// GET /api/placement-drives/:id
async function getOne(req, res) {
  const drive = await prisma.placementDrive.findUnique({
    where: { id: req.params.id },
    include: { company: true },
  });
  if (!drive) return res.status(404).json({ message: "Drive not found." });

  if (req.user.role === "STUDENT") {
    const myApplication = await prisma.application.findUnique({
      where: { userId_driveId: { userId: req.user.id, driveId: drive.id } },
    });
    return res.json({ drive: { ...drive, myApplication } });
  }

  res.json({ drive });
}

// POST /api/placement-drives (admin)
async function create(req, res) {
  const { companyId, role, ctcLpa, driveDate, applicationDeadline, minCgpa, eligibleBranches, status, description } = req.body;

  if (!companyId || !role?.trim()) {
    return res.status(400).json({ message: "Company and role are required." });
  }

  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) return res.status(404).json({ message: "Company not found." });

  const drive = await prisma.placementDrive.create({
    data: {
      companyId,
      role: role.trim(),
      ctcLpa: ctcLpa != null ? Number(ctcLpa) : null,
      driveDate: driveDate ? new Date(driveDate) : null,
      applicationDeadline: applicationDeadline ? new Date(applicationDeadline) : null,
      minCgpa: minCgpa != null ? Number(minCgpa) : company.minCgpa,
      eligibleBranches: Array.isArray(eligibleBranches) ? eligibleBranches : [],
      status: status || "UPCOMING",
      description,
    },
  });
  res.status(201).json({ drive });
}

// PUT /api/placement-drives/:id (admin)
async function update(req, res) {
  const existing = await prisma.placementDrive.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ message: "Drive not found." });

  const { role, ctcLpa, driveDate, applicationDeadline, minCgpa, eligibleBranches, status, description } = req.body;

  const drive = await prisma.placementDrive.update({
    where: { id: req.params.id },
    data: {
      ...(role !== undefined ? { role: role.trim() } : {}),
      ...(ctcLpa !== undefined ? { ctcLpa: ctcLpa != null ? Number(ctcLpa) : null } : {}),
      ...(driveDate !== undefined ? { driveDate: driveDate ? new Date(driveDate) : null } : {}),
      ...(applicationDeadline !== undefined ? { applicationDeadline: applicationDeadline ? new Date(applicationDeadline) : null } : {}),
      ...(minCgpa !== undefined ? { minCgpa: minCgpa != null ? Number(minCgpa) : null } : {}),
      ...(eligibleBranches !== undefined ? { eligibleBranches: Array.isArray(eligibleBranches) ? eligibleBranches : [] } : {}),
      ...(status !== undefined ? { status } : {}),
      ...(description !== undefined ? { description } : {}),
    },
  });
  res.json({ drive });
}

// DELETE /api/placement-drives/:id (admin)
async function remove(req, res) {
  const existing = await prisma.placementDrive.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ message: "Drive not found." });
  await prisma.placementDrive.delete({ where: { id: req.params.id } });
  res.json({ message: "Drive deleted." });
}

// POST /api/placement-drives/:id/track  { status, notes }  (student self-tracking)
async function track(req, res) {
  const drive = await prisma.placementDrive.findUnique({ where: { id: req.params.id } });
  if (!drive) return res.status(404).json({ message: "Drive not found." });

  const { status, notes } = req.body;
  const validStatuses = ["INTERESTED", "APPLIED", "SHORTLISTED", "INTERVIEW", "OFFERED", "REJECTED", "WITHDRAWN"];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid status." });
  }

  const application = await prisma.application.upsert({
    where: { userId_driveId: { userId: req.user.id, driveId: drive.id } },
    update: { status, notes },
    create: { userId: req.user.id, driveId: drive.id, status, notes },
  });

  res.json({ application });
}

module.exports = { list, mine, getOne, create, update, remove, track };
