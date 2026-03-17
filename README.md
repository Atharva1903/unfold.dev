# Unfold.dev

> Your idea. The right team. Built right.

A two-sided platform where idea owners post startup ideas and developers apply,
sign NDAs, and collaborate in a full project workspace.

---

## Quick Start

### Prerequisites
- Node.js 20+
- Docker Desktop (for local Postgres + Redis)
- npm 10+

### 1. Clone and install
```bash
git clone https://github.com/your-org/unfold-dev.git
cd unfold-dev
npm install
```

### 2. Start local services (Postgres + Redis)
```bash
docker compose up -d
```

### 3. Set up environment variables
```bash
# API
cp apps/api/.env.example apps/api/.env

# Web
cp apps/web/.env.example apps/web/.env.local

# DB package
cp packages/db/.env.example packages/db/.env
```
Fill in your values. At minimum you need `DATABASE_URL`, `DIRECT_URL`, `JWT_ACCESS_SECRET`,
`JWT_REFRESH_SECRET`, `GITHUB_CLIENT_ID`, and `GITHUB_CLIENT_SECRET`.

Generate JWT secrets:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 4. Run database migrations + seed
```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

### 5. Start development servers
```bash
npm run dev
```

| Service | URL |
|---------|-----|
| Frontend (Next.js) | http://localhost:3000 |
| Backend API (Express) | http://localhost:4000 |
| API Health Check | http://localhost:4000/health |
| Database UI (Prisma Studio) | `npm run db:studio` → http://localhost:5555 |
| Redis UI | http://localhost:8081 |

### Test accounts (after seed)
| Role | Email | Password |
|------|-------|----------|
| Idea Owner | owner@unfold.dev | Password123! |
| Developer | dev@unfold.dev | Password123! |

---

## Project Structure

```
unfold-dev/
├── apps/
│   ├── web/          # Next.js 14 — frontend
│   └── api/          # Express + Socket.io — backend
├── packages/
│   └── db/           # Prisma schema + client (shared)
├── .github/
│   └── workflows/    # GitHub Actions CI
└── docker-compose.yml
```

## Tech Stack
- **Frontend**: Next.js 14, Tailwind CSS, shadcn/ui, Zustand, TanStack Query
- **Backend**: Node.js, Express, Socket.io, BullMQ
- **Database**: PostgreSQL (Supabase), Prisma ORM
- **Cache / Queue**: Redis
- **Auth**: JWT (RS256), GitHub OAuth
- **e-Signature**: DocuSign (Sprint 3)
- **Email**: Resend
- **Deploy**: Vercel (web) + Railway (api)

## Sprint Plan
| Sprint | Weeks | Focus |
|--------|-------|-------|
| 1 | 1–2 | Auth, DB, project scaffold ← **YOU ARE HERE** |
| 2 | 3–4 | Idea feed and posting |
| 3 | 5–6 | Applications and DocuSign NDA |
| 4 | 7–8 | Project workspace + Kanban |
| 5 | 9–10 | Real-time chat + notifications |
| 6 | 11–12 | Polish, QA, production deploy |

## Documents
- `UNF-SRS-001` — Software Requirements Specification
- `UNF-SDLC-001` — SDLC Plan

---

© 2026 Unfold Labs Inc.
