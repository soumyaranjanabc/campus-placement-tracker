const express = require("express");
const { requireAuth, requireRole } = require("../middleware/auth");
const { list, mine, getOne, create, update, remove, track } = require("../controllers/placementDriveController");

const router = express.Router();

router.use(requireAuth);

// Specific routes before /:id so they aren't swallowed as an id param
router.get("/mine", mine);
router.get("/", list);
router.post("/", requireRole("ADMIN"), create);
router.get("/:id", getOne);
router.put("/:id", requireRole("ADMIN"), update);
router.delete("/:id", requireRole("ADMIN"), remove);
router.post("/:id/track", track);

module.exports = router;
