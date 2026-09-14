const nodemailer = require("nodemailer");

const isMock = String(process.env.MOCK_EMAIL).toLowerCase() === "true";

let transporter = null;

function getTransporter() {
  if (isMock) return null;
  if (transporter) return transporter;

  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });

  return transporter;
}

/**
 * Sends the OTP verification email to a college email address.
 * Falls back to console logging when MOCK_EMAIL=true so you can develop
 * locally before wiring up a real Gmail App Password.
 */
async function sendOtpEmail({ to, otp, purpose }) {
  const subjectMap = {
    REGISTER: "Verify your Campus Placement Tracker account",
    LOGIN: "Your Campus Placement Tracker login code",
    RESET_PASSWORD: "Reset your Campus Placement Tracker password",
  };

  const subject = subjectMap[purpose] || "Your verification code";

  if (isMock) {
    console.log("\n================ MOCK EMAIL ================");
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`OTP CODE: ${otp}`);
    console.log("=============================================\n");
    return { mocked: true };
  }

  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background:#0B0F19; color:#E8EAF2; border-radius:16px;">
      <h2 style="margin-bottom: 8px; color:#5B6EF5;">Campus Placement Tracker</h2>
      <p style="font-size: 15px; color:#B8BDCC;">Use the code below to verify your college email address. This code expires in ${process.env.OTP_EXPIRY_MINUTES || 10} minutes.</p>
      <div style="font-size: 32px; letter-spacing: 8px; font-weight: 700; text-align:center; padding: 20px; margin: 20px 0; background: rgba(255,255,255,0.08); border-radius: 12px; color:#35D6A6;">
        ${otp}
      </div>
      <p style="font-size: 13px; color:#7A8092;">If you didn't request this code, you can safely ignore this email.</p>
    </div>
  `;

  const mailer = getTransporter();
  await mailer.sendMail({
    from: `"Campus Placement Tracker" <${process.env.GMAIL_USER}>`,
    to,
    subject,
    html,
  });

  return { mocked: false };
}

module.exports = { sendOtpEmail };
