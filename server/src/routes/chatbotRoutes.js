const express = require("express");
const { requireAuth } = require("../middleware/auth");
const { message, suggestions } = require("../controllers/chatbotController");

const router = express.Router();

router.use(requireAuth);

router.get("/suggestions", suggestions);
router.post("/message", message);

module.exports = router;
