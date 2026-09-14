# 🎓 Campus Placement Tracker — All 6 Phases (Complete)

A full-stack placement management platform for college students, built with
**React (Vite)** on the frontend and **Node.js/Express + Prisma + Neon Postgres**
on the backend — production-hardened and ready to deploy.

- **Phase 1:** authentication — register with your college email → verify via
  a 6-digit OTP sent by Gmail → log in → land on a role-based dashboard
  (Student / Admin), styled with an Apple-inspired "liquid glass" UI.
- **Phase 2:** **Resume Builder** (structured form → save → export as a
  clean, ATS-friendly PDF) and **Resume Checker** (rule-based ATS-style
  scoring — no external AI calls — with company-wise keyword matching).
- **Phase 3:** **Placement Tracker** (browse company drives, self-track
  your application status), **Study Material** (company-wise prep resources),
  admin tools to manage companies/drives/material, and a **Placement
  Analytics** dashboard powered by a **real Kaggle dataset**.
- **Phase 4:** **Feedback** (post and browse real interview experiences,
  company-wise) and **Quizzes/Assessments** (company-wise MCQs, graded
  server-side, with a full attempt history). Quiz performance now blends into
  the dashboard's **Readiness Ring** alongside your resume score.
- **Phase 5:** a **rule-based Placement Chatbot** — answers questions
  about drives, eligibility, deadlines, study material, quizzes, your
  readiness score, and general how-the-app-works questions, all pulled live
  from real app data. No external AI API, no per-message cost.
- **Phase 6 (new):** production hardening (security headers, compression,
  proper CORS, error boundary) and a full **CI/CD pipeline** — GitHub Actions
  for automated builds and deploys, Render + Vercel deploy configs, and a
  keep-alive workflow so the free tier doesn't spin down. See
  **[DEPLOYMENT.md](./DEPLOYMENT.md)** for the full step-by-step guide to
  going live.

---

## 1. Project structure

```
campus-placement-tracker/
├── .github/
│   └── workflows/
│       ├── ci.yml               # build/validate on every push & PR
│       ├── deploy.yml           # triggers Render + Vercel deploy hooks
│       ├── keep-alive.yml       # pings backend every 10 min (prevents free-tier spin-down)
│       └── k8s-deploy.yml       # alternative: build images, push to GHCR, roll out to k8s
├── k8s/                          # Kubernetes manifests (alternative to Render/Vercel)
│   ├── namespace.yaml, backend-configmap.yaml, backend-secret.example.yaml
│   ├── backend-deployment.yaml, backend-service.yaml, backend-hpa.yaml
│   ├── frontend-deployment.yaml, frontend-service.yaml
│   ├── ingress.yaml, cert-manager-issuer.yaml, migration-job.yaml
│   └── kustomization.yaml       # apply everything with `kubectl apply -k k8s/`
├── server/                    # Express API
│   ├── prisma/
│   │   ├── schema.prisma      # Database models
│   │   └── seed-data/
│   │       ├── companies.js                  # curated companies/drives/study material
│   │       ├── quizzes.js                    # curated company-wise quiz questions
│   │       ├── feedback.js                   # sample interview-experience posts
│   │       └── kaggle_campus_placement.csv   # real Kaggle dataset (215 records)
│   ├── src/
│   │   ├── config/            # Prisma client
│   │   ├── controllers/       # auth, resume, resumeCheck, company, placementDrive,
│   │   │                      # studyMaterial, analytics, feedback, quiz, chatbot
│   │   ├── data/               # chatbotFaq.js (static FAQ bank for the chatbot fallback)
│   │   ├── middleware/        # JWT auth guard
│   │   ├── routes/            # authRoutes, resumeRoutes, resumeCheckRoutes, companyRoutes,
│   │   │                      # placementDriveRoutes, studyMaterialRoutes, analyticsRoutes,
│   │   │                      # feedbackRoutes, quizRoutes, chatbotRoutes
│   │   ├── services/          # mailer, otpService, resumeAnalyzer, pdfGenerator,
│   │   │                      # placementAnalytics, readiness (blends resume + quiz score),
│   │   │                      # chatbotEngine (rule-based intent matching)
│   │   ├── utils/              # jwt, emailDomain, resumeText, csv (lightweight CSV parser)
│   │   ├── app.js              # helmet, compression, multi-origin CORS, trust proxy
│   │   ├── index.js            # entry point (retries DB connection on boot before failing)
│   │   └── seed.js             # demo accounts + companies/drives/material + Kaggle import + quizzes/feedback
│   ├── Dockerfile               # multi-stage build for Kubernetes/Docker deploys
│   ├── .dockerignore
│   ├── .env.example
│   └── package.json
├── client/                     # React (Vite) frontend
│   ├── src/
│   │   ├── api/axios.js
│   │   ├── context/AuthContext.jsx
│   │   ├── constants/sidebar.js        # shared sidebar config
│   │   ├── components/                 # Navbar, AuroraBackground, ReadinessRing, ProtectedRoute,
│   │   │                                # DashboardShell, FloatingChatButton, ErrorBoundary
│   │   ├── pages/                       # Landing, Register, VerifyOtp, Login, Dashboard, AdminDashboard,
│   │   │                                # ResumeList, ResumeBuilder, ResumeChecker,
│   │   │                                # PlacementTracker, StudyMaterial,
│   │   │                                # QuizList, QuizTake, Feedback, Chatbot,
│   │   │                                # AdminCompanies, AdminDrives, AdminStudyMaterial,
│   │   │                                # AdminAnalytics, AdminQuizzes
│   │   └── styles/index.css
│   ├── public/
│   │   ├── favicon.svg
│   │   └── _redirects          # Netlify SPA fallback (if used instead of Vercel)
│   ├── Dockerfile               # multi-stage build, served by nginx (Kubernetes/Docker deploys)
│   ├── nginx.conf                # SPA fallback routing for the nginx container
│   ├── .dockerignore
│   ├── vercel.json              # SPA rewrite config for Vercel
│   ├── netlify.toml             # alternative deploy target
│   ├── .env.example
│   └── package.json
├── docker-compose.yml            # local sanity check before deploying to k8s
├── render.yaml                  # Render Blueprint (backend deploy config)
├── package.json                 # root convenience scripts
├── README.md
├── DEPLOYMENT.md                # step-by-step guide: Render + Vercel path
└── K8S_DEPLOYMENT.md            # step-by-step guide: Kubernetes path (Oracle Cloud)
```

---

## 2. Prerequisites

- **Node.js 18+** and npm
- A **Neon Postgres** project (you said you already have a connection string —
  keep it handy)
- A **Gmail account** with **2-Step Verification enabled**, so you can create
  an **App Password** (this is NOT your normal Gmail password):
  1. Go to your Google Account → **Security**
  2. Turn on **2-Step Verification** (if not already on)
  3. Go to **App Passwords** → create one for "Mail" → copy the 16-character
     code it gives you

---

## 3. Setup

### 3.1 Install dependencies

From the project root:

```bash
npm run install-all
```

(This runs `npm install` inside both `server/` and `client/`.)

### 3.2 Configure the backend

```bash
cd server
cp .env.example .env
```

Open `server/.env` and fill in:

| Variable | What to put |
|---|---|
| `DATABASE_URL` | Your Neon connection string (must end with `?sslmode=require`) |
| `JWT_SECRET` | Any long random string (e.g. generate with `openssl rand -hex 32`) |
| `ALLOWED_EMAIL_DOMAIN` | Your college's email domain, e.g. `nitxyz.ac.in` — leave blank to allow any domain while testing |
| `GMAIL_USER` | The Gmail address that will send OTP emails |
| `GMAIL_APP_PASSWORD` | The 16-character App Password from step 2 above |
| `MOCK_EMAIL` | Set to `true` if you want to skip real emails for now — the OTP will just print in the server console/terminal |

### 3.3 Push the schema to Neon & seed data

Still inside `server/`:

```bash
npm run prisma:generate
npm run prisma:migrate
npm run seed
```

`prisma:migrate` (which runs `prisma migrate dev`) will prompt you for a
short migration name the first time — type something like `init` and hit
enter. It creates/updates all tables in your Neon database and, importantly,
**saves a migration file under `server/prisma/migrations/`** — commit that
folder to git once you have it (see [DEPLOYMENT.md](./DEPLOYMENT.md) §0 for
why this matters before deploying to production). Running it again after
pulling a new phase is safe — Prisma only adds what's new; your existing
users, resumes, and OTPs are untouched.

`seed` now does five things:
1. Creates the two demo accounts (pre-verified, no OTP needed)
2. Seeds 12 companies with realistic placement drives and study material
3. **Imports the real Kaggle "Factors Affecting Campus Placement" dataset**
   (215 actual student records) into the `PlacementRecord` table, powering
   the Placement Analytics dashboard
4. Seeds 4 company-wise quizzes (General Aptitude, TCS, Amazon, Infosys —
   20 original questions total)
5. Seeds 3 sample interview-experience posts on the demo student account, so
   the Feedback page isn't empty on first run

| Role | Email | Password |
|---|---|---|
| Admin | `admin.demo@college.edu` | `Demo@1234` |
| Student | `student.demo@college.edu` | `Demo@1234` |

### 3.4 Configure the frontend

```bash
cd ../client
cp .env.example .env
```

The default `VITE_API_URL=http://localhost:5001/api` is fine for local dev.

---

## 4. Run it

Open **two terminals** from the project root:

```bash
# Terminal 1 — backend (http://localhost:5001)
npm run server

# Terminal 2 — frontend (http://localhost:5173)
npm run dev
```

Visit **http://localhost:5173**. Log in with a demo account, or register a
new account with your own college email to test the real OTP flow.

---

## 5. How the OTP auth flow works

1. `POST /api/auth/register` — creates an unverified user, generates a 6-digit
   code, hashes it with bcrypt, stores it with a 10-minute expiry, and emails
   it via Gmail SMTP (or logs it to the console if `MOCK_EMAIL=true`).
2. `POST /api/auth/verify-otp` — checks the code against the hash, marks the
   user verified, and returns a JWT.
3. `POST /api/auth/login` — checks email/password; if the account isn't
   verified yet, a fresh OTP is sent automatically and the frontend redirects
   to the verification screen.
4. `POST /api/auth/resend-otp` — invalidates the old code and sends a new one.
5. All protected routes require `Authorization: Bearer <token>`; role-based
   pages (`/dashboard` vs `/admin`) are guarded on both the frontend
   (`ProtectedRoute`) and the backend (`requireRole("ADMIN")` middleware).

Email domain restriction is enforced by `ALLOWED_EMAIL_DOMAIN` in
`server/.env` — set it to your actual college domain(s) before sharing this
with real students.

---

## 6. Phase 2: Resume Builder & Resume Checker

### Resume Builder (`/resumes`)
A structured form (personal info, summary, education, skills, experience,
projects, certifications) saved to your account. You can have multiple
resumes. From the resume list you can:
- **Edit** — reopen the full builder form
- **Run ATS check** — send it straight to the checker
- **Download PDF** — generates a clean, single-column, ATS-friendly PDF
  server-side (via `pdfkit`) — no tables/graphics that trip up parsers
- **Delete**

### Resume Checker (`/resume-checker`)
Runs a **fully rule-based, deterministic ATS-style analysis** — no external
AI API calls, so it's free to run as often as you like and every score is
explainable. It works on a saved builder resume, an uploaded PDF (parsed
server-side with `pdf-parse`), or pasted plain text.

Scoring rubric (100 points total):

| Category | Points | What it checks |
|---|---|---|
| Contact Info | 10 | Email, phone (robust to "98765 43210"-style spacing), LinkedIn |
| Standard Sections | 20 | Summary, Education, Skills, Experience, Projects headings present |
| Quantifiable Impact | 15 | Bullet points with numbers/metrics (e.g. "reduced latency by 42%") |
| Action Verbs | 15 | Strong verbs ("led", "built") vs. weak phrases ("responsible for") |
| Keyword Match | 20 | Overlap with a company's keyword set (optional — pick a company) |
| Length | 10 | Word count in the ~350-800 sweet spot for a one-page resume |
| Professional Tone | 10 | Flags first-person pronouns ("I", "my") |

**As of Phase 3**, company-wise keyword matching is sourced live from the
`Company` database table (editable at `/admin/companies`) instead of a
static file — admins can tune keywords per company any time.

Every check is saved to history, and your **dashboard's Readiness Ring**
reflects your most recent resume score (`User.latestResumeScore`) — Phase 4
will blend in quiz performance too.

---

## 7. Phase 3: Placement Tracker, Study Material & Analytics

### Placement Tracker (`/placement-tracker`)
- **Browse drives** — every company's placement drives (role, package, min
  CGPA, eligible branches, drive date, application deadline), filterable by
  status (Upcoming / Ongoing / Closed)
- **My tracker** — self-track your own status per drive through the full
  funnel: `INTERESTED → APPLIED → SHORTLISTED → INTERVIEW → OFFERED` (or
  `REJECTED` / `WITHDRAWN`), with optional notes. This is entirely
  student-driven — admins manage the drives, you manage your own progress.

### Study Material (`/study-material`)
Company-wise prep resources (articles, practice sets, videos, notes),
filterable by company. Seeded with **real, verified links** — GeeksforGeeks
company-prep hubs, IndiaBix aptitude practice — which admins can add to or
replace any time.

### Admin tools
- `/admin/companies` — add/edit companies, including their resume-checker
  keywords
- `/admin/drives` — create and update placement drives
- `/admin/study-material` — add prep resources, company-specific or general
- `/admin/analytics` — see below

### Placement Analytics (`/admin/analytics`) — powered by a real Kaggle dataset
This is genuinely real data, not synthetic: the **"Factors Affecting Campus
Placement"** dataset from Kaggle (215 actual student records — academic
scores, work experience, MBA specialisation, placement outcome, and salary).
It's imported once by the seed script into a `PlacementRecord` table, and
`server/src/services/placementAnalytics.js` aggregates it into:
- Overall placement rate, and rate broken down by gender / work experience /
  degree type / 12th-grade stream / specialisation
- Salary statistics (min / max / average / median) among placed students
- A placed-vs-not-placed comparison of average academic scores at every
  stage (10th, 12th, degree, employability test, MBA) — showing which
  factors actually correlate with placement in this dataset (in the real
  data: having work experience correlates with an 86.5% placement rate vs.
  68.8% overall, and placed students average higher scores at every stage)

**Note on "company-wise" data:** the Kaggle dataset itself has no company
names or job listings — it's per-student academic/outcome data, which is
exactly why it's used for the *analytics* view. The company/drive/study
material data (TCS, Amazon, Google, etc.) is realistic curated seed data
(package ranges, eligibility, and branches reflect common Indian campus
recruitment patterns) since no public dataset publishes live company drive
listings. Both are clearly labeled as such in the code comments. Admins can
edit or replace any of it immediately from the admin pages.

---

## 8. Phase 4: Feedback & Quizzes/Assessments

### Feedback (`/feedback`)
Post and browse real interview experiences, filterable by company. Each post
has a title, free-text experience, a 1-5 rating, difficulty, and result
(Selected / Not Selected / Waiting), with an option to post anonymously
(your name is hidden from other students but you can still edit/delete your
own post). Seeded with 3 sample posts so the page isn't empty on first run —
real students add their own from day one.

### Quizzes (`/quizzes`)
Company-wise multiple-choice quizzes, filterable by company. Seeded with 4
quizzes (General Aptitude, TCS, Amazon DSA, Infosys) — **20 original
questions**, written for this project, covering quantitative aptitude,
logical reasoning, DSA fundamentals, and general CS concepts.

- **No answer leakage**: the question-fetch endpoint never sends
  `correctOptionIndex` or explanations to students — only prompts and
  options. Grading happens entirely server-side in
  `quizController.submitAttempt`, which is the only place correct answers
  and explanations are revealed, and only after a submission.
- Every attempt is saved with a percentage score, viewable in your attempt
  history.
- Admins get a separate, richer response from the same `GET /api/quizzes/:id`
  endpoint (role-checked) that includes answers, for editing.

### Readiness Ring — now a real blend
`server/src/services/readiness.js` combines your latest resume score (60%)
and your quiz average (40%) into the single number shown on your dashboard.
Your quiz average is the mean of your **most recent** attempt per quiz — so
retaking a quiz to improve actually moves the needle, rather than being
dragged down by an old low score forever. If you've only done one of the two
(resume check or quiz), that one is used on its own.

---

## 9. Phase 5: Placement Chatbot

### How it works — fully rule-based, zero API cost
`server/src/services/chatbotEngine.js` is the whole brain. No external AI
API, no per-message billing, no network calls beyond your own database:

1. **Normalize** the message (lowercase, strip punctuation).
2. **Match an intent** against an ordered list of regex patterns — greeting,
   help, upcoming drives, eligibility, deadline, study material, quiz,
   readiness score, my applications, feedback, thanks.
3. **Detect a company mention** by substring-matching against real company
   names in the database (longest match wins, so e.g. a longer name can't be
   shadowed by a shorter unrelated one).
4. **Run the matched intent's handler**, which queries the *real* data you
   already have — `PlacementDrive`, `StudyMaterial`, `Quiz`, `Application`,
   `Feedback`, and your own `User` record for the readiness score — and
   formats a plain-language reply plus a few clickable quick-reply chips.
5. If nothing matches, it falls back to **keyword-overlap FAQ matching**
   against `server/src/data/chatbotFaq.js` (things like "what is ATS?" or
   "how does OTP work?"), and if even that comes up empty, a helpful
   "here's what I can do" message.

Try things like:
- *"upcoming drives"*, *"eligibility for Amazon"*, *"deadline for TCS"*
- *"study material for Google"*, *"quiz me on Infosys"*
- *"my readiness score"*, *"my applications"*
- *"what is ATS?"*, *"how does OTP work?"*

### Where to find it
- Dedicated page at `/chatbot` (in the sidebar)
- A floating 💬 button in the bottom-right corner on every student page for
  quick access without leaving what you're doing
- Conversation history is kept in the browser only (not persisted server-side)
  — refreshing the page starts a fresh conversation. Persisting chat history
  would be a natural next step if you want it.

---

## 10. Phase 6: Production Hardening & CI/CD

### What changed under the hood
- **`helmet`** — sets sensible security headers (XSS protection, no-sniff,
  etc.) on every response
- **`compression`** — gzips API responses
- **`trust proxy`** — set so Express sees the real client IP behind Render's
  reverse proxy (matters for `express-rate-limit` accuracy)
- **Multi-origin CORS** — `CLIENT_URL` now accepts a comma-separated list, so
  you can allow your production domain and `localhost` simultaneously
- **React `ErrorBoundary`** — catches runtime UI errors and shows a friendly
  "something went wrong, here's a button back to home" screen instead of a
  blank white page
- **SPA routing configs** — `client/vercel.json` and `client/netlify.toml` /
  `public/_redirects` so refreshing a deep link like `/dashboard` doesn't 404
  on static hosting
- **`render.yaml`** — a Render Blueprint so the backend deploys with one
  click instead of manually configuring every setting
- **`prisma:deploy`** script (`prisma migrate deploy`) — the non-interactive
  command CI/CD uses to apply migrations in production, as opposed to
  `prisma:migrate` (`prisma migrate dev`) which you use locally

### CI/CD — GitHub Actions
Four workflows live in `.github/workflows/`:

| Workflow | Purpose |
|---|---|
| `ci.yml` | Validates the Prisma schema, syntax-checks the server, and builds the client on every push/PR — no secrets needed |
| `deploy.yml` | Triggers your Render + Vercel deploy hooks on every push to `main` |
| `keep-alive.yml` | Pings the backend's `/api/health` every 10 minutes so Render's free tier doesn't spin down |
| `k8s-deploy.yml` | Alternative to `deploy.yml` — builds Docker images, pushes to GitHub Container Registry, and rolls out to a Kubernetes cluster |

**Full step-by-step instructions — GitHub, Neon, Render, Vercel, secrets, the
whole path to a live URL — are in [DEPLOYMENT.md](./DEPLOYMENT.md).** It's
long on purpose: every step is spelled out, including the honest tradeoffs
of free-tier hosting and how to get true always-on if you want it.

### Alternative: deploy to Kubernetes instead
If you'd rather run this on real Kubernetes — a stronger portfolio/resume
signal than clicking "deploy" on a PaaS — `Dockerfile`s for both services,
a full set of Kubernetes manifests (`k8s/`), a `docker-compose.yml` for
local testing, and the `k8s-deploy.yml` workflow above are all included.
**[K8S_DEPLOYMENT.md](./K8S_DEPLOYMENT.md)** walks through running it on
Oracle Cloud's Always Free tier (genuinely free forever, not a trial — no
Render-style spin-down or keep-alive workaround needed). Pick one path or
the other; both deploy the exact same application code.

---

## 11. Design system

The UI follows an **Apple-style "liquid glass"** direction: translucent,
blurred panels floating over a deep-space background with drifting aurora
gradients (indigo / mint / amber). The signature element is the
**Readiness Ring** — a circular progress indicator on the student dashboard
that blends resume score and quiz performance into one glanceable number
(see Phase 4 above for the exact formula).

All design tokens (colors, radii, fonts) live in
`client/src/styles/index.css` as CSS variables, so re-theming later is a
one-file change.

---

## 12. Roadmap — all phases complete ✅

| Phase | Scope |
|---|---|
| **1 ✅** | Auth: register/login, college-email OTP verification, JWT, role-based dashboards, demo accounts, glass UI shell |
| **2 ✅** | Resume Builder + Resume Checker (rule-based ATS-style scoring, company-wise keywords) |
| **3 ✅** | Placement Tracker + Study Material + admin management tools + Placement Analytics (real Kaggle dataset) |
| **4 ✅** | Feedback (interview experiences) + Quizzes/Assessments (company-wise), Readiness Ring now blends resume + quiz score |
| **5 ✅** | Rule-based placement chatbot (FAQ-driven + live data-backed answers, no external API cost) |
| **6 ✅** | Production hardening + CI/CD pipeline (GitHub Actions) + Render/Vercel deploy configs + keep-alive workflow |

This is the complete project. From here, natural next steps if you want to
keep going: persisted chatbot history, password reset flow, email digest
notifications for new drives, or a mobile-friendly PWA wrapper — none of
which require restructuring anything already built.

---

## 13. Troubleshooting

- **"Too many attempts" error** — the rate limiter allows 30 requests per
  15 minutes per IP on auth routes; wait a bit or restart the server in dev.
- **OTP email never arrives** — double-check the Gmail App Password (not your
  regular password), or set `MOCK_EMAIL=true` and check the server terminal.
- **Prisma can't connect to Neon** — make sure `DATABASE_URL` ends with
  `?sslmode=require` and that you copied the *pooled* connection string from
  the Neon dashboard, not the placeholder text from `.env.example` (a common
  first-run mistake — the server now fails fast on boot with a clear message
  pointing at this exact issue, retrying a few times first in case it's just
  Neon's free-tier cold start rather than a real misconfiguration).
- **Port 5000 already in use / server picks a weird port on Mac** — this
  project defaults to port `5001` for exactly this reason: macOS's AirPlay
  Receiver commonly squats on port 5000. If you still see conflicts, change
  `PORT` in `server/.env` and update `VITE_API_URL` in `client/.env` to match.
- **CORS errors in the browser** — make sure `CLIENT_URL` in `server/.env`
  (or the Render environment variable in production) matches the URL the
  frontend is actually running on, exactly (no trailing slash). It accepts
  a comma-separated list if you need to allow more than one origin.
- **"Couldn't read enough text from that PDF"** — the Resume Checker's PDF
  upload only works on text-based PDFs (e.g. exported from Word/Google Docs).
  Scanned image-only PDFs aren't supported yet (would need OCR, not planned
  for this project). Use the "Paste text" or "Saved resume" tab instead.
- **`prisma migrate dev` prompts for a name every time now** — that's
  expected (it's the standard interactive Prisma workflow); type a short
  description of what changed. It also complaining about existing tables
  from an earlier phase is normal too — it only adds what's new.
- **Analytics page looks empty / "Couldn't load placement analytics"** —
  make sure you ran `npm run seed` after migrating; the Kaggle CSV is only
  imported once (re-running seed skips it if `PlacementRecord` already has
  rows — delete them first if you want to re-import).
- **Study material links ever go dead** — the web changes; if a seeded link
  breaks, just edit or remove it from `/admin/study-material` — no code
  changes needed.
- **Quiz/feedback pages look empty after migrating** — same as above, run
  `npm run seed`; it skips quizzes/feedback if they already exist, so
  re-running it after a fresh migration on a new database is safe.
- **My Readiness Ring number seems off** — it's `resume × 0.6 + quiz × 0.4`
  when both exist, otherwise whichever one exists on its own. Check
  `user.latestResumeScore` and `user.quizAverageScore` via `GET /api/auth/me`
  if you want to see the raw inputs.
- **Chatbot gives a generic fallback for something it should know** — it's
  keyword/regex matching, not an LLM, so phrasing matters. Check the intent
  patterns in `server/src/services/chatbotEngine.js` (`INTENT_PATTERNS`) and
  add a phrase or two if a common question isn't triggering the right intent.
- **First request after idle is slow in production** — that's Render's free
  tier spinning back up (~30-60s). Confirm `BACKEND_HEALTH_URL` is set as a
  GitHub Actions secret and check the **Actions** tab to see if
  `keep-alive.yml` is actually running every 10 minutes. See
  [DEPLOYMENT.md](./DEPLOYMENT.md) §7 for the always-on paid option.
- **Deploy workflow runs but nothing happens** — the `RENDER_DEPLOY_HOOK_URL`
  / `VERCEL_DEPLOY_HOOK_URL` secrets aren't set yet; the workflow logs a
  reminder and exits cleanly rather than failing. Add them under
  **Settings → Secrets and variables → Actions**.
- **Production deploy fails on `prisma migrate deploy`** — this means
  `server/prisma/migrations/` wasn't committed to git yet. See
  [DEPLOYMENT.md](./DEPLOYMENT.md) §0 — you need to generate it once locally
  with `npx prisma migrate dev --name init` and commit the folder before
  your first production deploy.
- **Chatbot doesn't recognize a company I typed** — it substring-matches
  against exact company names in the database (case-insensitive). Make sure
  the company exists in `/admin/companies` and try typing its exact name.
