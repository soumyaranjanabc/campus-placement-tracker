const prisma = require("../config/prisma");
const FAQ = require("../data/chatbotFaq");
const { computeReadinessScore } = require("./readiness");

function normalize(text) {
  return (text || "").toLowerCase().replace(/[^\w\s]/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Finds a company mentioned in the message by substring match against known
 * company names. Prefers the longest matching name to avoid short names
 * (e.g. "IBM") shadowing a more specific one, and skips very short names
 * (<3 chars) to avoid accidental matches inside unrelated words.
 */
async function findCompanyInMessage(normalizedMessage) {
  const companies = await prisma.company.findMany({ select: { id: true, name: true, logoEmoji: true, minCgpa: true } });
  const matches = companies
    .filter((c) => c.name.length >= 3 && normalizedMessage.includes(c.name.toLowerCase()))
    .sort((a, b) => b.name.length - a.name.length);
  return matches[0] || null;
}

function formatDate(d) {
  if (!d) return "TBA";
  return new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

// ---------- Intent handlers ----------

async function handleGreeting() {
  return {
    reply: "Hey! I'm your placement assistant. I can help with upcoming drives, eligibility, deadlines, study material, quizzes, your readiness score, and general questions about how this platform works. What do you need?",
    quickReplies: ["Upcoming drives", "My readiness score", "Study material for TCS", "What is ATS?"],
  };
}

async function handleHelp() {
  return {
    reply:
      "Here's what I can help with:\n" +
      "• \"Upcoming drives\" — see what's hiring soon\n" +
      "• \"Eligibility for Amazon\" — CGPA and branch requirements\n" +
      "• \"Deadline for TCS\" — when applications close\n" +
      "• \"Study material for Google\" — prep resources\n" +
      "• \"Quiz me on Infosys\" — find a relevant quiz\n" +
      "• \"My readiness score\" — your resume + quiz blend\n" +
      "• \"My applications\" — your tracked drive statuses\n" +
      "• General questions like \"What is ATS?\" or \"How does OTP work?\"",
    quickReplies: ["Upcoming drives", "My applications", "My readiness score"],
  };
}

async function handleUpcomingDrives() {
  const drives = await prisma.placementDrive.findMany({
    where: { status: { in: ["UPCOMING", "ONGOING"] } },
    orderBy: { driveDate: "asc" },
    take: 5,
    include: { company: true },
  });

  if (drives.length === 0) {
    return { reply: "There are no upcoming or ongoing drives listed right now — check back soon, or ask your placement cell." };
  }

  const lines = drives.map(
    (d) =>
      `${d.company.logoEmoji} ${d.company.name} — ${d.role}${d.ctcLpa ? ` (₹${d.ctcLpa} LPA)` : ""}, drive on ${formatDate(d.driveDate)}, apply by ${formatDate(d.applicationDeadline)}`
  );

  return {
    reply: `Here are the next ${drives.length} drives:\n\n${lines.join("\n")}\n\nWant details or eligibility for any of these? Just ask, e.g. "eligibility for ${drives[0].company.name}".`,
    quickReplies: drives.slice(0, 3).map((d) => `Eligibility for ${d.company.name}`),
  };
}

async function handleEligibility(company) {
  if (!company) {
    return {
      reply: "Which company do you want eligibility info for? For example, try \"eligibility for TCS\".",
    };
  }

  const drives = await prisma.placementDrive.findMany({
    where: { companyId: company.id },
    orderBy: { driveDate: "asc" },
  });

  if (drives.length === 0) {
    return { reply: `${company.logoEmoji} ${company.name} doesn't have any listed drives right now, but the general minimum CGPA on file is ${company.minCgpa ?? "not set"}.` };
  }

  const lines = drives.map(
    (d) => `${d.role}: min CGPA ${d.minCgpa ?? "—"}, branches: ${d.eligibleBranches?.length ? d.eligibleBranches.join(", ") : "not specified"} (${d.status})`
  );

  return {
    reply: `${company.logoEmoji} ${company.name} eligibility:\n\n${lines.join("\n")}`,
    quickReplies: [`Deadline for ${company.name}`, `Study material for ${company.name}`],
  };
}

async function handleDeadline(company) {
  if (!company) {
    const nearest = await prisma.placementDrive.findMany({
      where: { status: "UPCOMING", applicationDeadline: { not: null } },
      orderBy: { applicationDeadline: "asc" },
      take: 3,
      include: { company: true },
    });
    if (nearest.length === 0) {
      return { reply: "I don't see any upcoming application deadlines right now. Ask me about a specific company, e.g. \"deadline for Amazon\"." };
    }
    const lines = nearest.map((d) => `${d.company.logoEmoji} ${d.company.name} (${d.role}): apply by ${formatDate(d.applicationDeadline)}`);
    return { reply: `Nearest deadlines:\n\n${lines.join("\n")}` };
  }

  const drives = await prisma.placementDrive.findMany({
    where: { companyId: company.id },
    orderBy: { applicationDeadline: "asc" },
  });

  if (drives.length === 0) {
    return { reply: `No drives listed for ${company.name} yet.` };
  }

  const lines = drives.map((d) => `${d.role}: apply by ${formatDate(d.applicationDeadline)} (drive on ${formatDate(d.driveDate)}, status: ${d.status})`);
  return { reply: `${company.logoEmoji} ${company.name} deadlines:\n\n${lines.join("\n")}` };
}

async function handleStudyMaterial(company) {
  const materials = await prisma.studyMaterial.findMany({
    where: company ? { companyId: company.id } : {},
    orderBy: { createdAt: "desc" },
    take: 5,
    include: { company: true },
  });

  if (materials.length === 0) {
    return {
      reply: company
        ? `No study material found for ${company.name} yet — check /study-material for the full list.`
        : "I couldn't find matching study material — browse the full list at /study-material.",
    };
  }

  const lines = materials.map((m) => `• ${m.title} (${m.type}) — ${m.url}`);
  return {
    reply: `${company ? `${company.logoEmoji} ${company.name} study material:` : "Here's some study material:"}\n\n${lines.join("\n")}`,
    quickReplies: company ? [`Quiz me on ${company.name}`] : [],
  };
}

async function handleQuiz(company) {
  const quizzes = await prisma.quiz.findMany({
    where: company ? { companyId: company.id } : {},
    include: { company: true, _count: { select: { questions: true } } },
    take: 5,
  });

  if (quizzes.length === 0) {
    return {
      reply: company ? `No quiz for ${company.name} yet — check /quizzes for what's available.` : "Check /quizzes to see all available practice quizzes.",
    };
  }

  const lines = quizzes.map((q) => `• ${q.title} — ${q._count.questions} questions (${q.difficulty})`);
  return { reply: `${company ? `${company.logoEmoji} ${company.name} quizzes:` : "Available quizzes:"}\n\n${lines.join("\n")}\n\nHead to /quizzes to take one.` };
}

async function handleReadiness(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return { reply: "I couldn't find your profile — try refreshing the page." };

  const readiness = computeReadinessScore(user);

  if (user.latestResumeScore == null && user.quizAverageScore == null) {
    return {
      reply: "You don't have a readiness score yet — run a resume check or take a quiz to get started!",
      quickReplies: ["Upcoming drives"],
    };
  }

  const parts = [];
  if (user.latestResumeScore != null) parts.push(`resume score ${user.latestResumeScore}%`);
  if (user.quizAverageScore != null) parts.push(`quiz average ${user.quizAverageScore}%`);

  return { reply: `Your Readiness Ring is at ${readiness}% (${parts.join(", ")}).` };
}

async function handleMyApplications(userId) {
  const applications = await prisma.application.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    take: 8,
    include: { drive: { include: { company: true } } },
  });

  if (applications.length === 0) {
    return { reply: "You haven't tracked any drives yet — head to /placement-tracker to browse and start tracking.", quickReplies: ["Upcoming drives"] };
  }

  const lines = applications.map((a) => `${a.drive.company.logoEmoji} ${a.drive.company.name} (${a.drive.role}): ${a.status}`);
  return { reply: `Your tracked applications:\n\n${lines.join("\n")}` };
}

async function handleFeedback(company) {
  const feedback = await prisma.feedback.findMany({
    where: company ? { companyId: company.id } : {},
    orderBy: { createdAt: "desc" },
    take: 3,
    include: { company: true },
  });

  if (feedback.length === 0) {
    return {
      reply: company ? `No feedback posted for ${company.name} yet — be the first at /feedback!` : "No feedback posted yet — check /feedback to see or share interview experiences.",
    };
  }

  const lines = feedback.map((f) => `• "${f.title}" — ${f.company.name}, rated ${f.rating}/5, result: ${f.result}`);
  return { reply: `${company ? `Recent feedback for ${company.name}:` : "Recent feedback:"}\n\n${lines.join("\n")}\n\nRead the full posts at /feedback.` };
}

function matchFaq(normalizedMessage) {
  let best = null;
  let bestScore = 0;

  for (const entry of FAQ) {
    const score = entry.keywords.reduce((acc, kw) => (normalizedMessage.includes(kw) ? acc + 1 : acc), 0);
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }

  return bestScore > 0 ? best : null;
}

// ---------- Intent router ----------

const INTENT_PATTERNS = [
  { intent: "GREETING", pattern: /\b(hi|hello|hey|good morning|good evening)\b/ },
  { intent: "HELP", pattern: /\b(help|what can you do|options|commands)\b/ },
  { intent: "UPCOMING_DRIVES", pattern: /\b(upcoming|new drives|which compan(y|ies)|hiring now|latest drives|current drives)\b/ },
  { intent: "ELIGIBILITY", pattern: /\belig/ },
  { intent: "DEADLINE", pattern: /\b(deadline|last date|apply by|closing date)\b/ },
  { intent: "STUDY_MATERIAL", pattern: /\b(study material|prepare|preparation|resources|how (do|to) i study)\b/ },
  { intent: "QUIZ", pattern: /\bquiz/ },
  { intent: "READINESS", pattern: /\b(readiness|resume score|how ready|ats score)\b/ },
  { intent: "MY_APPLICATIONS", pattern: /\b(my application|my tracker|status of my|where do i stand|my status)\b/ },
  { intent: "FEEDBACK", pattern: /\b(feedback|interview experience)\b/ },
  { intent: "THANKS", pattern: /\b(thanks|thank you|thx)\b/ },
];

async function respond(userId, message) {
  const normalized = normalize(message);
  if (!normalized) {
    return { reply: "I didn't catch that — could you type your question?" };
  }

  let matchedIntent = null;
  for (const { intent, pattern } of INTENT_PATTERNS) {
    if (pattern.test(normalized)) {
      matchedIntent = intent;
      break;
    }
  }

  if (matchedIntent === "THANKS") {
    return { reply: "You're welcome! Good luck with your placements 🎓" };
  }

  const company = await findCompanyInMessage(normalized);

  switch (matchedIntent) {
    case "GREETING":
      return handleGreeting();
    case "HELP":
      return handleHelp();
    case "UPCOMING_DRIVES":
      return handleUpcomingDrives();
    case "ELIGIBILITY":
      return handleEligibility(company);
    case "DEADLINE":
      return handleDeadline(company);
    case "STUDY_MATERIAL":
      return handleStudyMaterial(company);
    case "QUIZ":
      return handleQuiz(company);
    case "READINESS":
      return handleReadiness(userId);
    case "MY_APPLICATIONS":
      return handleMyApplications(userId);
    case "FEEDBACK":
      return handleFeedback(company);
    default:
      break;
  }

  // No primary intent matched — if a company was mentioned on its own,
  // assume they want an overview of that company.
  if (company) {
    return {
      reply: `Here's what I have on ${company.logoEmoji} ${company.name}. What would you like — eligibility, deadlines, study material, or a quiz?`,
      quickReplies: [`Eligibility for ${company.name}`, `Deadline for ${company.name}`, `Study material for ${company.name}`, `Quiz me on ${company.name}`],
    };
  }

  const faqMatch = matchFaq(normalized);
  if (faqMatch) {
    return { reply: faqMatch.answer };
  }

  return {
    reply:
      "I'm not sure about that one. I can help with upcoming drives, eligibility, deadlines, study material, quizzes, your readiness score, your tracked applications, or general questions about how this platform works. Try asking one of those!",
    quickReplies: ["Upcoming drives", "My readiness score", "What can you help with?"],
  };
}

module.exports = { respond };
