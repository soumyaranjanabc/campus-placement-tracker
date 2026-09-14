const bcrypt = require("bcryptjs");
const prisma = require("../config/prisma");
const { issueOtp, verifyOtp } = require("../services/otpService");
const { isAllowedCollegeEmail } = require("../utils/emailDomain");
const { signToken } = require("../utils/jwt");
const { computeReadinessScore } = require("../services/readiness");

const PASSWORD_MIN_LENGTH = 8;

// POST /api/auth/register
async function register(req, res) {
  try {
    const { name, email, password, branch, graduationYear } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, college email and password are required." });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    if (!isAllowedCollegeEmail(normalizedEmail)) {
      return res.status(400).json({
        message: "Please register using your official college email address.",
      });
    }

    if (password.length < PASSWORD_MIN_LENGTH) {
      return res.status(400).json({
        message: `Password must be at least ${PASSWORD_MIN_LENGTH} characters long.`,
      });
    }

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    if (existing && existing.isVerified) {
      return res.status(409).json({ message: "An account with this email already exists. Please log in." });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    if (existing && !existing.isVerified) {
      // Re-registration attempt before verifying: update details & resend OTP
      await prisma.user.update({
        where: { email: normalizedEmail },
        data: { name, passwordHash, branch, graduationYear: graduationYear ? Number(graduationYear) : null },
      });
    } else {
      await prisma.user.create({
        data: {
          name,
          email: normalizedEmail,
          passwordHash,
          branch,
          graduationYear: graduationYear ? Number(graduationYear) : null,
        },
      });
    }

    await issueOtp({ email: normalizedEmail, purpose: "REGISTER" });

    return res.status(201).json({
      message: "OTP sent to your college email. Please verify to activate your account.",
      email: normalizedEmail,
    });
  } catch (err) {
    console.error("register error:", err);
    return res.status(500).json({ message: "Something went wrong while registering. Please try again." });
  }
}

// POST /api/auth/verify-otp
async function verifyOtpHandler(req, res) {
  try {
    const { email, code, purpose = "REGISTER" } = req.body;

    if (!email || !code) {
      return res.status(400).json({ message: "Email and OTP code are required." });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const result = await verifyOtp({ email: normalizedEmail, purpose, code: String(code).trim() });

    if (!result.valid) {
      return res.status(400).json({ message: result.reason });
    }

    const user = await prisma.user.update({
      where: { email: normalizedEmail },
      data: { isVerified: true },
    });

    const token = signToken(user);

    return res.json({
      message: "Email verified successfully.",
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error("verifyOtp error:", err);
    return res.status(500).json({ message: "Something went wrong while verifying your code." });
  }
}

// POST /api/auth/resend-otp
async function resendOtp(req, res) {
  try {
    const { email, purpose = "REGISTER" } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required." });

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    if (!user) {
      return res.status(404).json({ message: "No account found with this email." });
    }

    await issueOtp({ email: normalizedEmail, purpose });

    return res.json({ message: "A new OTP has been sent to your college email." });
  } catch (err) {
    console.error("resendOtp error:", err);
    return res.status(500).json({ message: "Something went wrong while resending the OTP." });
  }
}

// POST /api/auth/login
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    if (!user.isVerified) {
      // Give them a fresh OTP so they can immediately verify
      await issueOtp({ email: normalizedEmail, purpose: "REGISTER" });
      return res.status(403).json({
        message: "Your email isn't verified yet. We've sent a new OTP to your inbox.",
        requiresVerification: true,
        email: normalizedEmail,
      });
    }

    const token = signToken(user);

    return res.json({
      message: "Logged in successfully.",
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error("login error:", err);
    return res.status(500).json({ message: "Something went wrong while logging in." });
  }
}

// GET /api/auth/me
async function me(req, res) {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ message: "User not found." });
    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    console.error("me error:", err);
    return res.status(500).json({ message: "Something went wrong." });
  }
}

function sanitizeUser(user) {
  const { passwordHash, ...safe } = user;
  return { ...safe, readinessScore: computeReadinessScore(user) };
}

module.exports = { register, verifyOtpHandler, resendOtp, login, me };
