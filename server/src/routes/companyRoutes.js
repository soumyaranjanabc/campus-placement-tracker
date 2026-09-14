const express = require("express");
const { requireAuth, requireRole } = require("../middleware/auth");
const { list, getOne, create, update, remove } = require("../controllers/companyController");

const router = express.Router();

router.use(requireAuth);

router.get("/", list);
router.get("/:id", getOne);
router.post("/", requireRole("ADMIN"), create);
router.put("/:id", requireRole("ADMIN"), update);
router.delete("/:id", requireRole("ADMIN"), remove);

module.exports = router;
