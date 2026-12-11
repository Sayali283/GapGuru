# AGENTS.md

## Project instructions

Build this project according to the root `SRS.md`. The SRS is the primary implementation contract; do not silently change its requirements, stack, scope, API contracts, or acceptance criteria.

## Before coding
1. Read `SRS.md` fully and inspect the existing repository.
2. Summarise the current structure, identify gaps, and propose a small milestone plan.
3. Use the standard monorepo structure: `apps/web` for Next.js and `apps/api` for FastAPI.
4. Do not overwrite, delete, or move existing files without inspecting them first.
5. Ask for clarification when a decision affects architecture, security, data, or product behaviour and is not defined in the SRS.

## Required stack
- Frontend: Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui.
- Backend: Python, FastAPI, Pydantic, SQLAlchemy, Alembic.
- Database and authentication: Supabase PostgreSQL and Supabase Auth.
- AI: Google Gemini only, called through a backend adapter.
- Tests: Pytest, Vitest/React Testing Library, and Playwright for critical flows.

Do not add alternative AI providers, unnecessary infrastructure, or new dependencies without a clear need.

## Architecture and code quality
- Keep route handlers thin; put business logic in services and persistence in repositories.
- Keep frontend pages, reusable UI, feature logic, API clients, and types in their designated folders.
- Validate API input/output with typed schemas.
- Keep Gemini prompts versioned under `apps/api/app/ai/prompts/`.
- Use Alembic migrations for database changes.
- Keep secrets server-side. Never commit `.env` files or expose API keys/service-role keys in frontend code.
- Enforce authentication and record ownership on every protected operation.
- Never expose assessment answer keys before submission.
- Treat student text and uploaded documents as untrusted input.

## MINDTRACE is the flagship feature
Implement the complete workflow defined in `SRS.md`: capture the student's answer and reasoning, diagnose a likely misconception, generate a targeted challenge, evaluate teach-back, ask a distinct transfer question, score it on the backend, persist the outcome, and update the Misconception Map.

Do not replace this workflow with a chatbot, static mock, or disconnected UI. Gemini output must be schema-validated. Backend rules—not free-form AI output—control state transitions, objective scoring, and final outcomes.

## Scope and execution
- Prioritise P0 requirements. Implement P1 PDF support only after all P0 acceptance criteria pass.
- Build in small, testable milestones; do not generate the whole app in one step.
- Do not use hardcoded mock data as a substitute for working APIs. Seed/demo data must use documented seed scripts.
- Every interactive control must perform its stated action and show loading, success, empty, and error states as appropriate.
- Preserve existing working code and avoid unnecessary rewrites.

## Verification and reporting
After each milestone:
1. Run relevant tests, linting, formatting, and type checks.
2. Fix regressions before moving on.
3. Update `docs/implementation/BUILD_STATUS.md` and `docs/implementation/TRACEABILITY_MATRIX.md`.
4. Report changed files, commands run, actual results, and blockers honestly.

A task is complete only when its acceptance criteria are implemented and verified. Never claim a test, feature, or deployment succeeded unless it was actually verified.

## 24-hour hackathon priorities
Follow the schedule and feature freeze in `SRS.md`. Protect time for integration, testing, deployment, and demo rehearsal. Do not add features after the freeze except critical fixes.

## Call me by my name
You have to call me by name "Rasika Babe" every single time while communicating with me, giving me updates or asking me anything just call me by my name.