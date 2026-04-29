# InternGate — AGENTS.md

Internship management system for Hacettepe University CS Dept. Full lifecycle: student application → coordinator review → supervisor confirmation → report upload → finalization.

Stack: Spring Boot 4 / Java 21 / PostgreSQL 15 (backend) + React 19 / TypeScript / Vite / TanStack Router / Tailwind CSS 4 / shadcn/ui (frontend).

## Running the Stack

```bash
# 1. Start PostgreSQL + Mailpit
docker compose up db mailpit

# 2. Backend (separate terminal)
cd backend && ./mvnw spring-boot:run -Dspring-boot.run.profiles=local

# 3. Frontend (separate terminal)
cd frontend && npm run dev
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8080/api/v1 |
| Mailpit (email UI) | http://localhost:8025 |

## Use Cases (UC)

| UC | Description | Backend | Frontend |
|----|------------|---------|---------|
| UC01 | Login, register, change password | ✓ | ✓ |
| UC02 | Student submits internship application | ✓ | ✓ |
| UC03 | Coordinator reviews and approves/rejects | ✓ | ✓ |
| UC04 | Supervisor confirms via token + OTP | ✓ | ✓ |
| UC05 | Student uploads internship report PDF | ✓ | ✓ (at /student/report) |
| UC06 | Supervisor submits evaluation | ✓ | partially done |
| UC07 | Coordinator finalizes internship | not started | not started |
| UC08 | Advisor approves multidisciplinary commitment | ✓ | not started |
| UC09 | Track internship status and history | ✓ | ✓ (at /student/history) |
| UC12 | FAQ and announcements | not started | not started |
| UC13 | Password reset + mustChangePassword | not started | not started |
| UC14 | View and edit profile | not started | not started |

## Key API Endpoints

| Endpoint | Method | Auth | Description |
|----------|-------|------|-------------|
| `/api/v1/registrations/my` | GET | STUDENT | List student's registrations |
| `/api/v1/reports` | POST | STUDENT | Upload report (multipart) |
| `/api/v1/reports/my` | GET | STUDENT | List uploaded reports |
| `/api/v1/registrations/pending` | GET | COORDINATOR | List pending registrations |
| `/api/v1/supervisor/validate` | GET | Public | Validate supervisor token |
| `/api/v1/supervisor/confirm` | POST | Public | Supervisor confirms internship |

## Seeded Test Accounts

| Email | Password | Role | Notes |
|-------|----------|------|-------|
| vance@cs.hacettepe.edu.tr | VanceNeverDies! | COORDINATOR | mustChangePassword=true |
| g-freeman@cs.hacettepe.edu.tr | Crowbar1998! | STUDENT | academicYear=3, has ACTIVE internship |
| 2ndyear@cs.hacettepe.edu.tr | 2ndYear! | STUDENT | academicYear=2 |
| 3rdyear@cs.hacettepe.edu.tr | 3rdYear! | STUDENT | academicYear=3 |
| firstyear@cs.hacettepe.edu.tr | Test1234! | STUDENT | academicYear=1, blocked from UC02 |
| iroh@cs.hacettepe.edu.tr | JasmineTea88! | ADVISOR | mustChangePassword=true |
| gman@cs.hacettepe.edu.tr | GMAN2004! | ADMIN | mustChangePassword=true |

## Key Notes

- **Public routes**: `/api/v1/auth/**` and `/api/v1/supervisor/**` — no JWT needed.
- **Supervisor portal**: token + OTP flow, no login. Uses separate unauthenticated API client (`supervisor-api.ts`).
- **mustChangePassword**: COORDINATOR, ADVISOR, ADMIN accounts have this flag on first login.
- **DB enum constraints**: adding new `InternshipRegistrationStatus` values requires manual `ALTER TABLE`. See `backend/CLAUDE.md`.

## See Also

- `backend/CLAUDE.md` — Backend conventions, entities, endpoints
- `frontend/AGENTS.md` — Frontend dev commands, architecture, patterns