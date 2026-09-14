require("dotenv").config();
const path = require("path");
const bcrypt = require("bcryptjs");
const prisma = require("./config/prisma");
const { parseCsvFile } = require("./utils/csv");
const COMPANIES = require("../prisma/seed-data/companies");
const QUIZZES = require("../prisma/seed-data/quizzes");
const FEEDBACK_SEED = require("../prisma/seed-data/feedback");

const DEMO_PASSWORD = "Demo@1234";
const KAGGLE_CSV_PATH = path.join(__dirname, "..", "prisma", "seed-data", "kaggle_campus_placement.csv");

async function seedUsers() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin.demo@college.edu" },
    update: {},
    create: {
      name: "Placement Admin (Demo)",
      email: "admin.demo@college.edu",
      passwordHash,
      role: "ADMIN",
      isVerified: true,
      branch: "T&P Cell",
    },
  });

  const student = await prisma.user.upsert({
    where: { email: "student.demo@college.edu" },
    update: {},
    create: {
      name: "Student Demo",
      email: "student.demo@college.edu",
      passwordHash,
      role: "STUDENT",
      isVerified: true,
      branch: "Computer Science",
      graduationYear: 2026,
    },
  });

  console.log("\n✅ Demo accounts ready:\n");
  console.table([
    { role: "ADMIN", email: admin.email, password: DEMO_PASSWORD },
    { role: "STUDENT", email: student.email, password: DEMO_PASSWORD },
  ]);
  console.log("Note: these accounts bypass OTP (pre-verified) so you can log in immediately.\n");

  return { admin, student };
}

function addDays(base, days) {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

async function seedCompaniesDrivesAndMaterial() {
  const now = new Date();
  let driveCount = 0;
  let materialCount = 0;

  for (const c of COMPANIES) {
    const company = await prisma.company.upsert({
      where: { name: c.name },
      update: {
        logoEmoji: c.logoEmoji,
        sector: c.sector,
        website: c.website,
        description: c.description,
        minCgpa: c.minCgpa,
        keywords: c.keywords,
      },
      create: {
        name: c.name,
        logoEmoji: c.logoEmoji,
        sector: c.sector,
        website: c.website,
        description: c.description,
        minCgpa: c.minCgpa,
        keywords: c.keywords,
      },
    });

    for (const d of c.drives || []) {
      const driveDate = addDays(now, d.offsetDays);
      const applicationDeadline = addDays(driveDate, -Math.max(1, Math.round((d.durationDays || 7) / 2)));
      const status = d.closed ? "CLOSED" : d.offsetDays <= 0 ? "ONGOING" : "UPCOMING";

      const existing = await prisma.placementDrive.findFirst({
        where: { companyId: company.id, role: d.role },
      });

      if (!existing) {
        await prisma.placementDrive.create({
          data: {
            companyId: company.id,
            role: d.role,
            ctcLpa: d.ctcLpa,
            driveDate,
            applicationDeadline,
            minCgpa: c.minCgpa,
            eligibleBranches: d.eligibleBranches,
            status,
            description: `${c.name} is hiring for ${d.role}. Minimum CGPA: ${c.minCgpa}. Eligible branches: ${d.eligibleBranches.join(", ")}.`,
          },
        });
        driveCount += 1;
      }
    }

    for (const m of c.studyMaterial || []) {
      const existing = await prisma.studyMaterial.findFirst({
        where: { companyId: company.id, url: m.url },
      });

      if (!existing) {
        await prisma.studyMaterial.create({
          data: {
            companyId: company.id,
            title: m.title,
            type: m.type,
            url: m.url,
            description: m.description,
          },
        });
        materialCount += 1;
      }
    }
  }

  console.log(`✅ Seeded ${COMPANIES.length} companies, ${driveCount} new placement drives, ${materialCount} new study material entries.\n`);
}

function mapDegreeType(t) {
  if (t === "Sci&Tech") return "Science & Technology";
  if (t === "Comm&Mgmt") return "Commerce & Management";
  return "Other";
}

function mapSpecialisation(s) {
  if (s === "Mkt&Fin") return "Marketing & Finance";
  if (s === "Mkt&HR") return "Marketing & HR";
  return s;
}

async function seedPlacementRecordsFromKaggle() {
  const existingCount = await prisma.placementRecord.count();
  if (existingCount > 0) {
    console.log(`ℹ️  PlacementRecord already has ${existingCount} rows — skipping Kaggle import (delete rows to re-import).\n`);
    return;
  }

  const rows = parseCsvFile(KAGGLE_CSV_PATH);
  let imported = 0;

  for (const row of rows) {
    await prisma.placementRecord.create({
      data: {
        sourceRow: Number(row.sl_no),
        gender: row.gender === "M" ? "Male" : "Female",
        sscPercent: Number(row.ssc_p),
        sscBoard: row.ssc_b,
        hscPercent: Number(row.hsc_p),
        hscBoard: row.hsc_b,
        hscStream: row.hsc_s,
        degreePercent: Number(row.degree_p),
        degreeType: mapDegreeType(row.degree_t),
        hasWorkExperience: row.workex === "Yes",
        employabilityTestPct: Number(row.etest_p),
        mbaSpecialisation: mapSpecialisation(row.specialisation),
        mbaPercent: Number(row.mba_p),
        status: row.status === "Placed" ? "PLACED" : "NOT_PLACED",
        salary: row.salary ? Number(row.salary) : null,
      },
    });
    imported += 1;
  }

  console.log(`✅ Imported ${imported} real records from the Kaggle "Factors Affecting Campus Placement" dataset into PlacementRecord.\n`);
}

async function seedQuizzes() {
  const existingCount = await prisma.quiz.count();
  if (existingCount > 0) {
    console.log(`ℹ️  ${existingCount} quizzes already exist — skipping quiz seed (delete them first to re-seed).\n`);
    return;
  }

  let created = 0;
  for (const q of QUIZZES) {
    let companyId = null;
    if (q.companyName) {
      const company = await prisma.company.findUnique({ where: { name: q.companyName } });
      companyId = company?.id || null;
    }

    await prisma.quiz.create({
      data: {
        companyId,
        title: q.title,
        description: q.description,
        difficulty: q.difficulty,
        durationMinutes: q.durationMinutes,
        questions: {
          create: q.questions.map((question, i) => ({
            prompt: question.prompt,
            options: question.options,
            correctOptionIndex: question.correctOptionIndex,
            explanation: question.explanation,
            order: i,
          })),
        },
      },
    });
    created += 1;
  }

  console.log(`✅ Seeded ${created} quizzes (with questions).\n`);
}

async function seedFeedback(studentId) {
  const existingCount = await prisma.feedback.count();
  if (existingCount > 0) {
    console.log(`ℹ️  ${existingCount} feedback entries already exist — skipping feedback seed.\n`);
    return;
  }

  let created = 0;
  for (const f of FEEDBACK_SEED) {
    const company = await prisma.company.findUnique({ where: { name: f.companyName } });
    if (!company) continue;

    await prisma.feedback.create({
      data: {
        userId: studentId,
        companyId: company.id,
        title: f.title,
        content: f.content,
        rating: f.rating,
        difficulty: f.difficulty,
        result: f.result,
        isAnonymous: f.isAnonymous,
      },
    });
    created += 1;
  }

  console.log(`✅ Seeded ${created} sample feedback entries (demo content — real students will add their own).\n`);
}

async function main() {
  const { student } = await seedUsers();
  await seedCompaniesDrivesAndMaterial();
  await seedPlacementRecordsFromKaggle();
  await seedQuizzes();
  await seedFeedback(student.id);
}

main()
  .catch((e) => {
    console.error("Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
