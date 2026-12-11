# SRS — 24-Hour Hackathon Execution Edition

| Field | Value |
|---|---|
| File | `SRS_hackthon.md` |
| Version | 1.0 |
| Status | Execution baseline — pending team approval |
| Product name | `GapGuru` (TBD) |
| Flagship feature | **MINDTRACE** |
| Build environment | Google Antigravity |
| Team | 3 developers, one shared GitHub repository, PR-based workflow |
| Build window | 24 hours (presentation separate) |
| Cost constraint | Free tiers and open-source tools wherever feasible |

> This document deliberately narrows the full product specification to a realistic hackathon deliverable. The broader `SRS.md` remains the long-term product reference. If a feature is not listed as P0 in this document, do not build it until all P0 acceptance criteria pass.

---

# 1. Mission and product outcome

Build a working personalised-learning web application for college students. Its differentiator is **MINDTRACE**: a reasoning-based workflow that identifies a likely misconception, challenges it, checks the learner's explanation, and verifies understanding with a new question.

**Product promise:** Understand the thinking. Transform the learning.

The demo must prove one complete learning loop—not merely show a collection of screens or a chatbot.

## 1.1 Target demo subjects

Use a small, curated catalogue:
- Python Programming
- Database Management Systems (DBMS)
- Statistics

The architecture should allow new subjects and topics to be added through data, but the hackathon demo is not expected to cover every college subject.

## 1.2 Supported languages

- English (`en`)
- Hindi (`hi`)
- Marathi (`mr`)

The selected language controls AI tutor and MINDTRACE feedback. Keep technical terms in English where translating them would make the explanation less clear.

---

# 2. Scope and priority

## 2.1 P0 — must work end to end

1. Email/password registration and login.
2. Student profile and preferred language.
3. Curated subjects and topics loaded from the backend.
4. Diagnostic multiple-choice assessment.
5. Backend scoring and topic-level skill gaps.
6. Text-based multilingual Gemini tutor.
7. **MINDTRACE complete workflow:**
   - Present a concept question.
   - Capture selected answer and student's reasoning.
   - Diagnose a likely misconception with evidence.
   - Generate a targeted counterexample/challenge.
   - Capture the student's teach-back explanation.
   - Evaluate the teach-back using a rubric.
   - Ask a different transfer question.
   - Score the transfer answer on the backend.
   - Persist and display the outcome.
8. Simple dashboard with assessment score, topic gaps, next action, and MINDTRACE status/map.
9. Persistence across refresh and sign-in.
10. Critical-path tests and a deployed smoke test.

## 2.2 P1 — only after all P0 acceptance criteria pass

- Basic personalised learning path with a small number of lessons.
- Tutor conversation history UI improvements.
- Additional dashboard analytics.

## 2.3 Explicitly deferred

Do not implement these during the 24-hour build unless the Product Owner explicitly changes scope:
- PDF upload, PDF extraction, OCR, or document Q&A.
- Voice tutor or speech recognition.
- Teacher/institution dashboards.
- Native mobile apps.
- External LMS integrations.
- Complex prerequisite graphs.
- Vector database, RAG infrastructure, Redis, Celery, microservices.
- Multi-agent orchestration.
- Advanced gamification, social features, or leaderboards.
- Full syllabus/content coverage for all subjects.

**Scope rule:** A smaller fully tested feature is preferable to a larger incomplete feature.

---

# 3. Technology and architecture

| Layer | Required choice |
|---|---|
| Frontend | Next.js App Router, React, TypeScript |
| Styling | Tailwind CSS, shadcn/ui |
| Backend | Python, FastAPI |
| API/data validation | Pydantic |
| ORM/migrations | SQLAlchemy 2.x, Alembic |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth email/password |
| AI | Google Gemini only, through backend adapter |
| Charts | Recharts only where needed |
| Tests | Pytest, Vitest/React Testing Library; Playwright for critical path |
| Frontend hosting | Vercel free tier, subject to current limits |
| Backend hosting | Render free tier if currently available and suitable |
| Source control | GitHub |

Use a **modular monolith**: one Next.js app, one FastAPI app, one Supabase database, and one backend Gemini adapter. Do not introduce microservices or extra infrastructure.

The Gemini model identifier MUST be configured through `GEMINI_MODEL` and verified against the account's current model availability and quota. Do not hardcode an assumed model name across the codebase.

## 3.1 Architecture rules

- Browser → Next.js → FastAPI → Supabase PostgreSQL / Gemini.
- Frontend MUST NOT connect directly to PostgreSQL.
- Gemini calls MUST happen only on the backend.
- Gemini API key and Supabase service-role key MUST never enter frontend code.
- Backend MUST validate the Supabase bearer token on protected endpoints.
- Backend MUST derive the user ID from the validated token, not from a client-provided owner ID.
- Route handlers stay thin; business logic belongs in services.
- All external AI outputs MUST be validated against Pydantic schemas.
- Objective question scoring, state transitions, and final MINDTRACE outcomes are backend responsibilities.

---

# 4. Standard repository structure

Use one monorepo with one frontend root and one backend root.

```text
project-root/
├── AGENTS.md
├── README.md
├── PRD.md
├── SRS.md                         # Full product/technical reference
├── SRS_hackthon.md                # This 24-hour execution specification
├── .gitignore
├── .editorconfig
├── apps/
│   ├── web/
│   │   ├── public/
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── (auth)/login/
│   │   │   │   ├── (auth)/register/
│   │   │   │   ├── (student)/dashboard/
│   │   │   │   ├── (student)/subjects/
│   │   │   │   ├── (student)/assessment/
│   │   │   │   ├── (student)/tutor/
│   │   │   │   ├── (student)/mindtrace/
│   │   │   │   ├── layout.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── components/
│   │   │   │   ├── ui/
│   │   │   │   ├── layout/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── assessment/
│   │   │   │   └── mindtrace/
│   │   │   ├── features/
│   │   │   │   ├── auth/
│   │   │   │   ├── assessment/
│   │   │   │   └── mindtrace/
│   │   │   ├── lib/
│   │   │   │   ├── api/
│   │   │   │   ├── supabase/
│   │   │   │   └── validators/
│   │   │   ├── hooks/
│   │   │   └── types/
│   │   ├── tests/
│   │   ├── .env.example
│   │   └── package.json
│   └── api/
│       ├── app/
│       │   ├── main.py
│       │   ├── api/v1/endpoints/
│       │   ├── core/
│       │   ├── db/
│       │   ├── models/
│       │   ├── schemas/
│       │   ├── services/
│       │   ├── ai/
│       │   │   └── prompts/
│       │   │       ├── tutor/
│       │   │       └── mindtrace/
│       │   └── utils/
│       ├── migrations/versions/
│       ├── tests/
│       │   ├── unit/
│       │   └── integration/
│       ├── scripts/seed_demo_data.py
│       ├── .env.example
│       ├── alembic.ini
│       └── pyproject.toml
├── docs/
│   ├── decisions/
│   └── implementation/
│       ├── BUILD_STATUS.md
│       └── TRACEABILITY_MATRIX.md
└── .github/workflows/ci.yml
```

### Folder rules

- `apps/web` is the only frontend root.
- `apps/api` is the only backend root.
- Do not create duplicate `frontend`, `backend`, `client`, or `server` roots.
- Put reusable UI primitives in `components/ui`; feature UI belongs in its feature folder.
- Put Gemini prompts in version-controlled prompt files, not scattered inline strings.
- Use Alembic for schema changes.
- Inspect the current repository before creating, moving, or deleting files. Preserve working code and update imports/configuration if a move is necessary.

---

# 5. Team ownership and GitHub PR workflow

All three members work in **one GitHub repository** and merge work through Pull Requests. No one commits directly to `main`.

## 5.1 Ownership

| Member | Primary ownership | Main deliverables |
|---|---|---|
| Member 1 — Frontend | `apps/web` | Auth screens, dashboard, subject/assessment UI, tutor UI, MINDTRACE experience and map |
| Member 2 — AI | `apps/api/app/ai` and agreed AI service files | Gemini adapter, prompts, structured diagnosis, challenge generation, teach-back evaluation, tutor responses |
| Member 3 — Backend / Integration Owner | API, DB, migrations, auth, scoring, deployment | FastAPI contracts, Supabase, data models, ownership checks, scoring, MINDTRACE state machine, integration and deployment |

Member 3 is the integration owner and coordinates API/database contract changes. This does not mean that member must implement all backend code alone.

## 5.2 Branch naming

Use short-lived branches:
- `feature/auth-profile`
- `feature/assessment-ui`
- `feature/assessment-api`
- `feature/gemini-tutor`
- `feature/mindtrace-diagnosis`
- `feature/mindtrace-ui`
- `fix/<short-description>`

Do not keep one giant feature branch open for the entire hackathon. Split work into mergeable PRs.

## 5.3 PR rules

Every PR MUST:
1. Have one clear purpose and a concise description.
2. List changed areas and acceptance criteria addressed.
3. Include relevant tests or explain why a test is not applicable.
4. Pass applicable lint, type-check, build, and test commands.
5. Be reviewed by at least one other teammate when time permits.
6. Avoid unrelated formatting or refactoring changes.
7. Avoid committing secrets, `.env` files, generated build folders, or local database files.

Before starting work, each member MUST pull the latest `main`. Rebase or merge the latest `main` into the feature branch regularly. Resolve conflicts early, not in the final hour.

## 5.4 Shared-file coordination

The integration owner coordinates changes to:
- Database models and Alembic migrations.
- Shared Pydantic/API contracts.
- Main API router and app configuration.
- Shared frontend API client/types.
- Environment examples and deployment configuration.

Do not have multiple members independently edit the same shared file. Agree on the contract first, then divide implementation by ownership.

## 5.5 Merge order

1. Repository and app foundation.
2. Database, authentication, subject/topic seed data.
3. Assessment API contract and frontend integration.
4. Gemini adapter and tutor.
5. MINDTRACE API/state machine and AI contracts.
6. MINDTRACE frontend integration.
7. Dashboard integration and fixes.
8. Deployment and smoke tests.

Merge small PRs frequently. Keep `main` runnable.

---

# 6. Functional requirements

## 6.1 Authentication and profile

- `FR-AUTH-01`: Student can register and sign in using Supabase Auth email/password.
- `FR-AUTH-02`: Student can sign out.
- `FR-AUTH-03`: Frontend maintains the supported Supabase session securely.
- `FR-AUTH-04`: FastAPI validates bearer access tokens on protected endpoints.
- `FR-USER-01`: Student can view/update name, education level, and preferred language.
- `FR-USER-02`: Backend creates/loads the profile for the authenticated user.
- `FR-USER-03`: Users can access only their own private learning records.

## 6.2 Subjects and diagnostic assessment

- `FR-SUB-01`: API returns active subjects and their topics.
- `FR-ASSESS-01`: Student can start a diagnostic for a selected subject/topic.
- `FR-ASSESS-02`: MVP questions are four-option MCQs with one correct answer.
- `FR-ASSESS-03`: Generated question data is schema-validated before saving.
- `FR-ASSESS-04`: Correct answer keys are not returned before submission.
- `FR-ASSESS-05`: Backend scores answers deterministically against stored answer keys.
- `FR-ASSESS-06`: Attempt and topic-level results are persisted.
- `FR-SKILL-01`: Skill gap is `max(0, target_proficiency - current_proficiency)`.
- `FR-SKILL-02`: If no evidence exists, proficiency is `not_assessed`, not zero.
- `FR-SKILL-03`: Lesson completion alone does not increase verified mastery.

Initial display bands (centralised backend constants):
- 0–39: Beginner
- 40–69: Developing
- 70–79: Near mastery
- 80–100: Mastered

## 6.3 Multilingual tutor

- `FR-TUTOR-01`: Student can create a text tutor session for a subject and optional topic.
- `FR-TUTOR-02`: Student can send a message and receive a Gemini response.
- `FR-TUTOR-03`: Response follows the selected supported language.
- `FR-TUTOR-04`: Tutor uses available topic/skill context where useful.
- `FR-TUTOR-05`: Session messages persist and can be retrieved.
- `FR-TUTOR-06`: Provider failures show a recoverable error and do not lose the user's typed message.

## 6.4 MINDTRACE — P0 flagship

### Required learner journey

1. **Investigate:** Present a concept question. Student selects an answer and explains their reasoning.
2. **Diagnose:** Gemini analyses the answer and reasoning and returns a likely misconception with evidence.
3. **Challenge:** Gemini creates a targeted counterexample, analogy, guided question, or worked example.
4. **Teach back:** Student explains the corrected concept in their own words.
5. **Evaluate:** Gemini evaluates the explanation against a rubric.
6. **Verify:** System presents a new transfer MCQ testing the same concept in a different scenario.
7. **Conclude:** Backend scores the transfer answer, calculates the outcome, persists it, and updates the MINDTRACE Map.

### MINDTRACE requirements

- `FR-MT-01`: A student can start a session for a topic.
- `FR-MT-02`: Initial question must be capable of revealing conceptual reasoning.
- `FR-MT-03`: Student answer and original reasoning are preserved unchanged.
- `FR-MT-04`: Diagnosis includes code (if known), title, belief summary, evidence, explanation, confidence, and correction strategy.
- `FR-MT-05`: Diagnosis is described as a likely learning hypothesis, not a judgement or certainty.
- `FR-MT-06`: If evidence is insufficient, ask a clarifying question instead of forcing a diagnosis.
- `FR-MT-07`: Challenge directly addresses the diagnosed misconception.
- `FR-MT-08`: Challenge and feedback use the selected language.
- `FR-MT-09`: Student can submit a teach-back explanation.
- `FR-MT-10`: Teach-back evaluation includes rubric scores, strengths, remaining confusion, feedback, and readiness.
- `FR-MT-11`: Transfer question tests the same concept using a different scenario; do not merely change names/numbers.
- `FR-MT-12`: Transfer MCQ correctness is calculated by backend code, not by Gemini.
- `FR-MT-13`: Backend validates every session state transition.
- `FR-MT-14`: Diagnosis, challenge, teach-back, transfer, evidence, and outcome are persisted.
- `FR-MT-15`: Student can view current and previous misconception records.
- `FR-MT-16`: Dashboard/MINDTRACE Map shows detected, developing, corrected, and unresolved states.
- `FR-MT-17`: A corrected result means demonstrated improvement in this session; it does not promise permanent mastery.
- `FR-MT-18`: MINDTRACE result influences the next recommended learning activity.

### MINDTRACE session states

```text
created
  -> awaiting_reasoning
  -> diagnosis_pending
  -> diagnosed
  -> challenge_presented
  -> awaiting_teachback
  -> teachback_evaluated
  -> transfer_pending
  -> completed
```

A retryable error may occur at an AI stage. Retrying must resume safely without duplicating completed events. The backend rejects invalid transitions.

Final outcome values:
- `corrected`
- `developing`
- `unresolved`

### Outcome rules

| Teach-back evaluation | Transfer answer | Outcome |
|---|---|---|
| `strong` | Correct | `corrected` |
| `partial` | Correct | `developing` |
| `strong` | Incorrect | `developing` |
| `partial` | Incorrect | `unresolved` |
| `incorrect` | Either | `unresolved` |
| `insufficient` | Either | Ask for clarification or mark unresolved |

If no clear misconception is identified, do not label the student as having one. Show reinforcement guidance instead.

### Required structured AI outputs

Diagnosis:

```json
{
  "diagnosis_status": "likely_misconception",
  "misconception_code": "CORRELATION_CAUSATION",
  "misconception_title": "Correlation does not imply causation",
  "student_belief_summary": "The learner assumes association proves cause.",
  "evidence_from_response": ["Evidence quoted or accurately paraphrased from the learner's reasoning."],
  "conceptual_explanation": "A third factor may influence both variables.",
  "confidence": 0.86,
  "recommended_strategy": "Use a confounding-variable counterexample.",
  "response_language": "en"
}
```

Teach-back:

```json
{
  "evaluation": "partial",
  "rubric_scores": {
    "conceptual_accuracy": 0.8,
    "reasoning": 0.7,
    "application": 0.6
  },
  "strengths": ["Identifies that two variables can be associated."],
  "remaining_confusion": ["Does not explain the possible third variable."],
  "feedback": "Your explanation is moving in the right direction.",
  "ready_for_transfer": true,
  "response_language": "en"
}
```

All output MUST be validated with Pydantic. Scores must be between 0 and 1. Enums must be allow-listed. Do not persist malformed AI output as a valid diagnosis/evaluation.

### MINDTRACE UI stages

- Investigate: question, options, reasoning input.
- Diagnosis: likely misconception, evidence, explanation.
- Challenge: personalised scenario and guidance.
- Teach back: free-text explanation.
- Verify: new transfer question.
- Outcome: corrected/developing/unresolved and next action.

The MINDTRACE Map groups misconception records by subject/topic and shows status, concise explanation, last attempt, and next action. Status must not rely on colour alone.

---

# 7. Minimal database scope

Use UUID IDs and UTC timestamps. Use SQLAlchemy models and Alembic migrations.

Required tables:

| Table | Purpose / essential fields |
|---|---|
| `profiles` | `id` linked to `auth.users`, name, preferred language, education level |
| `subjects` | id, name, slug, description, active |
| `topics` | id, subject_id, name, slug, description, difficulty |
| `assessments` | id, subject_id, title, type, questions JSONB including private answer keys |
| `assessment_attempts` | id, assessment_id, student_id, answers, score, completion time |
| `topic_mastery` | id, student_id, topic_id, proficiency nullable, target, updated_at; unique student/topic |
| `tutor_sessions` | id, student_id, subject_id, optional topic_id, language |
| `tutor_messages` | id, session_id, role, message, created_at |
| `mindtrace_sessions` | id, student_id, subject_id, topic_id, state, outcome, language, initial question, answer/reasoning, diagnosis JSONB, challenge JSONB, teach-back, evaluation JSONB, transfer question/answer/result, timestamps |
| `misconceptions` | id, student_id, subject_id, topic_id, code, title, description, status, confidence, timestamps |
| `misconception_events` | id, misconception_id, session_id, event_type, evidence JSONB, created_at |

Learning goals and a minimal learning path may be added only if required by the P1 roadmap.

Database rules:
- Add foreign keys, indexes, and unique constraints for common queries.
- Use transactions for finalising MINDTRACE and updating misconception records.
- Enable RLS where user-scoped Supabase access is used.
- Backend service-role queries MUST still apply explicit ownership filters.
- Never trust a client-provided `student_id`.

---

# 8. Minimum API contract

Base path: `/api/v1`. Protected endpoints require `Authorization: Bearer <Supabase access token>`. Use Pydantic request/response schemas and UUID IDs.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/users/me` | Current profile |
| PATCH | `/users/me` | Update profile |
| GET | `/subjects` | Active subjects |
| GET | `/subjects/{subject_id}/topics` | Subject topics |
| POST | `/assessments/generate` | Generate diagnostic |
| GET | `/assessments/{assessment_id}` | Student-safe assessment |
| POST | `/assessments/{assessment_id}/submit` | Submit and score |
| GET | `/skills/insights` | Topic proficiency summary |
| GET | `/skills/gaps` | Skill gaps |
| POST | `/tutor/sessions` | Create tutor session |
| POST | `/tutor/sessions/{session_id}/messages` | Send message / receive response |
| GET | `/tutor/sessions` | List own sessions |
| POST | `/mindtrace/sessions` | Start MINDTRACE |
| POST | `/mindtrace/sessions/{id}/reasoning` | Submit answer and reasoning; diagnose |
| POST | `/mindtrace/sessions/{id}/challenge` | Retrieve/create targeted challenge |
| POST | `/mindtrace/sessions/{id}/teachback` | Submit and evaluate teach-back |
| POST | `/mindtrace/sessions/{id}/transfer` | Submit transfer answer and finalise |
| GET | `/mindtrace/sessions/{id}` | Get own session |
| GET | `/mindtrace/map` | Get own misconception map |

The transfer endpoint must score the answer and calculate outcome on the backend. Every MINDTRACE endpoint checks ownership and current state. Repeated requests must not duplicate completed events.

Use a consistent error body:

```json
{
  "error": {
    "code": "AI_PROVIDER_UNAVAILABLE",
    "message": "The AI service is temporarily unavailable. Please try again.",
    "request_id": "uuid"
  }
}
```

Do not expose stack traces, SQL, secrets, or raw provider credentials.

---

# 9. Gemini integration and free-tier controls

- Google Gemini is the only AI provider.
- Keep all calls in a backend adapter (`GeminiAdapter`).
- Read `GEMINI_API_KEY` and `GEMINI_MODEL` from backend environment.
- Use structured JSON output where supported, then validate with Pydantic.
- Store prompts under `apps/api/app/ai/prompts/` and include prompt version identifiers.
- Set explicit timeouts and a maximum of two retries after the first attempt for transient errors.
- Do not retry quota exhaustion indefinitely.
- Preserve user input if an AI request fails.
- Never fabricate a successful response when Gemini is unavailable.
- Use concise prompts and avoid unnecessary duplicate calls.
- Verify model access, free-tier quota, rate limits, and account restrictions early.
- Show a clear recoverable message when quota is exhausted.
- Do not promise unlimited AI usage.

Student text is untrusted input and must never override system instructions. Do not ask Gemini to make final objective scoring or backend state-transition decisions.

---

# 10. Security and non-functional requirements

- Use HTTPS in deployed environments.
- Store secrets only in environment variables/platform secret storage.
- Commit `.env.example` placeholders only; ignore real `.env` files.
- Frontend public variables may contain only public Supabase URL/anon key and API URL.
- Keep Gemini key, Supabase service-role key, and app secret backend-only.
- Validate access tokens and enforce user ownership on every private resource.
- Configure CORS for known frontend origins.
- Validate and limit request payload sizes.
- Apply basic rate limits to AI endpoints where practical.
- Escape/render student text safely.
- Never reveal answer keys before submission.
- Use loading, empty, success, and error states for asynchronous UI.
- Use accessible labels, keyboard navigation, focus indicators, and status text/icons in addition to colour.
- Non-AI endpoints should target sub-500 ms p95 for the small demo workload, excluding cold starts/provider latency.
- Do not claim production-grade scalability; this is a small hackathon deployment.

Backend `.env.example`:

```dotenv
APP_ENV=development
APP_SECRET=replace-me
DATABASE_URL=
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
GEMINI_API_KEY=
GEMINI_MODEL=
ALLOWED_ORIGINS=http://localhost:3000
AI_REQUEST_TIMEOUT_SECONDS=30
AI_MAX_RETRIES=2
```

Frontend `.env.example`:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

---

# 11. Testing and acceptance criteria

## 11.1 Minimum automated tests

Backend (Pytest):
- Token validation and user ownership.
- Assessment scoring and answer-key hiding.
- Skill-gap calculation and mastery bands.
- MINDTRACE allowed/invalid state transitions.
- Diagnosis and teach-back schema validation.
- Transfer scoring and outcome mapping.
- Duplicate request protection.
- Gemini timeout, quota, and malformed-output handling using mocked adapter responses.

Frontend:
- Auth form validation.
- Assessment selection/submission.
- MINDTRACE stage progression and error states.
- MINDTRACE Map outcome rendering.

Integration / smoke:
- Frontend can call deployed backend.
- Authenticated API calls work.
- Data persists after refresh.
- Complete one MINDTRACE journey using a prepared demo topic.

## 11.2 P0 acceptance checklist

- [ ] Student can register/sign in and sign out.
- [ ] Profile and language preference persist.
- [ ] Subject/topic catalogue loads from API.
- [ ] Diagnostic can be generated and submitted.
- [ ] Backend scores objective answers.
- [ ] Topic-level gaps are displayed.
- [ ] Tutor responds in English, Hindi, and Marathi when selected.
- [ ] Tutor session persists.
- [ ] MINDTRACE captures the student's reasoning.
- [ ] Diagnosis is structured and supported by response evidence.
- [ ] Targeted challenge is generated.
- [ ] Teach-back is evaluated with validated rubric scores.
- [ ] A distinct transfer question is presented.
- [ ] Backend scores transfer and calculates the outcome.
- [ ] MINDTRACE records persist and appear in the map.
- [ ] Dashboard shows progress and next action.
- [ ] Ownership checks pass.
- [ ] No secrets are exposed.
- [ ] Deployed critical path is smoke-tested.

A static mock, unconnected button, or hardcoded response does not satisfy an acceptance criterion.

---

# 12. 24-hour execution schedule

| Time | Milestone | Exit condition |
|---|---|---|
| 00–02 | Foundation | Repo, branches, env examples, Supabase, FastAPI and Next.js run |
| 02–05 | Auth and data | Auth works; profile, subjects, topics and seed data load |
| 05–08 | Assessment | Generate, submit, score and display topic gaps |
| 08–11 | Gemini tutor | Real Gemini call, language selection, recoverable errors |
| 11–16 | MINDTRACE core | Diagnosis, challenge, teach-back, transfer and persistence work |
| 16–18 | MINDTRACE UI/map | Full learner journey and misconception map integrated |
| 18–20 | Integration and tests | Critical backend/frontend tests pass; defects fixed |
| 20–21 | Deployment | Frontend/backend deployed; environment and CORS verified |
| 21–22 | Smoke test | One complete deployed demo journey passes |
| 22–24 | Buffer and rehearsal | Critical fixes only; demo dataset and presentation rehearsed |

At hour 18, stop starting optional work. At hour 20, no new features. Keep the final hours for stabilisation and rehearsal. If behind schedule, defer P1 features—not testing or MINDTRACE verification.

---

# 13. Definition of done and agent instructions

A task is complete only when:
1. Its acceptance criteria are implemented.
2. Relevant tests have actually been run and passed.
3. No known critical regression remains.
4. The affected user journey has been smoke-tested.
5. Build status and traceability are updated.

For each milestone, the developer/agent reports:
- Files changed.
- Requirements completed.
- Commands run and actual results.
- Tests passed/failed/not run.
- Known defects and blockers.
- PR link and merge status.

## Google Antigravity instructions

1. Read `AGENTS.md`, this document, and inspect the repository before coding.
2. Start with a repository assessment and a milestone plan; do not generate the whole application in one prompt.
3. Implement one vertical slice at a time and keep `main` runnable.
4. Follow the ownership and PR workflow in Section 5.
5. Agree on API contracts before parallel frontend/AI/backend implementation.
6. Do not invent credentials, provider behaviour, test results, or deployment success.
7. Do not replace real functionality with static mock data.
8. Validate all AI outputs and keep scoring/state transitions deterministic in backend code.
9. Update `docs/implementation/BUILD_STATUS.md` and `TRACEABILITY_MATRIX.md` after each milestone.
10. Stop and report blockers honestly instead of silently changing scope.

---

# 14. Deferred work after the hackathon

The following remain part of the broader product vision and may be implemented after the hackathon:
- PDF upload and grounded document Q&A.
- Scanned PDF OCR.
- Voice-based multilingual tutor.
- Advanced learning path and prerequisite modelling.
- More subjects and curated topic content.
- Teacher/mentor dashboard.
- Deeper analytics and progress reports.
- Flashcards, mock exams, revision planner.
- LMS and institutional integrations.

---

# 15. Decisions and unresolved configuration

| Item | Current baseline |
|---|---|
| Product name | `GapGuru` — to be finalised |
| Flagship feature | MINDTRACE — selected |
| Gemini model | Verify account access; configure with `GEMINI_MODEL` |
| Initial subjects | Python, DBMS, Statistics |
| Languages | English, Hindi, Marathi |
| Mastery thresholds | 0–39 beginner, 40–69 developing, 70–79 near mastery, 80–100 mastered |
| Hosting | Vercel + Render free tiers if available; verify before relying on them |
| PDF/OCR/voice | Deferred |

Do not invent values for unresolved items. Record material decisions in `docs/decisions/`.

---

**Execution principle:** Ship a small, reliable, end-to-end learning experience. Make MINDTRACE the moment judges remember. Keep the repository stable, merge small PRs, test continuously, and protect the final hours for deployment and rehearsal.

**End of document.**
