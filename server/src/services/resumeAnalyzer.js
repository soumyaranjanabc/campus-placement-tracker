const STRONG_VERBS = [
  "developed", "built", "designed", "implemented", "led", "managed", "optimized",
  "reduced", "increased", "launched", "architected", "automated", "improved",
  "created", "engineered", "deployed", "streamlined", "spearheaded", "delivered",
  "achieved", "organized", "mentored", "analyzed", "resolved", "migrated",
];

const WEAK_PHRASES = [
  "responsible for", "worked on", "helped with", "duties included", "tasked with",
];

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const BULLET_LINE_REGEX = /^[-•*]\s+|^\d+[.)]\s+/;

function getBulletLines(lines) {
  return lines.filter((l) => BULLET_LINE_REGEX.test(l));
}

/**
 * Detects a phone number by looking for digit-heavy sequences and stripping
 * separators, rather than a single rigid pattern — this handles Indian
 * "98765 43210" style spacing, dashes, parens, and +country codes alike.
 */
function hasPhoneNumber(text) {
  const candidates = text.match(/(\+?\d[\d\s\-().]{7,}\d)/g) || [];
  return candidates.some((m) => m.replace(/\D/g, "").length >= 10);
}

function scoreContactInfo(text, issues) {
  let score = 0;
  const hasEmail = EMAIL_REGEX.test(text);
  const hasPhone = hasPhoneNumber(text);
  const hasLinkedIn = /linkedin\.com/i.test(text);

  if (hasEmail) score += 5;
  else issues.push({ level: "error", message: "No email address found — recruiters and ATS systems need a way to reach you." });

  if (hasPhone) score += 4;
  else issues.push({ level: "warning", message: "No phone number detected. Consider adding one near the top." });

  if (hasLinkedIn) score += 1;

  return { score, max: 10 };
}

function scoreSections(text, issues) {
  const checks = [
    { key: "summary", label: "Summary/Objective", pattern: /summary|objective|profile/i, weight: 4 },
    { key: "education", label: "Education", pattern: /education/i, weight: 4 },
    { key: "skills", label: "Skills", pattern: /skills/i, weight: 4 },
    { key: "experience", label: "Experience", pattern: /experience|internship|work history/i, weight: 4 },
    { key: "projects", label: "Projects", pattern: /projects?/i, weight: 4 },
  ];

  let score = 0;
  checks.forEach((c) => {
    if (c.pattern.test(text)) score += c.weight;
    else issues.push({ level: "warning", message: `Add a clear "${c.label}" section — ATS systems look for standard headings.` });
  });

  return { score, max: 20 };
}

function scoreQuantifiableImpact(bulletLines, allText, issues) {
  let score = 0;

  if (bulletLines.length > 0) {
    const quantBullets = bulletLines.filter((l) => /\d/.test(l));
    const ratio = quantBullets.length / bulletLines.length;
    score = Math.round(ratio * 15);
  } else {
    const numberMatches = allText.match(/\d+(\.\d+)?%?/g) || [];
    score = Math.min(15, numberMatches.length * 2);
  }

  if (score < 8) {
    issues.push({
      level: "warning",
      message: 'Add measurable outcomes to your bullet points (e.g. "reduced load time by 30%", "led a team of 4").',
    });
  }

  return { score, max: 15 };
}

function scoreActionVerbs(bulletLines, issues) {
  if (bulletLines.length === 0) return { score: 0, max: 15 };

  let strongCount = 0;
  let weakCount = 0;

  bulletLines.forEach((line) => {
    const lower = line.toLowerCase();
    if (STRONG_VERBS.some((v) => lower.includes(v))) strongCount += 1;
    if (WEAK_PHRASES.some((p) => lower.includes(p))) weakCount += 1;
  });

  let score = Math.round(Math.min(1, strongCount / bulletLines.length) * 15) - Math.min(5, weakCount * 2);
  score = Math.max(0, score);

  if (weakCount > 0) {
    issues.push({
      level: "warning",
      message: 'Replace passive phrases like "responsible for" with strong action verbs (e.g. "led", "built", "optimized").',
    });
  }
  if (strongCount === 0) {
    issues.push({
      level: "error",
      message: "Your bullet points don't start with strong action verbs — one of the most common resume mistakes.",
    });
  }

  return { score, max: 15 };
}

function scoreKeywordMatch(lowerText, targetCompany, issues) {
  if (!targetCompany || !targetCompany.keywords || targetCompany.keywords.length === 0) {
    return { score: 10, max: 20, matchedKeywords: [], missingKeywords: [], company: null };
  }

  const matchedKeywords = [];
  const missingKeywords = [];

  targetCompany.keywords.forEach((k) => {
    if (lowerText.includes(k.toLowerCase())) matchedKeywords.push(k);
    else missingKeywords.push(k);
  });

  const score = Math.round((matchedKeywords.length / targetCompany.keywords.length) * 20);

  if (missingKeywords.length > 0) {
    issues.push({
      level: "info",
      message: `For ${targetCompany.name}, consider weaving in: ${missingKeywords.slice(0, 6).join(", ")}${missingKeywords.length > 6 ? "…" : ""}`,
    });
  }

  return { score, max: 20, matchedKeywords, missingKeywords, company: targetCompany.name };
}

function scoreLength(wordCount, issues) {
  let score;

  if (wordCount >= 350 && wordCount <= 800) {
    score = 10;
  } else if (wordCount < 350) {
    score = Math.round((wordCount / 350) * 10);
    issues.push({ level: "warning", message: "Your resume looks a little short. Add more detail to your experience and projects." });
  } else {
    score = Math.max(0, 10 - Math.round((wordCount - 800) / 100));
    issues.push({ level: "warning", message: "Your resume may be too long for one page. Aim for concise, high-impact bullet points." });
  }

  return { score, max: 10, wordCount };
}

function scoreProfessionalTone(lowerText, issues) {
  const pronounMatches = (lowerText.match(/\b(i|me|my|myself)\b/g) || []).length;
  const score = pronounMatches === 0 ? 10 : Math.max(0, 10 - pronounMatches * 2);

  if (pronounMatches > 0) {
    issues.push({
      level: "info",
      message: 'Avoid first-person pronouns ("I", "my") — resumes are conventionally written without them.',
    });
  }

  return { score, max: 10 };
}

/**
 * Runs a deterministic, rule-based ATS-style analysis over resume text.
 * No external AI calls — fully explainable and free to run.
 */
function analyzeResumeText(rawText, { targetCompany } = {}) {
  const text = (rawText || "").replace(/\r/g, "").trim();
  const lowerText = text.toLowerCase();
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const bulletLines = getBulletLines(lines);
  const wordCount = text.split(/\s+/).filter(Boolean).length;

  const issues = [];

  const breakdown = {
    contactInfo: scoreContactInfo(text, issues),
    sections: scoreSections(text, issues),
    quantifiableImpact: scoreQuantifiableImpact(bulletLines, text, issues),
    actionVerbs: scoreActionVerbs(bulletLines, issues),
    keywordMatch: scoreKeywordMatch(lowerText, targetCompany, issues),
    length: scoreLength(wordCount, issues),
    professionalTone: scoreProfessionalTone(lowerText, issues),
  };

  const totalScore = Object.values(breakdown).reduce((sum, b) => sum + b.score, 0);
  const maxScore = Object.values(breakdown).reduce((sum, b) => sum + b.max, 0);
  const score = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

  if (issues.length === 0) {
    issues.push({ level: "success", message: "Strong resume! No major ATS red flags found." });
  }

  return { score, breakdown, issues, wordCount };
}

module.exports = { analyzeResumeText };
