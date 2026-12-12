# Project Progress — GapGuru (24-Hour Hackathon)

> **User:** Member 2 (Rasika Babe — AI Owner)  
> **Last Updated:** 2026-12-12 (`main` @ `89e8007`)

## Milestone Tracker

| Milestone | Window | Status | Primary Owner(s) | Key Deliverables |
|---|---|---|---|---|
| 1. Foundation | Hours 00–02 | **Done** | Repo Bootstrap | Monorepo (`apps/api`, `apps/web`), `.env.example`, `.gitignore`, CI, `GET /api/v1/health` |
| 2. Auth & Data | Hours 02–05 | **Done** | Member 3 | 11 SQLAlchemy models, Alembic (`b9f4df04e27f`), `seed_demo_data.py`, `/auth/*`, `/users/me`, `/subjects` (ADR-001) |
| 3. Assessment & Skill Gaps | Hours 05–08 | **Done** | Member 3 + Member 1 | `/assessments/generate`, `/assessments/{id}`, `/submit`, `/skills/insights`, `/skills/gaps` |
| 4. Multilingual Tutor (AI) | Hours 08–11 | **Done** | **Member 2** + Member 3 + Member 1 | `GeminiAdapter` (`HttpOptions` timeout + retry + quota), `prompts/tutor/` (`tutor-v3`, `en`/`hi`/`mr`, skill-gap context), Past Conversations, New Chat, auto-scroll |
| 5. MINDTRACE AI & Core | Hours 11–16 | **Done** | **Member 2** + Member 3 | Structured diagnosis, targeted challenge, teach-back rubric eval, state machine, deterministic outcome, `topicId` on map |
| 6. MINDTRACE UI & Dashboard | Hours 16–18 | **Done** | Member 1 + Member 3 | Full 6-stage MINDTRACE UI, 60fps 3D Canvas Solar System Star Map, dashboard next-action recommendations |
| 7. Integration & Testing | Hours 18–20 | **Done** | All | 18 Pytest tests (unit + integration + mocked Gemini + fresh DB `conftest.py`), Vitest + RTL (`2 passed`), AI rate limiting, CI green |
| 8. Deployment & Smoke Test | Hours 20–24 | **In Progress** | Member 3 + All | Render live; Vercel `gapguru-y3gw` needs Sayali to check/promote `main` (`89e8007`) in Vercel dashboard, then final live smoke test + demo rehearsal |

## Member 2 (AI) P0 Checklist
- [x] Verify `GEMINI_API_KEY` & `GEMINI_MODEL` quota/availability
- [x] `GeminiAdapter` with structured JSON output, `HttpOptions` timeout, and max 2 retries
- [x] Versioned prompt files under `apps/api/app/ai/prompts/tutor/` (`tutor-v3`) and `mindtrace_prompts.py`
- [x] Multilingual Tutor (`en`, `hi`, `mr`) with topic/skill-gap context & strict language/direct-answer rules
- [x] MINDTRACE Diagnosis, Challenge, Teach-back evaluation, and Transfer verification
- [x] Pytest unit & integration tests with mocked Gemini responses (timeout, quota, malformed output, idempotency)
