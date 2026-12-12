# ADR-001: Custom PBKDF2 + HMAC Bearer Token Auth for Hackathon MVP

- **Status:** Accepted (Hackathon MVP)
- **Date:** 2026-12-12
- **Related SRS:** `docs/SRS_GapGuru_Final.md` (§3, §6.1 `FR-AUTH-01..04`)

## Context
The execution SRS specifies Supabase Auth email/password and FastAPI bearer token validation. During Milestone 2 (`feature/backend-api-core`), the team needed deterministic, zero-external-dependency local/CI authentication that works seamlessly with SQLite in CI and PostgreSQL in Render without requiring Supabase Auth email confirmation delays during the 24-hour hackathon demo.

## Decision
Implement password hashing (`PBKDF2-HMAC-SHA256` with per-user random salt) and HMAC-SHA256 signed bearer tokens (`APP_SECRET`) in `apps/api/app/core/security.py`, backed by `profiles` in the application database.

## Consequences
- **Pros:** Fast, deterministic register/login/ownership checks in local dev, Pytest CI, and Render deployment.
- **Cons:** Does not use Supabase Auth's managed JWT/OAuth flows yet.
- **Migration path:** Post-hackathon, `decode_access_token` and `get_current_user` in `apps/api/app/core/security.py` can be swapped to verify Supabase JWTs (`SUPABASE_URL` / JWKS) while keeping the same `/api/v1/users/me` and ownership contracts.
