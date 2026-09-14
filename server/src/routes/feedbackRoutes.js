const express = require("express");
const { requireAuth } = require("../middleware/auth");
const { list, mine, create, update, remove } = require("../controllers/feedbackController");

const router = express.Router();

router.use(requireAuth);

router.get("/mine", mine);
router.get("/", list);
router.post("/", create);
router.put("/:id", update);
router.delete("/:id", remove);

module.exports = router;
