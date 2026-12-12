# Project Progress — GapGuru (24-Hour Hackathon)

> **User:** Member 2 (Rasika Babe — AI Owner)  
> **Last Updated:** 2026-12-12

## Milestone Tracker

| Milestone | Window | Status | Primary Owner(s) | Key Deliverables |
|---|---|---|---|---|
| 1. Foundation | Hours 00–02 | **Done** | Repo Bootstrap | Monorepo (`apps/api`, `apps/web`), `.env.example`, `.gitignore`, CI, `GET /api/v1/health` |
| 2. Auth & Data | Hours 02–05 | **Done** | Member 3 | 11 SQLAlchemy models, Alembic (`b9f4df04e27f`), `seed_demo_data.py`, `/auth/*`, `/users/me`, `/subjects` (see ADR-001) |
| 3. Assessment & Skill Gaps | Hours 05–08 | **Done** | Member 3 + Member 1 | `/assessments/generate`, `/assessments/{id}`, `/submit`, `/skills/insights`, `/skills/gaps` |
| 4. Multilingual Tutor (AI) | Hours 08–11 | **Done** | **Member 2** + Member 3 + Member 1 | `GeminiAdapter` (timeout + retry + quota), `prompts/tutor/` (`tutor-v3`, `en`/`hi`/`mr`, skill-gap context), Past Conversations & auto-scroll, browser-native Read Aloud (TTS) & Mic (STT) (`3be4bbf`) |
| 5. MINDTRACE AI & Core | Hours 11–16 | **Done** | **Member 2** + Member 3 | Structured diagnosis, targeted challenge, teach-back rubric eval, state machine & deterministic outcome |
| 6. MINDTRACE UI & Dashboard | Hours 16–18 | **Done** | Member 1 + Member 3 | Full 6-stage MINDTRACE UI, 3D Star Map (`mindtrace/map`), light-mode Star Map black-text pill fix (`3be4bbf`), dashboard next-action recommendations |
| 7. Integration & Testing | Hours 18–20 | **Done** | All | 18 Pytest tests (unit + integration + mocked Gemini), Vitest + RTL (`2 files, 6 tests`), AI rate limiting, CI green |
| 8. Deployment & Smoke Test | Hours 20–24 | **In Progress** | Member 3 + All | Live at `https://gapguru-y3gw.vercel.app`; local full-stack (`localhost:3000` + `127.0.0.1:8000`) verified; commit `3be4bbf` pushed to `origin/main` |

## Member 2 (AI) P0 & Polish Checklist
- [x] Verify `GEMINI_API_KEY` & `GEMINI_MODEL` quota/availability
- [x] `GeminiAdapter` with structured JSON output, `HttpOptions` timeout, and max 2 retries
- [x] Versioned prompt files under `apps/api/app/ai/prompts/tutor/` and `mindtrace_prompts.py`
- [x] Multilingual Tutor (`en`, `hi`, `mr`) with topic/skill-gap context & direct-answer rules
- [x] MINDTRACE Diagnosis, Challenge, Teach-back evaluation, and Transfer verification
- [x] Pytest unit & integration tests with mocked Gemini responses (timeout, quota, malformed output, idempotency)
- [x] Browser-native multilingual Read Aloud (TTS) & Voice Input (STT) in Tutor + Vitest tests (`3be4bbf`)
- [x] 3D Star Map Light Mode text contrast fix (`3be4bbf`)
