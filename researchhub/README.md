# ResearchHub — full-stack app

A real Next.js + PostgreSQL app for ResearchHub. Both the backend (API routes +
database) and the frontend (every screen: landing, auth, dashboard, directory,
messaging, reviews, bookmarks, recommendations) are implemented and wired
together — no more `window.storage`, no more simulated auth.

## What's implemented

- **Database schema** (`prisma/schema.prisma`): Users, Messages, MessageReads,
  Reviews, Bookmarks, Recommendations, plus the NextAuth tables.
- **Real authentication**:
  - Google OAuth (real, via NextAuth)
  - Email + password, hashed with bcrypt and checked server-side
- **Every screen, as real pages/components**, calling the real API instead of
  browser storage:
  - `/` — landing page
  - `/login`, `/signup` — real auth forms
  - `/onboarding` — role selection + initial profile setup (runs once, right
    after signup, for both Google and credentials accounts)
  - `/app` — the main app shell: Dashboard, Directory (search/filter +
    supervisor detail with live reviews), Bookmarks, Messages (WhatsApp-style
    chat, polls for near-live delivery), My Profile, and — for
    supervisors — Recommendations (send/receive student recommendations)
- **`middleware.ts`** protects `/app/*` and `/onboarding` server-side —
  logged-out visitors are redirected to `/login` automatically.

## What's NOT done (and needs your input)

- **Real email delivery for signup verification.** The signup route creates
  the account but doesn't send anything — plug in Resend/SendGrid/Postmark
  inside `app/api/auth/signup/route.ts` if you want a real verification email.
- **Real-time messaging.** Messages currently work by polling
  `/api/conversations` every 6 seconds (same approach the original artifact
  used). For instant delivery, swap in Pusher, Supabase Realtime, or a
  websocket server.
- **File/image uploads** (avatars) aren't wired up — add a storage provider
  (S3, Cloudinary, Supabase Storage) if you want real photo uploads.
- **I have never run this code.** This sandbox has no network access, so
  I couldn't run `npm install`, connect to a database, or start the dev
  server. Everything here is carefully written and internally consistent
  (imports checked, braces balanced, types aligned) but the *first real test*
  happens on your machine. Expect to debug a small thing or two on first run.

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up Postgres.** Any Postgres works — local, Supabase, Neon, Railway, etc.
   Copy the env template and fill in your real values:
   ```bash
   cp .env.example .env
   ```
   - `DATABASE_URL` — your Postgres connection string
   - `NEXTAUTH_SECRET` — generate with `openssl rand -base64 32`
   - `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — from Google Cloud Console
     (OAuth consent screen + credentials, redirect URI:
     `http://localhost:3000/api/auth/callback/google`)

3. **Run the migration** — this creates every table from `schema.prisma`:
   ```bash
   npx prisma migrate dev --name init
   ```

4. **Run it**
   ```bash
   npm run dev
   ```
   Visit `http://localhost:3000`.

## Project structure

```
app/
  page.tsx                landing page
  login/page.tsx           real login (Google + email/password)
  signup/page.tsx          real signup (creates account, then signs in)
  onboarding/page.tsx      role selection + initial profile setup
  app/page.tsx             the main app (renders AppShell)
  api/                     every backend route (see table below)
components/
  ui.tsx                   shared design-system atoms (Card, Badge, Avatar, etc.)
  TopNav.tsx                nav bar + notification bell
  Dashboard.tsx, Directory.tsx, SupervisorDetail.tsx,
  Messages.tsx, MyProfile.tsx, Bookmarks.tsx,
  Recommendations.tsx, ProfileModal.tsx, RecommendModal.tsx
  AppShell.tsx              ties everything together (tabs, data loading)
lib/
  api.ts                   typed fetch client used by every component
  theme.ts                 colors, fonts, reference data, small helpers
  auth.ts, prisma.ts, session.ts   backend plumbing
```

## API route reference

| Route | Method | Purpose |
|---|---|---|
| `/api/auth/signup` | POST | Create account (name, email, password) |
| `/api/auth/[...nextauth]` | GET/POST | NextAuth — Google + credentials sign-in |
| `/api/users/me` | GET / PATCH | Get/update your own profile (role, bio, etc.) |
| `/api/users/:id` | GET | View another user's public profile |
| `/api/supervisors` | GET | Directory search (`?q=&department=&area=&accepting=`) |
| `/api/bookmarks` | GET / POST | List / toggle saved supervisors |
| `/api/conversations` | GET | All conversations + unread counts |
| `/api/messages/:contactId` | GET / POST | Read a thread (marks it read) / send a message |
| `/api/reviews/:supervisorId` | GET / POST | List reviews / submit-or-update your review |
| `/api/recommendations` | GET / POST | List (`?type=received|sent`) / send a recommendation |
| `/api/reads/recommendations` | GET / POST | Unread count / mark recommendations read |

All routes (except signup and NextAuth's own routes) require a logged-in session —
they call `getCurrentUser()` from `lib/session.ts` and return 401 if there isn't one.

