# Repo Memory & Session Handoff — GapGuru

> **Last Updated:** 2026-12-11  
> **User:** Rasika Babe (**Member 3 — Backend & Integration Owner**)  
> **Communication Rule:** Always address the user as **"Rasika Babe"** (from `agents_hackthon.md`).  
> **GitHub Repository:** `https://github.com/Sayali283/GapGuru.git` (`main` branch)

---

## 1. Project Context & Scope
- **Product:** GapGuru — AI-powered personalised learning platform for college students (24-hour hackathon MVP, 3-person team).
- **Flagship Feature:** **MINDTRACE** (`created -> awaiting_reasoning -> diagnosis_pending -> diagnosed -> challenge_presented -> awaiting_teachback -> teachback_evaluated -> transfer_pending -> completed`).
- **Subjects:** Python Programming, DBMS, Statistics.
- **Languages:** English (`en`), Hindi (`hi`), Marathi (`mr`).
- **Specs:**
  - Execution SRS: [docs/SRS_GapGuru_Final.md](../SRS_GapGuru_Final.md)
  - PRD: [docs/PRD_GapGuru_Final.md](../PRD_GapGuru_Final.md)
  - Agent Rules: [agents_hackthon.md](../../agents_hackthon.md)

## 2. Team Ownership
- **Member 1 (Frontend):** `apps/web` (Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui).
- **Member 2 (AI):** `apps/api/app/ai/` (`GeminiAdapter`, versioned prompts under `apps/api/app/ai/prompts/`).
- **Member 3 (Rasika Babe — Backend & Integration Owner):** `apps/api` (FastAPI, Pydantic, SQLAlchemy 2.x, Alembic, Supabase JWT auth, ownership checks, deterministic scoring, skill gaps, MINDTRACE state machine, seed script, CI/CD, Render/Vercel deployment, shared API contracts).

## 3. Current Repository State
- **Latest pushed commit on `main`:** `f0aa8fb` (`fix(ci): ignore generated Next.js files in ESLint and git`).
- **GitHub Actions CI:** Passing ✅ (both `Backend (FastAPI)` and `Frontend (Next.js)`).
- **Backend (`apps/api`):**
  - `.venv` created with Python 3.14.6 (`pip install -e ".[dev]"`).
  - `GET /api/v1/health` implemented in `apps/api/app/api/v1/endpoints/health.py`.
  - Standard SRS error envelope + `X-Request-ID` middleware in `apps/api/app/core/errors.py` and `apps/api/app/main.py`.
  - Unit test `apps/api/tests/unit/test_health.py` passes (`pytest tests/unit -v` -> 1 passed).
- **Frontend (`apps/web`):**
  - `npm install` completed; `npm run lint`, `npm run typecheck`, and `npm run build` all pass (11 static pages).
  - Placeholder routes created for `/`, `/login`, `/register`, `/dashboard`, `/subjects`, `/assessment`, `/tutor`, `/mindtrace`.

## 4. Environment & Tooling Notes (Windows)
- **Pytest / asyncio in Windows Sandbox:** `asyncio` on Windows creates an internal loopback socketpair that hangs inside the restricted sandbox; run `pytest` with `BypassSandbox: true`.
- **Next.js build in Windows Sandbox:** `next build` can hit transient `EPERM: operation not permitted, mkdir ...`; re-running in the sandbox resolves it.
- **ESLint:** `apps/web/eslint.config.mjs` must keep `.next/**`, `out/**`, `build/**`, and `next-env.d.ts` in `ignores`.

## 5. Immediate Next Step (New Session Tomorrow)
Start **Milestone 2 (Hours 02–05: Auth, Database Schema & Seed Data)** on a feature branch (`feature/auth-db-seed`):
1. Collect Supabase credentials (`DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) and `GEMINI_API_KEY` / `GEMINI_MODEL` into local `.env` (never commit).
2. Implement Supabase JWT validation (`apps/api/app/core/security.py`).
3. Initialize Alembic `migrations/env.py` + `script.py.mako` and create all 11 SQLAlchemy 2.x tables + initial migration.
4. Create `apps/api/scripts/seed_demo_data.py` (Python, DBMS, Statistics + diagnostic MCQs + MINDTRACE items).
5. Implement `GET/PATCH /api/v1/users/me`, `GET /api/v1/subjects`, `GET /api/v1/subjects/{subject_id}/topics` + Pytest auth/ownership tests.
