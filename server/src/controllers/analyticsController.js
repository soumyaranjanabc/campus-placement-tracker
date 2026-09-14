const { computePlacementAnalytics } = require("../services/placementAnalytics");

// GET /api/analytics/placement-stats
async function placementStats(req, res) {
  try {
    const stats = await computePlacementAnalytics();
    res.json({ stats });
  } catch (err) {
    console.error("placementStats error:", err);
    res.status(500).json({ message: "Couldn't load placement analytics." });
  }
}

module.exports = { placementStats };
