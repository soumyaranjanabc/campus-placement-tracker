require("dotenv").config();
const app = require("./app");
const prisma = require("./config/prisma");

const PORT = process.env.PORT || 5001;

async function connectWithRetry(maxAttempts = 5, delayMs = 2000) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await prisma.$connect();
      console.log("✅ Database connection OK");
      return;
    } catch (err) {
      const isLastAttempt = attempt === maxAttempts;
      console.error(`⚠️  Database connection attempt ${attempt}/${maxAttempts} failed.`);

      if (isLastAttempt) {
        // Fail fast with a clear, actionable message instead of letting
        // every request crash later with a cryptic Prisma stack trace
        // buried in a route handler - this is almost always an unfilled-in
        // DATABASE_URL, not a transient blip (those get caught by the
        // retries above).
        console.error("\n❌ Could not connect to the database after several tries.\n");
        console.error("   Check server/.env - DATABASE_URL is likely still the");
        console.error("   placeholder value from .env.example (e.g. contains");
        console.error("   'YOUR-NEON-HOST'), or your real Neon project is paused.");
        console.error("\n   Copy your real connection string from the Neon");
        console.error("   dashboard -> your project -> Connection Details ->");
        console.error("   'Pooled connection', and make sure it ends with");
        console.error("   ?sslmode=require\n");
        process.exit(1);
      }

      // Neon's free tier autosuspends and can take a couple seconds to wake
      // up on the first query after being idle - a short retry loop covers
      // that gracefully instead of crashing on what's actually a non-issue.
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

async function start() {
  await connectWithRetry();

  app.listen(PORT, () => {
    console.log(`🚀 Campus Placement Tracker API running on http://localhost:${PORT}`);
    console.log(`   Health check: http://localhost:${PORT}/api/health`);
  });
}

start();
