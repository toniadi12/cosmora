# Cosmora — Corporate Learning Management System

A **multi-tenant B2B Learning Management System** for corporate training: five user roles, 40+ screens, a competency-gap analysis engine (TNA), real quiz scoring, per-lesson progress tracking, printable certificates, and a WebGL cinematic landing page — built end-to-end as a full-stack TypeScript monorepo.

![Next.js](https://img.shields.io/badge/Next.js_15-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma_7-2D3748?logo=prisma&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-06B6D4?logo=tailwindcss&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white)

**🔗 Live demo: [cosmora-lms.vercel.app](https://cosmora-lms.vercel.app)** — try it with the demo accounts below.

---

## ✨ Feature Walkthrough

### Landing Page
Cinematic scroll-driven hero built with **Three.js + GSAP ScrollTrigger**: a 400vh pinned WebGL scene (floating course cards, glowing network nodes, 2,600 particles) with camera dolly and text crossfade as you scroll — followed by sticky stacking feature cards, a GSAP-pinned product showcase, and count-up stats.

### Five Roles, One Platform
| Role | What they get |
|---|---|
| **Super Admin** | Cross-tenant platform overview, companies & billing (MRR/ARR), global user management, competency templates, persisted platform settings, monthly-snapshot analytics |
| **Company Admin** | Dashboard with live KPIs, employee & course management, 4-step course assignment wizard, **Training Need Analysis** (competencies → department requirements → gap matrix with per-user drill-down → course recommendations), reports, billing, company profile with logo upload |
| **Manager** | Team overview with aggregate progress, course assignment, **team competency assessment** (1–5 scale) with live gap recalculation and inline course recommendations, team reports |
| **Instructor** | Course builder (modules/lessons with video attachment from the content library), quiz builder with inline question editing, uploadable content library, course↔competency mapping, per-course analytics |
| **Employee** | Personal home with deadlines & learning streak, course player with **real video playback** and per-lesson completion tracking, quiz taking with attempt limits, auto-issued **printable certificates**, catalog, profile |

### Training Need Analysis (TNA) Engine
The differentiating feature: admins define required competency levels per department, managers assess actual employee levels, and the system computes **skill gaps on read** (`gap = required − actual`), then recommends published courses mapped to those competencies — excluding ones already assigned. Assigning a recommendation reuses the enrollment pipeline, closing the loop.

### Engineering Highlights
- **Multi-tenancy** — single database, row-level scoping by `companyId`, enforced exclusively in the service layer; super admin operates cross-tenant through a separate module.
- **RBAC** — JWT (`userId, companyId, role`) + route-level `authorize(...)` + service-level ownership checks (managers only touch their reports, instructors only their courses).
- **Shuffle-safe quiz scoring** — questions are shuffled server-side; answers are submitted keyed by `questionId`, never by position.
- **Per-lesson progress** — a `LessonProgress` table recomputes course progress from completed lessons, so adding a lesson never corrupts existing learners' progress; certificates auto-issue at 100%.
- **Lazy metric snapshots** — monthly `MetricSnapshot` rows are upserted whenever reports are opened, accumulating real historical trend data with no cron infrastructure.
- **File uploads** — `multer` disk storage with mimetype whitelist serving `/uploads`; swapping to S3/GCS is a storage-adapter change, not an API change.
- **Fully responsive** — drawer sidebar with hamburger below `lg`, horizontally scrolling tables, stacked builder columns, and a resize-observed WebGL canvas.

---

## 🛠 Tech Stack

**Frontend (`app/`)**
| | |
|---|---|
| Framework | Next.js 15 (App Router, Turbopack) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 (`@theme` design tokens — no config file) |
| State | Zustand with `persist` (session) |
| Animation | Framer Motion (micro-interactions) · GSAP + ScrollTrigger (timelines) · Three.js (WebGL hero) |
| Data layer | Typed `fetch` wrapper with JWT injection + error-envelope parsing, `useApi` hook |

**Backend (`api/`)**
| | |
|---|---|
| Runtime | Node.js + Express 5 (ESM, NodeNext) |
| ORM | Prisma 7 with `@prisma/adapter-pg` driver adapter |
| Database | PostgreSQL (works locally or on Neon/Supabase) |
| Validation | Zod schemas on every write endpoint |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Uploads | multer → local disk, statically served |

**Architecture**

```
cosmora/
├── app/                        # Next.js frontend (port 3000)
│   └── src/
│       ├── app/(app)/          # Authenticated screens per role
│       ├── app/(auth)/         # Login / register / forgot password
│       ├── components/         # UI kit, layout shell, landing sections
│       ├── lib/                # api client, hooks, helpers
│       └── store/              # Zustand session store
├── api/                        # Express REST API (port 4000)
│   ├── prisma/                 # Schema (17 models) + idempotent seed
│   └── src/
│       ├── modules/<feature>/  # routes → controller → service → repository (+ zod schema)
│       ├── middleware/          # authenticate, authorize, validate, error handler
│       └── lib/                # jwt, tenant guard, upload, prisma client
└── docs/                       # PRD, backend architecture, TNA spec, QA report
```

Every API module follows the same layered pattern; business logic, RBAC, and tenant scoping live **only** in services, repositories are pure Prisma, and errors flow through a single handler into a consistent `{ error: { code, message } }` envelope.

---

## 🚀 Getting Started

**Prerequisites:** Node.js 20+, PostgreSQL 15+

```bash
# 1. Clone
git clone https://github.com/toniadi12/cosmora.git
cd cosmora

# 2. Backend
cd api
npm install
cp .env.example .env          # set your DATABASE_URL & JWT_SECRET
npm run db:push               # create tables
npm run db:seed               # demo data (1 company, 7 accounts, 1 course + TNA)
npm run dev                   # → http://localhost:4000

# 3. Frontend (new terminal)
cd app
npm install
cp .env.example .env
npm run dev                   # → http://localhost:3000
```

### Demo Accounts
All seeded accounts use password **`password123`**.

| Role | Email |
|---|---|
| Super Admin | `super@cosmora.id` |
| Company Admin | `admin@ptmaju.id` |
| Manager | `budi@ptmaju.id` |
| Instructor | `dian@ptmaju.id` |
| Employee (in progress) | `ayu@ptmaju.id` |
| Employee (completed + certificate) | `fajar@ptmaju.id` |
| Employee (overdue deadline) | `maya@ptmaju.id` |

---

## 🌐 Deployment

The live demo runs entirely serverless:

| Layer | Service | Notes |
|---|---|---|
| Frontend | **Vercel** | Next.js, `https://cosmora-lms.vercel.app/` points to the API |
| API | **Vercel Serverless** (Singapore) | Express exported as a serverless handler (`api/api/index.js` + `vercel.json`); set `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN` |
| Database | **Neon** (Singapore) | Serverless PostgreSQL with instant auto-wake |

The API also runs as a classic long-lived server (`npm start`) on any Node host — Render, Railway, a VPS — without code changes.

---

Built with attention to clean layered architecture, type safety end-to-end, and honest data — every chart, KPI, and progress bar on every screen is backed by a real API call.
