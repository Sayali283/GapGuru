# Technical Debt & Deferred Items — GapGuru

> **Last Updated:** 2026-12-12 (`main` @ `89e8007`)

## Resolved Technical Debt
- **TD-01 / TD-02 / TD-03 / TD-08:** Alembic `env.py`, SQLAlchemy 11-table schema, `seed_demo_data.py`, PBKDF2+HMAC auth (`ADR-001`), and Render/Vercel env config implemented.
- **TD-04:** Frontend UI, typed API client (`apps/web/src/lib/api/client.ts`), and student pages implemented.
- **TD-06:** In-memory sliding-window rate limiter (`apps/api/app/core/rate_limit.py`) added to AI endpoints.

## Remaining Active Technical Debt
| ID | Area | Description | Target | Priority |
|---|---|---|---|---|
| TD-05 | Frontend Testing | Vitest + RTL (`2 passed`) is configured; Playwright E2E critical-path automation is still pending (verified manually via browser smoke tests). | Post-Hackathon / Optional | Low |
| TD-07 | Docs Naming | `agents_hackthon.md` references root `SRS.md`, while the actual spec is `docs/SRS_GapGuru_Final.md`. | Low | Low |
| TD-09 | Auth Migration | Custom HMAC JWT (`ADR-001`) is used for hackathon MVP instead of Supabase Auth JWT verification (`core/security.py`). | Post-Hackathon | Medium |
| TD-10 | Backend Structure | `apps/api/app/api/v1/router.py` (~1,170 lines) contains business/DB logic directly instead of thin routes + services/repositories. | Post-Hackathon | Medium |
| TD-11 | Deployment Sync | `gapguru-y3gw.vercel.app` is still serving an older build despite Deploy Hook trigger; Sayali must check Vercel Deployments tab and promote `main` (`89e8007`). | Before Demo | **High** |

## Intentionally Deferred (Post-Hackathon per SRS Section 14)
- PDF upload, text extraction, OCR, and document Q&A
- Voice-based multilingual tutor & speech recognition
- Teacher/institution dashboards & LMS integrations
- Vector databases, RAG, Redis, Celery, microservices, multi-agent orchestration
- Advanced gamification, leaderboards, and native mobile apps
