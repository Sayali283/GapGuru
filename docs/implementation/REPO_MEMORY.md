# Repo Memory & Session Handoff — GapGuru

> **Last Updated:** 2026-12-12  
> **User:** Rasika Babe (**Member 2 — AI Owner**)  
> **Communication Rule:** Always address the user as **"Rasika Babe"** (from `agents_hackthon.md`).  
> **GitHub Repository:** `https://github.com/Sayali283/GapGuru.git` (`main` branch @ `89e8007`)

---

## 1. Project Context & Scope
- **Product:** GapGuru — AI-powered personalised learning platform for college students (24-hour hackathon MVP, 3-person team).
- **Flagship Feature:** **MINDTRACE** (`created -> awaiting_reasoning -> diagnosis_pending -> diagnosed -> challenge_presented -> awaiting_teachback -> teachback_evaluated -> transfer_pending -> completed`).
- **Curated Subjects (9 Topics):** Python Programming, Database Management Systems (DBMS), Statistics.
- **Languages:** English (`en`), Hindi (`hi`), Marathi (`mr`).
- **Specs & Decisions:**
  - Execution SRS: [docs/SRS_GapGuru_Final.md](../SRS_GapGuru_Final.md)
  - PRD: [docs/PRD_GapGuru_Final.md](../PRD_GapGuru_Final.md)
  - Agent Rules: [agents_hackthon.md](../../agents_hackthon.md)
  - Auth ADR: [docs/decisions/001-custom-jwt-auth.md](../decisions/001-custom-jwt-auth.md) (custom PBKDF2 + HMAC JWT for hackathon MVP).

## 2. What Was Completed & Merged to `main` (PRs #1–#11)
- **PR #1 & #2:** Full Next.js 15 UI (`apps/web`) and FastAPI backend (`apps/api`, 11 SQLAlchemy models, Alembic `b9f4df04e27f`, `seed_demo_data.py`, 9-topic MINDTRACE, `GeminiAdapter`).
- **PR #3:** Enforced `HttpOptions(timeout=...)` in [gemini_adapter.py](../../apps/api/app/ai/gemini_adapter.py), moved tutor prompts to [tutor_prompts.py](../../apps/api/app/ai/prompts/tutor/tutor_prompts.py) with skill-gap context, added `SlidingWindowRateLimiter` in [rate_limit.py](../../apps/api/app/core/rate_limit.py), added tutor history reload + [icon.svg](../../apps/web/src/app/icon.svg), added AI unit & MINDTRACE integration tests, and set up Vitest + RTL.
- **PR #4:** Added shared [conftest.py](../../apps/api/tests/conftest.py) so Pytest initializes/seeds SQLite cleanly regardless of test order in CI.
- **PR #5, #6, #7:** Enforced Devanagari (`hi`/`mr`) and direct-question answering (`tutor-v3`) in `tutor_prompts.py`, synced `session.language` in `router.py`, added **Past Conversations** sidebar, **New Chat** button, inline language pills, `renderFormattedText` bold formatting, visible `.tutor-scroll` scrollbar, and `scrollContainerRef` auto-scroll in [tutor/page.tsx](../../apps/web/src/app/(student)/tutor/page.tsx); formatted `Not Assessed` in [subjects/page.tsx](../../apps/web/src/app/(student)/subjects/page.tsx).
- **PR #8:** Fixed [settings/page.tsx](../../apps/web/src/app/(student)/settings/page.tsx) to persist profile changes via `apiClient.updateMe`, added form `id`/`name`/`label` accessibility, and added ADR-001.
- **PR #9, #10, #11:** Built 60fps 3D Canvas [CosmicSolarBackdrop.tsx](../../apps/web/src/components/mindtrace/CosmicSolarBackdrop.tsx) (glowing Sun, 7 tilted orbital rings, 320-particle asteroid belt, Sun-lit shaded planets + ringed ice-giant + moon, 300-particle spiral galaxy), added **MINDTRACE Neural Cartography** info strip in [map/page.tsx](../../apps/web/src/app/(student)/mindtrace/map/page.tsx), and exposed `topicId` on `GET /api/v1/mindtrace/map` nodes so node action links open the exact topic.

## 3. Verified Local & CI Status
- **GitHub Actions CI:** Passing ✅ (`Backend (FastAPI)` and `Frontend (Next.js)`).
- **Backend (`apps/api`):** `ruff check app tests` passes; `pytest -v` passes (**18 passed** from a fresh DB).
- **Frontend (`apps/web`):** `npm test` (Vitest **2 passed**), `npm run typecheck`, `npm run lint`, and `npm run build` (**14/14 static pages**) all pass.

## 4. Deployment & Handoff Notes
- **Render (`https://gapguru.onrender.com`):** Live and responding with `200` on all endpoints (Deploy Hook triggered after `89e8007`).
- **Vercel (`https://gapguru-y3gw.vercel.app`):** Deploy Hook (`ztuXBPtthQNEvS4MlVJK`) was triggered, **but** live browser verification showed Vercel was still serving an older frontend build (PR #5/#7/#8/#10/#11 UI changes not visible yet). Teammate **Sayali** owns `gapguru-y3gw` on Vercel and needs to check **Deployments** in her Vercel dashboard (ensure Production Branch = `main`, Root Directory = `apps/web`, and promote/redeploy `main` `89e8007`).
- **Security:** Never commit Deploy Hook URLs or `.env` files to git.

## 5. Environment & Tooling Notes (Windows)
- **Pytest / asyncio in Windows Sandbox:** Run `pytest` with `BypassSandbox: true`.
- **Git network/lock commands on Windows:** Run `git fetch` / `git push` (and `git checkout -b` if `.git/refs/heads/*.lock` hits sandbox permissions) with `BypassSandbox: true`.
