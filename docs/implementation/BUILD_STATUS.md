# Build Status — GapGuru

Last updated: Phase A — AI Hardening & SRS Alignment (`feature/ai-hardening-tests`)

## Milestone Progress

| Milestone | Scope | Status | Owner | Notes |
|---|---|---|---|---|
| 1. Foundation | Monorepo (`apps/web`, `apps/api`), `.env.example`, CI, `/api/v1/health` | Done | Member 3 | `ruff`, `pytest`, `tsc`, `eslint`, `next build` verified |
| 2. Auth & Data | 11 DB tables, Alembic (`b9f4df04e27f`), seed data, `/auth/*`, `/users/me`, `/subjects` | Done (Custom JWT) | Member 3 | Uses PBKDF2 + HMAC JWT instead of Supabase Auth JWT |
| 3. Assessment | Diagnostic generation, answer-key hiding, deterministic scoring, skill gaps | Done | Member 3 + Member 1 | Verified in `tests/unit/test_core_flows.py` |
| 4. Gemini Tutor | `GeminiAdapter` (timeout + retry + quota handling), `prompts/tutor/` (`en`/`hi`/`mr`), skill-gap context | Done | Member 2 + Member 3 + Member 1 | Live on Vercel/Render; unit tests added |
| 5. MINDTRACE Core | State machine, diagnosis, challenge, teach-back, transfer, map | Done | Member 3 + Member 2 | 9-topic MINDTRACE implemented |
| 6. MINDTRACE UI & Dashboard | Full MINDTRACE learner journey, 3D Star Map, dashboard next action | Done | Member 1 + Member 3 | Live at `https://gapguru-y3gw.vercel.app` |
| 7. Integration & Tests | Backend AI/core Pytest (`16 passed`), Vitest, Playwright, rate limiting | In Progress | All | Backend AI & core tests pass; Vitest/Playwright & rate limits pending |
| 8. Deployment & Smoke Test | Render + Vercel live; `/tutor` smoke-tested; final E2E rehearsal | In Progress | Member 3 + All | Live on Vercel + Render; `favicon.ico` 404 & final E2E remaining |
