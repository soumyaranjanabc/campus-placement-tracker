const prisma = require("../config/prisma");
const { computeReadinessScore } = require("../services/readiness");

// GET /api/quizzes?companyId=
async function list(req, res) {
  const { companyId } = req.query;
  const quizzes = await prisma.quiz.findMany({
    where: companyId ? { companyId } : {},
    orderBy: { createdAt: "desc" },
    include: { company: { select: { id: true, name: true, logoEmoji: true } }, _count: { select: { questions: true } } },
  });
  res.json({ quizzes });
}

// GET /api/quizzes/:id  (students get questions without answers; admins get full data for editing)
async function getOne(req, res) {
  const quiz = await prisma.quiz.findUnique({
    where: { id: req.params.id },
    include: {
      company: { select: { id: true, name: true, logoEmoji: true } },
      questions: { orderBy: { order: "asc" } },
    },
  });
  if (!quiz) return res.status(404).json({ message: "Quiz not found." });

  if (req.user.role === "ADMIN") {
    return res.json({ quiz });
  }

  const safeQuestions = quiz.questions.map((q) => ({ id: q.id, prompt: q.prompt, options: q.options }));
  res.json({ quiz: { ...quiz, questions: safeQuestions } });
}

// POST /api/quizzes/:id/attempt  { answers: [{ questionId, selectedIndex }] }
async function submitAttempt(req, res) {
  const quiz = await prisma.quiz.findUnique({
    where: { id: req.params.id },
    include: { questions: true },
  });
  if (!quiz) return res.status(404).json({ message: "Quiz not found." });

  const { answers } = req.body;
  if (!Array.isArray(answers)) {
    return res.status(400).json({ message: "Answers must be an array." });
  }

  const answerByQuestion = Object.fromEntries(answers.map((a) => [a.questionId, a.selectedIndex]));

  let score = 0;
  const results = quiz.questions.map((q) => {
    const selectedIndex = answerByQuestion[q.id] ?? null;
    const correct = selectedIndex === q.correctOptionIndex;
    if (correct) score += 1;
    return {
      questionId: q.id,
      prompt: q.prompt,
      options: q.options,
      selectedIndex,
      correctOptionIndex: q.correctOptionIndex,
      correct,
      explanation: q.explanation,
    };
  });

  const totalQuestions = quiz.questions.length;
  const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

  await prisma.quizAttempt.create({
    data: {
      userId: req.user.id,
      quizId: quiz.id,
      score,
      totalQuestions,
      percentage,
      answers: results.map((r) => ({ questionId: r.questionId, selectedIndex: r.selectedIndex, correct: r.correct })),
    },
  });

  // Recompute quizAverageScore = average of the most recent attempt per quiz
  const allAttempts = await prisma.quizAttempt.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: "desc" },
  });
  const latestPerQuiz = {};
  for (const a of allAttempts) {
    if (!(a.quizId in latestPerQuiz)) latestPerQuiz[a.quizId] = a.percentage;
  }
  const percentages = Object.values(latestPerQuiz);
  const quizAverageScore = percentages.length
    ? Math.round(percentages.reduce((a, b) => a + b, 0) / percentages.length)
    : null;

  const updatedUser = await prisma.user.update({
    where: { id: req.user.id },
    data: { quizAverageScore },
  });

  res.json({
    score,
    totalQuestions,
    percentage,
    results,
    readinessScore: computeReadinessScore(updatedUser),
  });
}

// GET /api/quizzes/attempts/mine
async function myAttempts(req, res) {
  const attempts = await prisma.quizAttempt.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: "desc" },
    include: { quiz: { include: { company: { select: { id: true, name: true, logoEmoji: true } } } } },
  });
  res.json({ attempts });
}

// POST /api/quizzes (admin)  { companyId, title, description, difficulty, durationMinutes, questions: [{prompt, options, correctOptionIndex, explanation}] }
async function create(req, res) {
  const { companyId, title, description, difficulty, durationMinutes, questions } = req.body;

  if (!title?.trim() || !Array.isArray(questions) || questions.length === 0) {
    return res.status(400).json({ message: "Title and at least one question are required." });
  }

  for (const q of questions) {
    if (!q.prompt?.trim() || !Array.isArray(q.options) || q.options.length < 2) {
      return res.status(400).json({ message: "Each question needs a prompt and at least 2 options." });
    }
    if (q.correctOptionIndex == null || q.correctOptionIndex < 0 || q.correctOptionIndex >= q.options.length) {
      return res.status(400).json({ message: "Each question needs a valid correctOptionIndex." });
    }
  }

  const quiz = await prisma.quiz.create({
    data: {
      companyId: companyId || null,
      title: title.trim(),
      description,
      difficulty: difficulty || "MEDIUM",
      durationMinutes: durationMinutes ? Number(durationMinutes) : null,
      questions: {
        create: questions.map((q, i) => ({
          prompt: q.prompt.trim(),
          options: q.options,
          correctOptionIndex: Number(q.correctOptionIndex),
          explanation: q.explanation || null,
          order: i,
        })),
      },
    },
    include: { questions: true, company: true },
  });

  res.status(201).json({ quiz });
}

// PUT /api/quizzes/:id (admin) — replaces title/meta and, if provided, all questions
async function update(req, res) {
  const existing = await prisma.quiz.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ message: "Quiz not found." });

  const { companyId, title, description, difficulty, durationMinutes, questions } = req.body;

  if (Array.isArray(questions)) {
    for (const q of questions) {
      if (!q.prompt?.trim() || !Array.isArray(q.options) || q.options.length < 2) {
        return res.status(400).json({ message: "Each question needs a prompt and at least 2 options." });
      }
      if (q.correctOptionIndex == null || q.correctOptionIndex < 0 || q.correctOptionIndex >= q.options.length) {
        return res.status(400).json({ message: "Each question needs a valid correctOptionIndex." });
      }
    }
    await prisma.question.deleteMany({ where: { quizId: req.params.id } });
  }

  const quiz = await prisma.quiz.update({
    where: { id: req.params.id },
    data: {
      ...(companyId !== undefined ? { companyId: companyId || null } : {}),
      ...(title !== undefined ? { title: title.trim() } : {}),
      ...(description !== undefined ? { description } : {}),
      ...(difficulty !== undefined ? { difficulty } : {}),
      ...(durationMinutes !== undefined ? { durationMinutes: durationMinutes ? Number(durationMinutes) : null } : {}),
      ...(Array.isArray(questions)
        ? {
            questions: {
              create: questions.map((q, i) => ({
                prompt: q.prompt.trim(),
                options: q.options,
                correctOptionIndex: Number(q.correctOptionIndex),
                explanation: q.explanation || null,
                order: i,
              })),
            },
          }
        : {}),
    },
    include: { questions: true, company: true },
  });

  res.json({ quiz });
}

// DELETE /api/quizzes/:id (admin)
async function remove(req, res) {
  const existing = await prisma.quiz.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ message: "Quiz not found." });
  await prisma.quiz.delete({ where: { id: req.params.id } });
  res.json({ message: "Quiz deleted." });
}

module.exports = { list, getOne, submitAttempt, myAttempts, create, update, remove };
