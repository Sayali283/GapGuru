# Repo Memory & Session Handoff — GapGuru

> **Last Updated:** 2026-12-11  
> **User:** Rasika Babe (**Member 2 — AI Owner**)  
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
- **Member 2 (Rasika Babe — AI Owner):** `apps/api/app/ai/` and agreed AI service files:
  - `GeminiAdapter` (Google Gemini only, `GEMINI_MODEL`, `GEMINI_API_KEY`, explicit timeouts, max 2 retries, structured JSON output + Pydantic validation, recoverable error handling).
  - Versioned prompts under `apps/api/app/ai/prompts/tutor/` and `apps/api/app/ai/prompts/mindtrace/`.
  - Multilingual AI Tutor logic (`en`, `hi`, `mr`) with topic/skill-gap context.
  - MINDTRACE AI stages: structured misconception diagnosis (with evidence or clarifying question), targeted challenge generation, teach-back rubric evaluation, and distinct transfer question generation (never scoring/state transitions—those stay deterministic in Member 3's backend).
  - Pytest unit tests with mocked Gemini responses (timeout, quota exhaustion, malformed JSON).
- **Member 3 (Backend & Integration Owner):** `apps/api` core, DB models, Alembic migrations, Supabase JWT auth, ownership checks, deterministic scoring, skill gaps, MINDTRACE state machine, seed script, CI/CD, and Render/Vercel deployment.

## 3. Current Repository State
- **Milestone 1 (Foundation)** was initialized and pushed to `main` (unblocking all 3 members).
- **GitHub Actions CI:** Passing ✅ (both `Backend (FastAPI)` and `Frontend (Next.js)`).
- **Backend (`apps/api`):**
  - `.venv` created with Python 3.14.6 (`pip install -e ".[dev]"`).
  - `GET /api/v1/health` implemented in `apps/api/app/api/v1/endpoints/health.py`.
  - Standard SRS error envelope + `X-Request-ID` middleware in `apps/api/app/core/errors.py` and `apps/api/app/main.py`.
  - Unit test `apps/api/tests/unit/test_health.py` passes (`pytest tests/unit -v` -> 1 passed).
- **Frontend (`apps/web`):**
  - `npm install` completed; `npm run lint`, `npm run typecheck`, and `npm run build` all pass (11 static pages).

## 4. Environment & Tooling Notes (Windows)
- **Pytest / asyncio in Windows Sandbox:** `asyncio` on Windows creates an internal loopback socketpair that hangs inside the restricted sandbox; run `pytest` with `BypassSandbox: true`.
- **Next.js build in Windows Sandbox:** `next build` can hit transient `EPERM: operation not permitted, mkdir ...`; re-running in the sandbox resolves it.
- **ESLint:** `apps/web/eslint.config.mjs` must keep `.next/**`, `out/**`, `build/**`, and `next-env.d.ts` in `ignores`.

## 5. Immediate Next Step for Rasika Babe (Member 2 — New Session Tomorrow)
Start on a feature branch (`feature/gemini-tutor` or `feature/gemini-adapter`):
1. Verify Gemini API access, `GEMINI_API_KEY`, and `GEMINI_MODEL` quota in local `apps/api/.env` (never commit `.env`).
2. Agree on Pydantic AI contract schemas (`TutorResponse`, `DiagnosisOutput`, `ChallengeOutput`, `TeachbackEvaluationOutput`) with Member 3.
3. Build `apps/api/app/ai/gemini_adapter.py` with explicit timeout (`AI_REQUEST_TIMEOUT_SECONDS`), max 2 retries (`AI_MAX_RETRIES`), and Pydantic validation.
4. Write versioned prompts under `apps/api/app/ai/prompts/tutor/` and `apps/api/app/ai/prompts/mindtrace/` supporting `en`, `hi`, and `mr`.
5. Implement Tutor & MINDTRACE AI services + Pytest unit tests with mocked Gemini responses (timeout, quota, malformed JSON).
