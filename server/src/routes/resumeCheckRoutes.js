const express = require("express");
const multer = require("multer");
const { requireAuth } = require("../middleware/auth");
const {
  listCompanies,
  analyzeText,
  analyzeUpload,
  analyzeSavedResume,
  history,
} = require("../controllers/resumeCheckController");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Only PDF files are supported."));
    }
    cb(null, true);
  },
});

router.use(requireAuth);

router.get("/companies", listCompanies);
router.get("/history", history);
router.post("/text", analyzeText);
router.post("/upload", upload.single("file"), analyzeUpload);
router.post("/resume/:resumeId", analyzeSavedResume);

module.exports = router;
