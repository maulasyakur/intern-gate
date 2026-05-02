# InternGate — AGENTS.md

Internship management system for Hacettepe University CS Dept. Full lifecycle: student application → coordinator review → supervisor confirmation → report upload → advisor approval → finalization.

## Quick Start

```bash
# 1. Start PostgreSQL + Mailpit
docker compose up db mailpit

# 2. Backend (separate terminal)
cd backend && ./mvnw spring-boot:run "-Dspring-boot.run.profiles=local"

# 3. Frontend (separate terminal)
cd frontend && npm run dev
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8080/api/v1 |
| Mailpit (email) | http://localhost:8025 |

## Mandatory Env Setup

**Frontend:** Create `frontend/.env` with `VITE_BACKEND_URL=http://localhost:8080`. Without it, defaults to HTTPS and breaks all local API calls.

**Backend:** Create `backend/src/main/resources/application-local.properties` with DB credentials and `jwt.secret` (32+ chars).

## Seeded Test Accounts

| Email | Password | Role | Notes |
|-------|----------|------|-------|
| coordinator@cs.hacettepe.edu.tr | Coordinator123! | COORDINATOR | mustChangePassword=true |
| g-freeman@cs.hacettepe.edu.tr | Crowbar1998! | STUDENT | academicYear=3, ACTIVE internship |
| 3rdyear@cs.hacettepe.edu.tr | 3rdYear! | STUDENT | academicYear=3, for UC02/BBM425 |
| advisor@cs.hacettepe.edu.tr | Advisor123! | ADVISOR | mustChangePassword=true |

## Critical Issues to Avoid

1. **UC02 file upload**: The backend expects multipart field `commitmentDocument` (not `file`). Use `FormData` and cast to bypass openapi-fetch typegen: `body: formData as unknown as { commitmentDocument: string }`
2. **mustChangePassword redirect**: Login currently redirects to wrong page. Use `/auth/change-password` not `/forgot-password`
3. **Coordinator approve button dead**: `setAction` is async — use `useEffect` or pass callback directly
4. **Refresh stampede**: `lib/api.ts` has no single-flight guard for concurrent token refreshes — parallel requests will fail

## API Patterns

- Public routes (no JWT): `/api/v1/auth/**`, `/api/v1/supervisor/**`
- Supervisor portal: uses separate `supervisorApi` client (no auth header)
- openapi-fetch: Always use `params.path` for path params — never template literals
- **Supervisor evaluation flow**: `validate` (GET, check token) → `verify` (POST, OTP) → `submit` (POST, evaluation data). Rating values: UI text maps to integers 1-5 (Poor=1, Needs Improvement=2, Satisfactory=3, Good=4, Excellent=5)

## Shell Syntax (PowerShell)

Bash tool uses PowerShell. Chain commands with `;` not `&&`:
```powershell
# Wrong
cd dir && npm run lint

# Correct
cd dir; npm run lint
```

## DB Migrations

When adding new `InternshipRegistrationStatus` values, run manual ALTER (Hibernate doesn't update check constraints):
```sql
ALTER TABLE internship_registrations DROP CONSTRAINT internship_registrations_status_check;
ALTER TABLE internship_registrations ADD CONSTRAINT internship_registrations_status_check
  CHECK (status::text = ANY (ARRAY['PENDING','APPROVED','REJECTED','REVISION_REQUIRED','AWAITING_SUPERVISOR','ACTIVE','SUPERVISOR_REJECTED','REPORT_SUBMITTED','EVALUATION_SUBMITTED','FINALIZED_SUCCESSFUL','FINALIZED_UNSUCCESSFUL','AWAITING_ADVISOR','ADVISOR_REJECTED','ADVISOR_REVISION_REQUIRED']::text[]));
```

## UC Status

| UC | Status |
|----|--------|
| UC01-UC06 | Done |
| UC07 | Backend done, frontend not started |
| UC08 | Backend done, frontend not started |
| UC09 | Done |
| UC12-UC14 | Not started |

## Commands

```bash
# Frontend
cd frontend; npm run lint    # ESLint (use ; not && in PowerShell)
cd frontend; npm run format  # Prettier write
cd frontend; npm run typegen # Regenerate API types from backend

# Backend
cd backend; ./mvnw clean package  # Build JAR
```

## See Also

- `backend/CLAUDE.md` — Backend conventions, entities, endpoints
- `frontend/AGENTS.md` — Frontend dev commands, architecture, patterns