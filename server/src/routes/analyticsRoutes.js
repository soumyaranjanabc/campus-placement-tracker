const express = require("express");
const { requireAuth } = require("../middleware/auth");
const { placementStats } = require("../controllers/analyticsController");

const router = express.Router();

router.use(requireAuth);
router.get("/placement-stats", placementStats);

module.exports = router;
