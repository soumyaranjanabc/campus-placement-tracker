const express = require("express");
const { requireAuth } = require("../middleware/auth");
const { list, create, getOne, update, remove, downloadPdf } = require("../controllers/resumeController");

const router = express.Router();

router.use(requireAuth);

router.get("/", list);
router.post("/", create);
router.get("/:id", getOne);
router.put("/:id", update);
router.delete("/:id", remove);
router.get("/:id/pdf", downloadPdf);

module.exports = router;
