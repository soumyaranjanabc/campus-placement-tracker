const { respond } = require("../services/chatbotEngine");

const STARTER_SUGGESTIONS = [
  "Upcoming drives",
  "My readiness score",
  "Eligibility for Amazon",
  "Study material for TCS",
  "What is ATS?",
];

// POST /api/chatbot/message  { message }
async function message(req, res) {
  try {
    const { message: text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Please type a message." });
    }

    const result = await respond(req.user.id, text.trim());
    res.json(result);
  } catch (err) {
    console.error("chatbot message error:", err);
    res.status(500).json({ reply: "Something went wrong on my end — please try again." });
  }
}

// GET /api/chatbot/suggestions
function suggestions(req, res) {
  res.json({ suggestions: STARTER_SUGGESTIONS });
}

module.exports = { message, suggestions };
