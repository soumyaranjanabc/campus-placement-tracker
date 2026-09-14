// A few sample interview-experience posts so the Feedback page isn't empty
// on first run. These are illustrative demo content (attributed to the demo
// student account), not real submissions — real students will add their own
// from /feedback once the app is live.

const FEEDBACK_SEED = [
  {
    companyName: "TCS",
    title: "TCS NQT + 2 interview rounds — smooth process",
    content:
      "The NQT had aptitude, verbal and coding sections — coding was easier than expected (2 basic DSA problems). " +
      "Technical interview focused on my resume projects and basic OOP concepts. HR round was mostly about relocation " +
      "and availability. Overall a well-organized, predictable process if you practice aptitude and basic coding.",
    rating: 4,
    difficulty: "EASY",
    result: "SELECTED",
    isAnonymous: false,
  },
  {
    companyName: "Amazon",
    title: "SDE Intern — 2 online rounds + 2 interviews, DSA-heavy",
    content:
      "Online assessment had 2 DSA problems (medium difficulty, arrays and trees) plus work-style questions. " +
      "Interviews were entirely DSA + one Leadership Principles behavioral question each round — 'Tell me about a time " +
      "you disagreed with a teammate' type questions. Make sure you have specific STAR-format stories ready, not just DSA prep.",
    rating: 5,
    difficulty: "HARD",
    result: "SELECTED",
    isAnonymous: false,
  },
  {
    companyName: "Infosys",
    title: "InfyTQ certification + HR round",
    content:
      "Straightforward process — clear the InfyTQ exam (basic programming, DBMS, OS questions), then a short HR " +
      "discussion about the offer letter and joining preferences. Not much technical depth expected beyond fundamentals.",
    rating: 4,
    difficulty: "EASY",
    result: "SELECTED",
    isAnonymous: true,
  },
];

module.exports = FEEDBACK_SEED;
