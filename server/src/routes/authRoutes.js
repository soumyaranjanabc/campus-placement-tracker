const express = require("express");
const rateLimit = require("express-rate-limit");
const { register, verifyOtpHandler, resendOtp, login, me } = require("../controllers/authController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// Prevent brute-forcing OTPs / spamming registration & login
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts. Please try again in a few minutes." },
});

router.post("/register", authLimiter, register);
router.post("/verify-otp", authLimiter, verifyOtpHandler);
router.post("/resend-otp", authLimiter, resendOtp);
router.post("/login", authLimiter, login);
router.get("/me", requireAuth, me);

module.exports = router;
