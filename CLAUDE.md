# InternGate — A context file for both AI & humans

Internship management system for Hacettepe University CS Department. Handles the full lifecycle: student application → coordinator review → supervisor confirmation → report upload → coordinator finalization.

## Monorepo Layout

```
interngate/
├── backend/    # Spring Boot 4 / Java 21 / PostgreSQL 15
├── frontend/   # React 19 / TypeScript / Vite / TanStack Router / Tailwind CSS 4
└── docs/       # Use case specs (notion-use-cases.md)
```

**See `backend/CLAUDE.md` and `frontend/CLAUDE.md` for setup, conventions, and what's built.**

## Implemented Use Cases

| UC | Description | Status |
| --- | --- | --- |
| UC01 | User login, register, change password | ✓ |
| UC02 | Student submits internship application | ✓ |
| UC03 | Coordinator reviews and approves/rejects | ✓ |
| UC04 | Supervisor confirms internship via token + OTP email | ✓ |
| UC05 | Student uploads internship report PDF | ✓ |

## Running the Full Stack Locally

```bash
# 1. Start PostgreSQL + Mailpit
docker compose up db mailpit

# 2. Backend (separate terminal)
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=local

# 3. Frontend (separate terminal)
cd frontend
npm run dev
```

| Service | URL |
| --- | --- |
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8080/api/v1 |
| Mailpit (email UI) | http://localhost:8025 |
