# Traceability Matrix — GapGuru (P0 MVP)

| Requirement ID | Description | Backend Endpoint / Service | Frontend Route / Component | Verification | Status |
|---|---|---|---|---|---|
| FR-AUTH-01..04 | Registration, login & bearer token validation | `core/security.py`, `/auth/register`, `/auth/login` | `(auth)/login`, `(auth)/register` | `test_core_flows.py` + live login | Implemented (Custom JWT) |
| FR-USER-01..03 | Student profile & ownership | `GET/PATCH /api/v1/users/me` | `(student)/settings`, top bar | `test_core_flows.py` | Implemented |
| FR-SUB-01 | Curated subjects & topics (`Python`, `DBMS`, `Statistics`) | `GET /api/v1/subjects`, `/topics` | `(student)/subjects` | Seeded + live UI | Implemented |
| FR-ASSESS-01..06 | Diagnostic MCQ generation, key hiding, deterministic scoring | `POST /assessments/generate`, `GET /assessments/{id}`, `POST /submit` | `(student)/assessment` | `test_core_flows.py` | Implemented |
| FR-SKILL-01..03 | Skill-gap calculation & mastery bands | `GET /skills/insights`, `/skills/gaps` | `(student)/dashboard` | `test_core_flows.py` | Implemented |
| FR-TUTOR-01..06 | Multilingual Gemini tutor (`en`, `hi`, `mr`), skill-gap context & persistence | `POST/GET /tutor/sessions`, `POST /messages`, `prompts/tutor/tutor_prompts.py` | `(student)/tutor` | `test_ai_prompts_and_schemas.py` + live `/tutor` | Implemented |
| FR-MT-01..18 | MINDTRACE 6-stage state machine, outcome matrix, Map | `/mindtrace/sessions/*`, `/mindtrace/map`, `services/mindtrace_engine.py` | `(student)/mindtrace`, `/mindtrace/map` | `test_mindtrace.py` + `test_core_flows.py` | Implemented |
| AI-ADAPTER | Timeout enforcement, max 2 retries, quota fail-fast, Pydantic validation | `app/ai/gemini_adapter.py` | — | `test_gemini_adapter.py` | Implemented |
| SYS-HEALTH | API health check | `GET /api/v1/health` | — | `tests/unit/test_health.py` | Implemented |
