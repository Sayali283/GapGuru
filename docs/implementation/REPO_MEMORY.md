# Repo Memory & Session Handoff — GapGuru

> **Last Updated:** 2026-12-12  
> **User:** Rasika Babe (**Member 2 — AI Owner**)  
> **Communication Rule:** Always address the user as **"Rasika Babe"** (from `Agents_hackthon.md`).  
> **GitHub Repository:** `https://github.com/Sayali283/GapGuru.git` (`main` branch, HEAD `3be4bbf`)  
> **Live Frontend URL:** `https://gapguru-y3gw.vercel.app`

---

## 1. Project Context & Scope
- **Product:** GapGuru — AI-powered personalised learning platform for college students (24-hour hackathon MVP, 3-person team).
- **Flagship Feature:** **MINDTRACE** (`created -> awaiting_reasoning -> diagnosis_pending -> diagnosed -> challenge_presented -> awaiting_teachback -> teachback_evaluated -> transfer_pending -> completed`).
- **Subjects:** Python Programming, DBMS, Statistics.
- **Languages:** English (`en`), Hindi (`hi`), Marathi (`mr`).
- **Specs:**
  - Execution SRS: [docs/SRS_GapGuru_Final.md](../SRS_GapGuru_Final.md)
  - PRD: [docs/PRD_GapGuru_Final.md](../PRD_GapGuru_Final.md)
  - Agent Rules: [Agents_hackthon.md](../../Agents_hackthon.md)

## 2. Team Ownership
- **Member 1 (Frontend):** `apps/web` (Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui).
- **Member 2 (Rasika Babe — AI Owner):** `apps/api/app/ai/` and agreed AI service files, plus multilingual Tutor voice UX:
  - `GeminiAdapter` (Google Gemini only, `GEMINI_MODEL`, `GEMINI_API_KEY`, explicit timeouts, max 2 retries, structured JSON output + Pydantic validation, recoverable error handling).
  - Versioned prompts under `apps/api/app/ai/prompts/tutor/` and `apps/api/app/ai/prompts/mindtrace/` (`mindtrace_prompts.py`).
  - Multilingual AI Tutor logic (`en`, `hi`, `mr`) with topic/skill-gap context + browser-native **Read Aloud (TTS)** & **Mic Input (STT)** (`apps/web/src/lib/speech.ts`, `apps/web/src/hooks/useSpeechTutor.ts`, `apps/web/src/app/(student)/tutor/page.tsx`).
  - MINDTRACE AI stages: structured misconception diagnosis, targeted challenge generation, teach-back rubric evaluation, and distinct transfer question generation (deterministic scoring/state transitions in `apps/api/app/services/mindtrace_engine.py`).
  - Pytest unit/integration tests with mocked Gemini responses + Vitest frontend tests.
- **Member 3 (Backend & Integration Owner):** `apps/api` core, DB models, Alembic migrations, custom JWT auth (ADR-001), ownership checks, deterministic scoring, skill gaps, MINDTRACE state machine, seed script, CI/CD, and Render/Vercel deployment.

## 3. Current Repository State (as of 2026-12-12)
- **Milestones 1–7:** Done. **Milestone 8 (Deployment & Smoke Test):** In Progress (live on Vercel/Render; awaiting redeploy of latest `main` `3be4bbf` if manual deploy).
- **Latest Pushed Commit (`3be4bbf` on `origin/main`):**
  - **Multilingual Tutor Voice Controls:** Added `stripMarkdownForSpeech`, `getSpeechLocale` (`en-IN`, `hi-IN`, `mr-IN`), `pickBestVoice` (`mr` → `hi-IN` fallback) in `apps/web/src/lib/speech.ts`; `useSpeechTutor` hook in `apps/web/src/hooks/useSpeechTutor.ts`; Listen/Stop & Mic buttons in `apps/web/src/app/(student)/tutor/page.tsx`.
  - **3D Star Map Light Theme Fix:** Updated `html.light .bg-[#02050d]` rules in `apps/web/src/app/globals.css` so floating node labels and 3D controls render with black text (`#0f172a`) on light frosted pills (`rgba(255, 255, 255, 0.92)`) while keeping the 3D space canvas dark.
  - **Frontend Verification (`apps/web`):** `npm run lint` passed, `npm run typecheck` passed, `npm test` passed (**2 test files, 6 tests** including `tests/speech-and-tutor-voice.test.tsx`), `npm run build` passed (**14/14** static pages).
- **Untracked local folder:** `docs/images/` (left untracked outside git).

## 4. Environment & Tooling Notes (Windows)
- **Pytest / asyncio in Windows Sandbox:** `asyncio` on Windows creates an internal loopback socketpair that hangs inside the restricted sandbox; run `pytest` with `BypassSandbox: true`.
- **Git commits/pushes in Windows Sandbox:** `.git/index.lock` creation is blocked inside the sandbox; run `git add` / `git commit` / `git push` with `BypassSandbox: true`.
- **Next.js build in Windows Sandbox:** `next build` can hit transient `EPERM: operation not permitted, mkdir ...`; re-running in the sandbox resolves it.
- **Local Servers:** Running `uvicorn` (`127.0.0.1:8000`) and `next start` (`localhost:3000`) with `BypassSandbox: true` makes them reachable from the user's browser. Note `apps/api/.env` is not present locally (uses `apps/api/gapguru.db` SQLite; live Gemini calls require `GEMINI_API_KEY` & `GEMINI_MODEL` in `apps/api/.env`).
- **ESLint:** `apps/web/eslint.config.mjs` must keep `.next/**`, `out/**`, `build/**`, and `next-env.d.ts` in `ignores`.
