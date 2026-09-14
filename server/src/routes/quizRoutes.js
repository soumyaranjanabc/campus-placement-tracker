const express = require("express");
const { requireAuth, requireRole } = require("../middleware/auth");
const { list, getOne, submitAttempt, myAttempts, create, update, remove } = require("../controllers/quizController");

const router = express.Router();

router.use(requireAuth);

// Specific routes before /:id so they aren't swallowed as an id param
router.get("/attempts/mine", myAttempts);
router.get("/", list);
router.post("/", requireRole("ADMIN"), create);
router.get("/:id", getOne);
router.put("/:id", requireRole("ADMIN"), update);
router.delete("/:id", requireRole("ADMIN"), remove);
router.post("/:id/attempt", submitAttempt);

module.exports = router;
