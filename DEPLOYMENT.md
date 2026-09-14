# 🚀 Deployment Guide — Phase 6

This walks you from "code on my laptop" to "live URL that stays online,"
with GitHub Actions automatically redeploying on every push.

**The honest version of what this gets you for free:** a real, working,
auto-deploying app on free-tier hosting. Free tiers have real limits (spin-
down, shared compute hours) — this guide is upfront about them and shows you
the keep-alive workaround, plus the $7/mo option if you want zero cold starts.

---

## Overview of the stack

| Piece | Where it lives | Cost |
|---|---|---|
| Frontend (React/Vite build) | **Vercel** | Free (Hobby plan) |
| Backend (Express API) | **Render** | Free (with spin-down) or $7/mo (always-on) |
| Database | **Neon Postgres** | Free (serverless, autosuspend) |
| CI/CD | **GitHub Actions** | Free (public repos; generous free minutes on private) |

---

## 0. One-time fix: commit your Prisma migration history

Up to now, you've been running `npm run prisma:migrate` locally against your
own dev database each time the schema changed, without committing the
generated `server/prisma/migrations/` folder to git. That's fine for local
development, but production deploys need real migration files committed —
`prisma migrate deploy` (used in production) only *applies* existing
migration files, it doesn't generate them like `migrate dev` does.

**Before your first production deploy, do this once:**

1. Decide on your production database — either reuse your existing Neon
   database or create a fresh one for production (see step 2).
2. Point `server/.env`'s `DATABASE_URL` at that database.
3. Run:
   ```bash
   cd server
   npx prisma migrate dev --name init
   ```
   This creates `server/prisma/migrations/<timestamp>_init/migration.sql`
   reflecting the full current schema.
4. **Commit that folder to git** — remove any line excluding it from
   `.gitignore` if you added one, then:
   ```bash
   git add server/prisma/migrations
   git commit -m "Add initial Prisma migration"
   ```

From now on, every schema change goes through `npx prisma migrate dev --name
<description>` locally (committed to git), and production applies pending
migrations automatically via `npx prisma migrate deploy` (already wired into
the Render build command in `render.yaml` and documented below).

---

## 1. Push this project to GitHub

```bash
cd campus-placement-tracker
git init
git add .
git commit -m "Campus Placement Tracker — all phases"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

---

## 2. Database — Neon Postgres

You mentioned you already have a Neon connection string from earlier phases.
For production, either:
- **Reuse it** (simplest — same database powers local dev and production), or
- **Create a new Neon project** for a clean prod/dev split (Neon dashboard →
  "New Project"). Copy its connection string.

Either way, make sure the URL ends in `?sslmode=require`.

A quick note on uptime: Neon's free tier **autosuspends** compute after a
period of inactivity, but — unlike Render's spin-down — it wakes up
automatically the moment a query arrives, typically within a second or two.
No keep-alive needed for the database.

---

## 3. Backend — Render

### Option A: Blueprint (recommended — uses the included `render.yaml`)

1. Go to [dashboard.render.com](https://dashboard.render.com) → **New +** →
   **Blueprint**.
2. Connect your GitHub repo. Render detects `render.yaml` at the repo root
   and proposes the `campus-placement-tracker-api` web service automatically.
3. Click through — it'll ask you to fill in the secrets marked `sync: false`
   in `render.yaml`:

   | Variable | Value |
   |---|---|
   | `DATABASE_URL` | Your Neon connection string |
   | `JWT_SECRET` | A long random string (`openssl rand -hex 32`) |
   | `ALLOWED_EMAIL_DOMAIN` | Your college's email domain |
   | `GMAIL_USER` | Your Gmail address for sending OTPs |
   | `GMAIL_APP_PASSWORD` | Your 16-character Gmail App Password |
   | `CLIENT_URL` | Leave blank for now — you'll set this after step 4 |

4. Deploy. Render will run `npm install && npx prisma generate && npx prisma
   migrate deploy`, then `npm start`. Watch the logs — first deploy applies
   your committed migrations and creates all tables.
5. Once live, copy your backend's URL (something like
   `https://campus-placement-tracker-api.onrender.com`).
6. Seed production data — from your own machine, temporarily point at prod:
   ```bash
   cd server
   DATABASE_URL="<your-neon-prod-url>" node src/seed.js
   ```

### Option B: Manual Web Service (if you'd rather not use the Blueprint)

New + → Web Service → connect repo → set **Root Directory** to `server`,
**Build Command** to `npm install && npx prisma generate && npx prisma
migrate deploy`, **Start Command** to `npm start`, **Health Check Path** to
`/api/health`, then add the same environment variables as the table above.

### Getting a Deploy Hook (for the GitHub Actions workflow)

Render Dashboard → your service → **Settings** → **Deploy Hook** → copy the
URL. You'll use this in step 6.

---

## 4. Frontend — Vercel

1. Go to [vercel.com/new](https://vercel.com/new) → import your GitHub repo.
2. Set **Root Directory** to `client`. Vercel auto-detects the Vite preset
   (`vercel.json` in `client/` also handles SPA routing so refreshing a page
   like `/dashboard` doesn't 404).
3. Add an environment variable:

   | Variable | Value |
   |---|---|
   | `VITE_API_URL` | Your Render backend URL + `/api`, e.g. `https://campus-placement-tracker-api.onrender.com/api` |

4. Deploy. Copy your frontend's URL (something like
   `https://campus-placement-tracker.vercel.app`).

### Getting a Deploy Hook

Vercel project → **Settings** → **Git** → **Deploy Hooks** → create one
(branch: `main`) → copy the URL.

---

## 5. Connect the two — fix CORS

Go back to Render → your backend service → **Environment** → set
`CLIENT_URL` to your Vercel URL from step 4 (no trailing slash). You can set
multiple allowed origins comma-separated, e.g. if you also want to allow
local dev against the prod API: `https://your-app.vercel.app,http://localhost:5173`.

Save — Render redeploys automatically. Your frontend and backend can now
talk to each other.

---

## 6. Wire up GitHub Actions (automatic CI/CD)

This repo includes three workflows in `.github/workflows/`:

| Workflow | What it does | Trigger |
|---|---|---|
| `ci.yml` | Installs deps, validates the Prisma schema, syntax-checks the server, and builds the client — catches breakage before it ships | Every push/PR to `main` |
| `deploy.yml` | Hits your Render and Vercel deploy hooks | Every push to `main` |
| `keep-alive.yml` | Pings your backend's health check every 10 minutes so Render's free tier doesn't spin down | Every 10 minutes, scheduled |

Add these as repo secrets (**Settings → Secrets and variables → Actions →
New repository secret**):

| Secret name | Value |
|---|---|
| `RENDER_DEPLOY_HOOK_URL` | From step 3 |
| `VERCEL_DEPLOY_HOOK_URL` | From step 4 |
| `BACKEND_HEALTH_URL` | Your Render URL + `/api/health`, e.g. `https://campus-placement-tracker-api.onrender.com/api/health` |

That's it — push to `main` from now on and both services redeploy
automatically. Check the **Actions** tab on GitHub to watch it run.

---

## 7. Keeping it "always on" — the honest tradeoffs

- **As configured (free tier + keep-alive workflow):** the `keep-alive.yml`
  workflow pings your backend every 10 minutes, which is more often than
  Render's 15-minute spin-down threshold — so in practice your backend stays
  warm continuously. Render's free tier includes 750 instance-hours/month
  per workspace, which is just enough to cover one service running the whole
  month. Vercel's static hosting has no spin-down at all on the free Hobby
  plan.
- **The catch:** GitHub Actions' free scheduled workflows have their own
  generous but non-infinite minute allowance, and Render's free compute has
  a hard 750-hour/month ceiling shared across your whole workspace — fine
  for this one service, but don't add several more free services expecting
  the same treatment.
- **For guaranteed zero-cold-start uptime:** upgrade the Render service to
  the **Starter** plan (~$7/month) — no spin-down, no keep-alive workaround
  needed. Everything else in this guide stays identical.
- **Monitoring:** for extra peace of mind (and a nicer uptime dashboard than
  GitHub Actions logs), consider a free account on
  [UptimeRobot](https://uptimerobot.com) pointed at your `/api/health`
  endpoint — it can also email/SMS you if the backend ever actually goes
  down (not just idle-spun-down), which the keep-alive workflow alone won't
  tell you.

---

## 8. Custom domain (optional)

Both Vercel and Render support custom domains for free (you just pay your
registrar). Vercel: **Settings → Domains**. Render: **Settings → Custom
Domains**. Point your DNS per their instructions, and update `CLIENT_URL` /
`VITE_API_URL` accordingly if you switch either URL.

---

## 9. Post-deploy checklist

- [ ] Visit your Vercel URL — the landing page loads
- [ ] Register with a real college email — OTP arrives (check spam folder
      the first time)
- [ ] Log in with the demo accounts (`admin.demo@college.edu` /
      `student.demo@college.edu`, password `Demo@1234`)
- [ ] Confirm placement drives, study material, quizzes, and analytics show
      real seeded data
- [ ] Try the chatbot — ask "upcoming drives"
- [ ] Push a small change to `main` and confirm the Actions tab shows CI
      passing and both deploy hooks firing
- [ ] Wait 15+ minutes without visiting the site, then check the Render logs
      to confirm the keep-alive ping kept it from spinning down

You're live. 🎓
