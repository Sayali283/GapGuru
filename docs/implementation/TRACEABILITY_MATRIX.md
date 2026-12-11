# Traceability Matrix — GapGuru (P0 MVP)

| Requirement ID | Description | Backend Endpoint / Service | Frontend Route / Component | Verification | Status |
|---|---|---|---|---|---|
| FR-AUTH-01..04 | Supabase Auth & bearer token validation | `core/security.py` | `(auth)/login`, `(auth)/register` | Pytest auth tests | Pending |
| FR-USER-01..03 | Student profile & ownership | `GET/PATCH /api/v1/users/me` | Profile settings | Pytest ownership tests | Pending |
| FR-SUB-01 | Curated subjects & topics (`Python`, `DBMS`, `Statistics`) | `GET /api/v1/subjects`, `/topics` | `(student)/subjects` | Pytest + seed script | Pending |
| FR-ASSESS-01..06 | Diagnostic MCQ generation, key hiding, deterministic scoring | `POST /assessments/generate`, `GET /assessments/{id}`, `POST /submit` | `(student)/assessment` | Pytest scoring & key-hiding tests | Pending |
| FR-SKILL-01..03 | Skill-gap calculation & mastery bands | `GET /skills/insights`, `/skills/gaps` | `(student)/dashboard` | Pytest skill-gap unit tests | Pending |
| FR-TUTOR-01..06 | Multilingual Gemini tutor (`en`, `hi`, `mr`) & persistence | `POST/GET /tutor/sessions`, `POST /messages` | `(student)/tutor` | Pytest mocked Gemini + persistence | Pending |
| FR-MT-01..18 | MINDTRACE 6-stage state machine, outcome matrix, Map | `/mindtrace/sessions/*`, `/mindtrace/map` | `(student)/mindtrace` | Pytest state machine + Playwright | Pending |
| SYS-HEALTH | API health check | `GET /api/v1/health` | — | `tests/unit/test_health.py` | Implemented |
