# Technical Debt & Deferred Items — GapGuru

> **Last Updated:** 2026-12-12

## Active & Resolved Technical Debt (Hackathon Tracking)

| ID | Area | Description | Status | Priority |
|---|---|---|---|---|
| TD-01 | Database / Alembic | `alembic.ini`, `migrations/env.py`, and initial migration (`b9f4df04e27f`) implemented. | **Resolved** (Milestone 2) | High |
| TD-02 | Database / Session | `apps/api/app/db/database.py` and 11 SQLAlchemy models implemented. | **Resolved** (Milestone 2) | High |
| TD-03 | Auth / Security | Custom JWT auth (`core/security.py`, ADR-001) and ownership checks implemented. | **Resolved** (Milestone 2) | High |
| TD-04 | Frontend UI | `apps/web` routes, `ThemeContext`, `AppStateContext`, and typed `apiClient` implemented. | **Resolved** (Milestones 2–6) | High |
| TD-05 | Frontend Testing | Vitest + React Testing Library configured (`npm test` -> 2 files, 6 tests passing). Playwright E2E remains optional/manual. | **Resolved (Unit/RTL)** | Medium |
| TD-06 | Security / Rate Limiting | AI endpoint rate limiting implemented in `apps/api/app/core/rate_limit.py`. | **Resolved** (Milestone 7) | Medium |
| TD-07 | Docs Naming | `Agents_hackthon.md` references root `SRS.md`, while the actual spec is `docs/SRS_GapGuru_Final.md`. | **Open** | Low |
| TD-08 | Config / Secrets | `apps/api/.env` and `apps/web/.env.local` are not populated on this local machine (only `.env.example` committed). Local backend runs on SQLite `apps/api/gapguru.db`; live Gemini AI calls locally require adding `GEMINI_API_KEY` & `GEMINI_MODEL` to `apps/api/.env`. | **Open (Local Dev)** | Medium |
| TD-09 | Browser Automation | Automated Chrome DevTools test timed out awaiting manual `"Allow remote debugging?"` approval in Chrome; verify live UI manually or approve remote debugging before re-running browser subagent. | **Open (Tooling)** | Low |
| TD-10 | Repo Hygiene | `docs/images/` is currently untracked locally; decide whether to commit or delete before final submission. | **Open** | Low |

## Intentionally Deferred (Post-Hackathon per SRS Section 14)
- PDF upload, text extraction, OCR, and document Q&A
- Server-side / Whisper voice-based multilingual tutor & speech recognition *(browser-native Web Speech API TTS/STT added in `3be4bbf` as zero-infra differentiator)*
- Teacher/institution dashboards & LMS integrations
- Vector databases, RAG, Redis, Celery, microservices, multi-agent orchestration
- Advanced gamification, leaderboards, and native mobile apps
