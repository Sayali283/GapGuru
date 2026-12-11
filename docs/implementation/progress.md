# Project Progress — GapGuru (24-Hour Hackathon)

> **User:** Member 2 (Rasika Babe — AI Owner)  
> **Last Updated:** 2026-12-11 (End of Day 1)

## Milestone Tracker

| Milestone | Window | Status | Primary Owner(s) | Key Deliverables |
|---|---|---|---|---|
| 1. Foundation | Hours 00–02 | **Done** | Repo Bootstrap (Done) | Monorepo (`apps/api`, `apps/web`), `.env.example`, `.gitignore`, CI, `GET /api/v1/health`, route placeholders |
| 2. Auth & Data | Hours 02–05 | Pending | Member 3 | Supabase JWT validation, 11 SQLAlchemy models, Alembic migration, `seed_demo_data.py`, `/users/me`, `/subjects` |
| 3. Assessment & Skill Gaps | Hours 05–08 | Pending | Member 3 + Member 1 | `/assessments/generate`, `/assessments/{id}`, `/submit`, `/skills/insights`, `/skills/gaps` |
| 4. Multilingual Tutor (AI) | Hours 08–11 | **Next for Member 2** | **Member 2** + Member 3 + Member 1 | `GeminiAdapter`, versioned prompts (`en`, `hi`, `mr`), tutor generation, timeout/retry/error handling |
| 5. MINDTRACE AI & Core | Hours 11–16 | **Next for Member 2** | **Member 2** + Member 3 | Structured diagnosis, targeted challenge, teach-back rubric eval, distinct transfer question (M2); state machine & DB (M3) |
| 6. MINDTRACE UI & Dashboard | Hours 16–18 | Pending | Member 1 + Member 3 | Full MINDTRACE journey UI, Map integration, next-action recommendations |
| 7. Integration & Testing | Hours 18–20 | Pending | All | Pytest (including mocked Gemini failure tests), Vitest, Playwright, security/ownership audit |
| 8. Deployment & Smoke Test | Hours 20–24 | Pending | Member 3 + All | Render (API) + Vercel (Web), CORS, deployed end-to-end smoke test, demo rehearsal |

## Member 2 (AI) P0 Checklist
- [ ] Verify `GEMINI_API_KEY` & `GEMINI_MODEL` quota/availability
- [ ] `GeminiAdapter` with structured JSON output, timeout, and max 2 retries
- [ ] Versioned prompt files under `apps/api/app/ai/prompts/tutor/` and `mindtrace/`
- [ ] Multilingual Tutor (`en`, `hi`, `mr`) with topic/skill-gap context
- [ ] MINDTRACE Diagnosis (structured JSON, grounded evidence, clarifying question when insufficient)
- [ ] MINDTRACE Challenge (targeted counterexample/analogy/guided question/worked example)
- [ ] MINDTRACE Teach-back evaluation (rubric scores 0..1, strengths, remaining confusion, `ready_for_transfer`)
- [ ] MINDTRACE Transfer question generation (distinct scenario)
- [ ] Pytest unit tests with mocked Gemini responses (timeout, quota, malformed output)
