# USHD — Learn English Through http://127.0.0.1:51690/registerAdventure

**Learn. Play. Explore. Grow.**

USHD is a free, full-stack English-learning platform for absolute beginners (CEFR **A0–A1**), built for children, teenagers, and adults. It combines structured lessons, an adventure world map, spaced-repetition vocabulary, 15+ mini-games, an AI English tutor with conversation scenarios, gamification (XP, coins, streaks, achievements, character customization, virtual shop), trilingual UI (**English / Russian / Uzbek**), and certificates.

> USHD certificates are **course-completion certificates**, not officially accredited English qualifications.

## Stack

| Layer    | Tech |
|----------|------|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, React Router, TanStack Query, Zustand, i18next, Framer Motion, Recharts, Lucide |
| Backend  | NestJS 11, TypeScript, REST + Swagger (`/api/docs`) |
| Database | PostgreSQL 16 + Prisma 6 |
| AI       | Provider-independent (`AI_PROVIDER=http` for OpenAI-compatible APIs; built-in rule-based fallback always works) |
| Infra    | Docker Compose (dev Postgres), Dockerfiles for prod, Vercel/Render deployment |

## Repository layout

```
apps/
  web/          Vite + React SPA
    src/pages/  ~30 feature pages
    src/i18n/    en.ts / ru.ts / uz.ts (413 keys each, parity-tested)
    scripts/    check-i18n.mjs (translation coverage test)
  api/          NestJS API
    src/        auth, users, content, progress, gamification, games,
                exams, facts, ai, social, admin modules
    prisma/     schema.prisma (all domain entities), migrations, seed
docker-compose.yml   dev Postgres (host port 5433)
```

## Quick start (development)

Prerequisites: Node.js 24+, Docker.

```bash
# 1. Install dependencies (npm workspaces)
npm ci

# 2. Start PostgreSQL
npm run db:up          # docker compose up -d db  (port 5433)

# 3. Configure API
cp apps/api/.env.example apps/api/.env
# edit DATABASE_URL if needed (defaults work with docker-compose)

# 4. Migrate + seed
npm run db:migrate     # prisma migrate dev
npm run db:seed        # seeds worlds, lessons, 590 vocab words ×3 langs,
                       # 14 grammar topics, 15 games, 12 achievements,
                       # 14 facts, placement test, A1 exam, admin/demo users

# 5. Run
npm run dev:api        # API  → http://localhost:3001/api  (Swagger: /api/docs)
npm run dev:web        # Web  → http://localhost:5173 (or next free port)
```

Demo accounts after seeding:

| Role  | Email             | Password      |
|-------|-------------------|---------------|
| User  | `demo@ushd.app`   | `student123`  |
| Admin | `admin@ushd.app`  | `admin12345`  |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev:web` / `dev:api` | Dev servers |
| `npm run build` | Production build (web + api) |
| `npm run db:up` | Start Postgres container |
| `npm run db:migrate` | `prisma migrate dev` |
| `npm run db:seed` | Seed database |
| `npm run test` | API unit tests (Jest) |
| `npm run test:e2e -w apps/api` | Live API smoke tests (needs API running) |
| `npm run test:i18n -w apps/web` | Translation key parity + usage check |
| `npm run lint -w apps/web` | oxlint |

## Environment variables

See `apps/api/.env.example` and `apps/web/.env.example`.

- **Required (API):** `DATABASE_URL`, `JWT_SECRET`, `PORT`, `CORS_ORIGIN`
- **Optional (AI):** `AI_PROVIDER=http`, `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`, `AI_DAILY_LIMIT`. With `AI_PROVIDER=none` the built-in tutor/conversation engine still works fully offline.
- **Web:** `VITE_API_URL` — set to the deployed API origin in production (e.g. `https://api.example.com/api`). Leave empty in dev (Vite proxies `/api` → `localhost:3001`).

## Testing

- **Unit:** `apps/api/src/**/*.spec.ts` — exercise grading engine, i18n helpers (13 tests).
- **E2E smoke:** `apps/api/test/app.e2e-spec.ts` — 9 tests against a live API (courses, vocab, games, exams, auth guards, RBAC). Skips gracefully if API is down.
- **i18n:** `apps/web/scripts/check-i18n.mjs` — verifies key parity across en/ru/uz and that every literal `t()` key exists.

```bash
npm run test -w apps/api
npm run test:e2e -w apps/api     # with API running
npm run test:i18n -w apps/web
```

## Deployment

### Recommended: Vercel (frontend) + Render (API + Postgres)

Everything needed is committed: `apps/web/vercel.json` (SPA rewrites) and
`render.yaml` (provisions the API service **and** a managed Postgres in one
blueprint deploy). Estimated setup: ~15 minutes of clicking.

**1. Push the repo to GitHub** (Render + Vercel both deploy from Git).

**2. Create a Neon database** (free serverless Postgres — Render's free tier
allows only one managed DB per account):

1. Sign up at [neon.tech](https://neon.tech) → **New Project** → copy the
   connection string (starts with `postgresql://`).

**3. Backend on Render**

1. Render Dashboard → **New → Blueprint** → connect the repo. Render reads
   `render.yaml` and creates the `ushd-api` web service.
2. When the blueprint asks for secrets (or afterwards in **Environment**), set:
   - `DATABASE_URL` = your Neon connection string
   - `CORS_ORIGIN` = your Vercel URL, e.g. `https://ushd-web.vercel.app`
   - `JWT_SECRET` is auto-generated — no action needed.
3. Wait for the deploy to go live — check `https://ushd-api.onrender.com/api/docs`
   (Swagger UI). Free-tier services cold-start in ~30–60 s on first request.
4. Migrations run automatically on boot (`prisma migrate deploy` in the start
   command — free tier has no pre-deploy step).

**3. Seed the production database once**

From your machine, with your Neon connection string:

```bash
cd apps/api
DATABASE_URL="postgresql://...your-neon-string..." npx prisma migrate deploy
DATABASE_URL="postgresql://...your-neon-string..." npm run prisma:seed
```

This creates the admin account (`admin@ushd.app` / `admin12345` — **change it
after first login**) and the demo student (`demo@ushd.app` / `student123`).

**4. Frontend on Vercel**

1. Vercel → **Add New → Project** → import the repo.
2. **Root Directory**: `apps/web`. Framework auto-detected as Vite.
3. Environment variable: `VITE_API_URL=https://ushd-api.onrender.com/api`
   (your Render service URL + `/api`).
4. Deploy. `vercel.json` already handles SPA rewrites.

**5. Done** — open the Vercel URL, register, learn.

> Free-tier notes: Render free web services sleep after 15 min idle (first
> request takes ~30 s); the free Postgres expires after 30 days on some plans —
> upgrade or migrate before then. For zero cold starts, keep the service on a
> paid instance or use a cron ping.

### Alternative: any Node host + any Postgres

If not using the blueprint: deploy `apps/api` as a Node web service
(build `npm ci --include=dev && npm run build -w apps/api`, start
`node apps/api/dist/src/main`, with migrations at boot:
`cd apps/api && npx prisma migrate deploy && node dist/src/main`)
and set `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`, `AI_PROVIDER` manually.

### Docker (self-host)

```bash
docker compose up -d db                                   # dev DB
docker build -f apps/api/Dockerfile -t ushd-api .         # API image
docker build -f apps/web/Dockerfile -t ushd-web --build-arg VITE_API_URL=https://api.example.com/api .
```

## API overview

Global prefix `/api`, JWT Bearer auth, Swagger UI at `/api/docs`.

- `auth` — register, login (JWT)
- `content` — public courses/worlds/lessons/grammar/vocab/games/facts/shop (answers stripped server-side)
- `progress` — lesson attempts (server-graded, XP/coins/streak/achievements), instant `check`, mistakes, SRS reviews, personal dictionary, practice sessions
- `gamification` — achievements, character, shop, inventory, world decor, stats
- `games` — 15 games, server-validated results
- `exams` — A1 final exam, placement test, certificates (+ public `/exams/certificates/:code/verify`)
- `ai` — tutor chat, conversation scenarios (fallback provider, no keys needed)
- `social` — leaderboard, friends, notifications, user search
- `admin` — users, content CRUD/status workflow, stats, audit log (ADMIN role)
- `facts` — daily fact, mark-as-read

## Security notes

- bcrypt password hashing, JWT auth, role-based guards (`JwtAuthGuard`, `RolesGuard`)
- Global rate limiting (120 req/min), helmet headers, CORS allowlist, ValidationPipe whitelist
- Correct answers are **never sent to the client** — all grading is server-side
- XP/coins/achievements/exam results validated and awarded server-side only; idempotent rewards
- Account data export (`GET /users/me/export`) and deletion (`DELETE /users/me`, soft-delete + PII anonymization)
- Child safety: `socialPrivacy`/`publicProfile` settings; younger age groups get restricted social defaults

## Known limitations / remaining work

- **Content volume:** seeded with 590 vocab words (target 1,000+), 36 lessons (target 100+), 14 grammar topics (target 30+), ~150 exercises (target 500+), 14 facts (target 100+), 15 games (target met), 12 achievements (target 50+), 1 final exam + placement (20 conversation scenarios partially covered by AI scenarios). Content is original seed data — expand via the admin API or import pipeline.
- **AI provider:** rule-based fallback tutor; plug `AI_PROVIDER=http` + OpenAI-compatible endpoint for generative responses.
- **Speech:** browser SpeechSynthesis/SpeechRecognition used; no professional pronunciation scoring.
- **Email verification / password reset / Google OAuth:** schema-ready, endpoints not yet implemented.
- **E2E browser tests (Playwright):** not yet added; covered by API smoke + manual QA.
- **npm audit:** dev-only advisories remain; run `npm audit` before release and pin upgrades.
