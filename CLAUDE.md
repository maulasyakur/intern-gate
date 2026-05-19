# InternGate — A context file for both AI & humans

Internship management system for Hacettepe University CS Department. Handles the full lifecycle: student application → coordinator review → supervisor confirmation → report upload → coordinator finalization.

This project is done as part of the BBM384 Software Engineering Lab course in Spring 2026. This file serves as a shared context for both the development team and any AI assistant that can help with code generation. This is not the only source of truth — the backend and frontend CLAUDE.md files contain important technical details — but it provides a high-level overview of the project structure, use cases, and current progress.

## Monorepo Layout

```
interngate/
├── backend/    # Spring Boot 4 / Java 21 / PostgreSQL 15
├── frontend/   # React 19 / TypeScript / Vite / TanStack Router / Tailwind CSS 4
└── docs/       # Use case specs (USE_CASES.md)
```

**See `backend/CLAUDE.md` and `frontend/CLAUDE.md` for setup, conventions, and what's built. `frontend/AGENTS.md` is a quick-reference for other AI agents (Copilot, Devin, etc.).**

## GitLab

Project URL: https://gitlab.com/bbm384-26/indefatigables

Use `glab` CLI for MR operations (not `gh`):
```bash
glab mr view <number>           # MR details + description
glab mr diff <number>           # full diff (large diffs auto-saved to file)
glab mr checkout <number>       # check out MR branch locally
```

## MCP Configuration

`.mcp.json` is project-scoped. Postgres MCP reads credentials from `.env` via bash wrapper — set `PG_HOST`, `PG_PORT`, `PG_USER`, `PG_PASSWORD`, `PG_DATABASE` in `.env` before using postgres MCP tools.

## Use Case Status

| UC | Description | Status |
| --- | --- | --- |
| UC01 | User login, register, change password | ✓ Done |
| UC02 | Student submits internship application | ✓ Done |
| UC03 | Coordinator reviews and approves/rejects | ✓ Done |
| UC04 | Supervisor confirms internship via token + OTP email | ✓ Done |
| UC05 | Student uploads internship report PDF | ✓ Done |
| UC06 | Supervisor submits evaluation | ✓ Done |
| UC07 | Coordinator finalizes internship | ✓ Done |
| UC08 | Academic advisor approves multidisciplinary commitment | ✓ Done |
| UC09 | Track internship status and history | Backend done, needs end-to-end verification |
| UC10 | BİLSİS Excel import / student eligibility | ✓ Done |
| UC11 | Audit logging | Not started |
| UC12 | FAQ and announcements | Backend not started — frontend mock |
| UC13 | Password reset + mustChangePassword enforcement | mustChangePassword done; forgot-password backend not started — frontend mock |
| UC14 | View and edit profile | Backend not started — frontend mock |
| UC15 | Notifications | Not started |
| UC16 | Supervisor feedback survey | Backend not started — frontend mock |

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

## Demo 1 — DEL3 Results (April 9, 2026) — 93/100

UC01 was the mandatory auth baseline. Three critical UCs were demonstrated:

| UC  | Description                              | Owner  |
|-----|------------------------------------------|--------|
| UC01 | User login, register, change password  | Ufuk   |
| UC02 | Student submits internship application | Taha   |
| UC03 | Coordinator reviews and approves       | Joshua |
| UC05 | Student uploads internship report PDF  | Tameem |

UC04 wasn't implemented before Demo 1 — UC05 was demoed against a seeded
ACTIVE internship to bypass the UC04 dependency.

### Grader Feedback

1. **Whitespace** — UI elements are too crowded. Increase padding/margins throughout,
   reduce element sizes where needed, ensure clear section separation. Maula owns this.
2. **Delete operations** — show clear delete/withdraw flows in the demo. UC02 withdraw
   (`DELETE /registrations/{id}`) is already implemented — make sure it is explicitly
   scripted into the Demo 2 flow.

---

## Demo 2 — DEL4 Results (April 30, 2026)

UCs demonstrated for the first time: UC04, UC06, UC07, UC08. UC01–UC05 were re-demonstrated.

| UC | Description | Owner | Result |
|----|-------------|-------|--------|
| UC04 | Supervisor confirms internship via token + OTP | Ufuk | Done ✓ |
| UC06 | Supervisor submits evaluation | Joshua | Done ✓ |
| UC07 | Coordinator finalizes internship | Taha | Backend done ✓, frontend wired by Maula |
| UC08 | Academic advisor approves commitment | Ufuk | Done ✓ |
| UC09 | Track internship status and history | Tameem | Done ✓ |
| UC13/14 | Password reset + profile (backend) | Tameem | Near done at demo time, not shown |

Maula delivered mock-up pages for UC10–UC16 (MR !43, merged post-Demo 2).

---

## Final Demo — DEL5 (May 21, 2026)

Target: all 16 UCs implemented and demonstrated. Frontend mock pages for UC10–16 exist — **backend wiring is the remaining gap**.

| UC | Remaining work |
|----|----------------|
| UC10 | ✓ Done — `bilsis/` package parses BİLSİS .xlsx/.csv exports (fastexcel-reader) into a `bilsis_roster_entries` table per course. The active roster gates UC05 report submission via `InternshipReportService.assertStudentEnrolledInRequiredCourse`. `AuthService.register` consults the roster on signup to seed studentNumber/academicYear/advisor. Auto-creates missing advisors. Does NOT touch `Student.isEligible` — that flag is admin-toggleable only. Frontend: `/coordinator/student-list` and `/coordinator/statistics` wired. **Demo-scope deferrals (UC02 course-picker, year auto-advance, submission-window, etc.) documented in `backend/CLAUDE.md` → "UC10 scope decisions deferred for the May 21 demo".** |
| UC11 | User management CRUD + rule engine config (min duration, gap rules, deadlines). Frontend: wire admin user management and config pages. Audit logging out of scope for DEL5. |
| UC12 | FAQ + announcements: `faq/` package (FaqEntry, Announcement entities + CRUD endpoints). Frontend: wire `faq-panel.tsx` to `GET /api/v1/faq` and `GET /api/v1/announcements`. |
| UC13 | Forgot-password flow: `POST /auth/forgot-password` + `POST /auth/reset-password` (public, token-based). `mustChangePassword` redirect already done. Frontend pages exist (mock). |
| UC14 | Profile endpoints: `GET /api/v1/users/me` + `PUT /api/v1/users/me` in `user/` package. Frontend `profile-form.tsx` uses mock data — wire to real API. |
| UC15 | Notifications: `notification/` package + endpoints. Frontend: wire student notifications page. |
| UC16 | Supervisor survey + student survey: `survey/` package. Supervisor side: public token+OTP endpoints. Student side: authenticated submit endpoint triggered after finalization. Frontend pages exist (mock). |
