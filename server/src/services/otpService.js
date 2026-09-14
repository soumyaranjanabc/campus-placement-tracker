const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const prisma = require("../config/prisma");
const { sendOtpEmail } = require("./mailer");

const OTP_EXPIRY_MINUTES = Number(process.env.OTP_EXPIRY_MINUTES || 10);
const OTP_MAX_ATTEMPTS = Number(process.env.OTP_MAX_ATTEMPTS || 5);

function generateSixDigitCode() {
  // crypto.randomInt is cryptographically stronger than Math.random
  return String(crypto.randomInt(0, 1000000)).padStart(6, "0");
}

/**
 * Creates a new OTP for the given email + purpose, invalidates any older
 * un-consumed OTPs for the same email/purpose, and emails it out.
 */
async function issueOtp({ email, purpose }) {
  const code = generateSixDigitCode();
  const codeHash = await bcrypt.hash(code, 10);
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  // Invalidate previous unconsumed OTPs of the same purpose for this email
  await prisma.otp.updateMany({
    where: { email, purpose, consumed: false },
    data: { consumed: true },
  });

  await prisma.otp.create({
    data: { email, codeHash, purpose, expiresAt },
  });

  await sendOtpEmail({ to: email, otp: code, purpose });

  return { expiresAt };
}

/**
 * Verifies a submitted OTP code against the latest unconsumed record.
 * Returns { valid: boolean, reason?: string }
 */
async function verifyOtp({ email, purpose, code }) {
  const record = await prisma.otp.findFirst({
    where: { email, purpose, consumed: false },
    orderBy: { createdAt: "desc" },
  });

  if (!record) {
    return { valid: false, reason: "No active code found. Please request a new one." };
  }

  if (record.expiresAt < new Date()) {
    return { valid: false, reason: "This code has expired. Please request a new one." };
  }

  if (record.attempts >= OTP_MAX_ATTEMPTS) {
    return { valid: false, reason: "Too many incorrect attempts. Please request a new one." };
  }

  const matches = await bcrypt.compare(code, record.codeHash);

  if (!matches) {
    await prisma.otp.update({
      where: { id: record.id },
      data: { attempts: { increment: 1 } },
    });
    return { valid: false, reason: "Incorrect code. Please try again." };
  }

  await prisma.otp.update({
    where: { id: record.id },
    data: { consumed: true },
  });

  return { valid: true };
}

module.exports = { issueOtp, verifyOtp };
