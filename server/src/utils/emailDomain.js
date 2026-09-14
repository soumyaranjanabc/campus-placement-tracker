/**
 * Validates the email against ALLOWED_EMAIL_DOMAIN (comma separated list).
 * If ALLOWED_EMAIL_DOMAIN is empty/unset, any domain is allowed (useful
 * for local development/testing before you lock it to your college domain).
 */
function isAllowedCollegeEmail(email) {
  const raw = (process.env.ALLOWED_EMAIL_DOMAIN || "").trim();
  if (!raw) return true;

  const allowedDomains = raw
    .split(",")
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);

  const emailDomain = email.split("@")[1]?.toLowerCase();
  if (!emailDomain) return false;

  return allowedDomains.some((domain) => emailDomain === domain || emailDomain.endsWith(`.${domain}`));
}

module.exports = { isAllowedCollegeEmail };
