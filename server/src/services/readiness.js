/**
 * Blends the user's latest resume score and quiz average into a single
 * Readiness Ring number. If both exist, resume counts more heavily (it's a
 * more complete signal); if only one exists, that one is used as-is.
 */
function computeReadinessScore(user) {
  const { latestResumeScore, quizAverageScore } = user;

  if (latestResumeScore != null && quizAverageScore != null) {
    return Math.round(latestResumeScore * 0.6 + quizAverageScore * 0.4);
  }
  if (latestResumeScore != null) return latestResumeScore;
  if (quizAverageScore != null) return quizAverageScore;
  return 0;
}

module.exports = { computeReadinessScore };
