# Technical Debt & Deferred Items — GapGuru

> **Last Updated:** 2026-12-11

## Active Technical Debt (To Resolve During Hackathon)

| ID | Area | Description | Target Milestone | Priority |
|---|---|---|---|---|
| TD-01 | Database / Alembic | `alembic.ini` and `migrations/versions/` exist, but `migrations/env.py` and `script.py.mako` are not generated yet. | Milestone 2 | High |
| TD-02 | Database / Session | `apps/api/app/db/session.py` and SQLAlchemy `Base` are not yet implemented. | Milestone 2 | High |
| TD-03 | Auth / Security | Supabase JWT verification (`core/security.py`) and ownership dependencies are not yet implemented. | Milestone 2 | High |
| TD-04 | Frontend UI | `apps/web` currently has minimal route placeholders only; `shadcn/ui`, Supabase client (`lib/supabase/`), and typed API client (`lib/api/`) are not yet set up. | Milestones 2–3 | High |
| TD-05 | Frontend Testing | Vitest, React Testing Library, and Playwright are not yet installed/configured in `apps/web/package.json` or `.github/workflows/ci.yml`. | Milestone 7 | Medium |
| TD-06 | Security / Rate Limiting | Payload size limits and rate limiting on AI endpoints (`/tutor/.../messages`, `/mindtrace/...`) are not yet configured. | Milestone 7 | Medium |
| TD-07 | Docs Naming | `agents_hackthon.md` references root `SRS.md`, while the actual spec is `docs/SRS_GapGuru_Final.md`. Keep aligned or add a pointer if needed. | Low | Low |
| TD-08 | Config / Secrets | `.env` files are not yet populated locally with Supabase and Gemini credentials (only `.env.example` committed). | Milestone 2 | High |

## Intentionally Deferred (Post-Hackathon per SRS Section 14)
- PDF upload, text extraction, OCR, and document Q&A
- Voice-based multilingual tutor & speech recognition
- Teacher/institution dashboards & LMS integrations
- Vector databases, RAG, Redis, Celery, microservices, multi-agent orchestration
- Advanced gamification, leaderboards, and native mobile apps
