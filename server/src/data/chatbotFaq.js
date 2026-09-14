// Static FAQ bank used as a fallback when the chatbot can't match a more
// specific, data-backed intent (see chatbotEngine.js). Matching is done by
// simple keyword overlap - no external AI calls, no embeddings, fully free
// to run. Keep `keywords` lowercase and specific enough to avoid false
// matches with the primary intents in chatbotEngine.js.

const FAQ = [
  {
    keywords: ["otp", "verify", "verification", "email code"],
    question: "How does OTP verification work?",
    answer:
      "When you register with your college email, we send a 6-digit code that expires in 10 minutes. " +
      "Enter it on the verification screen to activate your account. If it expires, just hit 'Resend code' " +
      "for a fresh one — your old code becomes invalid automatically.",
  },
  {
    keywords: ["ats", "applicant tracking"],
    question: "What is ATS and why does it matter for my resume?",
    answer:
      "ATS (Applicant Tracking System) is software recruiters use to automatically scan and filter resumes " +
      "before a human ever sees them. Our Resume Checker scores your resume the way an ATS would — checking " +
      "for contact info, standard section headings, action verbs, and relevant keywords — so you can fix " +
      "issues before applying.",
  },
  {
    keywords: ["resume score", "how is my resume scored", "scoring", "breakdown"],
    question: "How is my resume score calculated?",
    answer:
      "Your score out of 100 comes from 7 categories: Contact Info (10pts), Standard Sections (20pts), " +
      "Quantifiable Impact (15pts), Action Verbs (15pts), Keyword Match (20pts), Length (10pts), and " +
      "Professional Tone (10pts). It's fully rule-based — no AI guesswork — so every point is explainable. " +
      "Check the breakdown on your last result at /resume-checker.",
  },
  {
    keywords: ["readiness", "readiness ring", "ring score"],
    question: "How is my Readiness Ring calculated?",
    answer:
      "It blends your latest resume check score (60% weight) with your quiz average (40% weight). If you've " +
      "only done one of the two, that one is used on its own. Your quiz average uses your most recent attempt " +
      "per quiz, so retaking a quiz to improve your score actually helps.",
  },
  {
    keywords: ["cgpa", "minimum cgpa", "eligibility criteria"],
    question: "What does 'minimum CGPA' mean for a drive?",
    answer:
      "It's the lowest CGPA a company will consider for that role. Each drive also lists eligible branches. " +
      "Ask me 'eligibility for <company>' and I'll pull up the exact numbers for you.",
  },
  {
    keywords: ["anonymous", "anonymously", "hide my name"],
    question: "Can I post feedback anonymously?",
    answer:
      "Yes — when sharing an interview experience on the Feedback page, tick 'Post anonymously' and other " +
      "students will see 'Anonymous Student' instead of your name. You can still edit or delete it yourself.",
  },
  {
    keywords: ["quiz attempt", "retake quiz", "how many times", "attempt limit"],
    question: "Can I retake a quiz?",
    answer:
      "Yes, there's no limit — retake any quiz as many times as you like. Every attempt is saved to your " +
      "history, and your Readiness Ring uses your most recent attempt per quiz, so improving your score helps.",
  },
  {
    keywords: ["download resume", "export pdf", "pdf download"],
    question: "How do I download my resume as a PDF?",
    answer:
      "Open your resume in the Resume Builder and click 'Download PDF'. It generates a clean, single-column, " +
      "ATS-friendly PDF — no tables or graphics that could confuse a parser.",
  },
  {
    keywords: ["placement drive", "what is a drive"],
    question: "What is a 'placement drive'?",
    answer:
      "A placement drive is a specific hiring event run by a company at your college — it has a role, package, " +
      "eligibility criteria, and dates. You can browse all drives and self-track your status through each one " +
      "at /placement-tracker.",
  },
  {
    keywords: ["forgot password", "reset password", "change password"],
    question: "I forgot my password — what do I do?",
    answer:
      "Password reset isn't available yet in this version — for now, contact your placement cell admin to have " +
      "your account looked at. (This is a good one to flag for a future update!)",
  },
  {
    keywords: ["contact", "help", "support", "who do i ask", "talk to someone"],
    question: "Who can I contact for help?",
    answer:
      "For anything I can't answer, reach out to your college's Training & Placement Cell — they manage the " +
      "companies, drives, and study material on this platform.",
  },
  {
    keywords: ["college email", "domain", "personal email", "gmail allowed"],
    question: "Why do I need to register with my college email?",
    answer:
      "Registration is restricted to your official college email domain to keep the platform limited to " +
      "verified students at your institution. If your personal email is rejected, use your @college address instead.",
  },
];

module.exports = FAQ;
