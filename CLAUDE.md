# InternGate — A context file for both AI & humans

Internship management system for Hacettepe University CS Department. Handles the full lifecycle: student application → coordinator review → supervisor confirmation → report upload → coordinator finalization.

This project is done as part of the BBM384 Software Engineering Lab course in Spring 2026. This file serves as a shared context for both the development team and any AI assistant that can help with code generation. This is not the only source of truth — the backend and frontend CLAUDE.md files contain important technical details — but it provides a high-level overview of the project structure, use cases, and current progress.

## Monorepo Layout

```
interngate/
├── backend/    # Spring Boot 4 / Java 21 / PostgreSQL 15
├── frontend/   # React 19 / TypeScript / Vite / TanStack Router / Tailwind CSS 4
└── docs/       # Use case specs (notion-use-cases.md)
```

**See `backend/CLAUDE.md` and `frontend/CLAUDE.md` for setup, conventions, and what's built. `frontend/AGENTS.md` is a quick-reference for other AI agents (Copilot, Devin, etc.).**

## MCP Configuration

`.mcp.json` is project-scoped. Postgres MCP reads credentials from `.env` via bash wrapper — set `PG_HOST`, `PG_PORT`, `PG_USER`, `PG_PASSWORD`, `PG_DATABASE` in `.env` before using postgres MCP tools.

## Implemented Use Cases

| UC | Description | Status |
| --- | --- | --- |
| UC01 | User login, register, change password | ✓ |
| UC02 | Student submits internship application | ✓ |
| UC03 | Coordinator reviews and approves/rejects | ✓ |
| UC04 | Supervisor confirms internship via token + OTP email | ✓ |
| UC05 | Student uploads internship report PDF | ✓ |
| UC06 | Supervisor submits evaluation | ✓ |
| UC08 | Academic advisor approves multidisciplinary commitment | ✓ |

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

## Demo 2 — DEL4 Task Assignment (Due: April 30, 2026)

Target: 8+ implemented UCs demonstrated. UC01–UC05 are done, UC04 is also done and
will be shown for the first time at Demo 2.

### UC Assignments

| UC   | Description                                             | Owner         | Backend Package              | Status      |
|------|---------------------------------------------------------|---------------|------------------------------|-------------|
| UC04 | Supervisor confirms internship via token + OTP          | Ufuk          | `token/`                     | Done ✓      |
| UC06 | Supervisor submits evaluation documents                 | Joshua        | `internship/evaluation/`     | Done ✓      |
| UC07 | Coordinator reviews and finalizes internship            | Taha          | `internship/finalization/`   | Backend Done ✓ |
| UC08 | Academic advisor approves multidisciplinary commitment  | Ufuk          | `advisor/`                  | Done ✓     |
| UC09 | Track internship status and history                     | Tameem        | `internship/registration/` (extend) | Near done |
| UC12 | FAQ and announcements                                   | Tameem        | `faq/`                       | Not started |
| UC13 | Password reset + mustChangePassword enforcement         | Tameem        | `auth/` (extend)             | Not started |
| UC14 | View and edit profile                                   | Tameem        | `user/` (extend)             | Not started |

Ufuk assists Tameem on UC13/UC14 if needed.
All frontend is owned by Maula. Ufuk assists with wiring and adjustments.

### Key Dependencies

- UC07 is blocked by UC06. Joshua must finish UC06 first.
- UC08 requires the multidisciplinary commitment document stored during UC02 submission.
- UC13 must enforce the existing `mustChangePassword` flag — non-student roles
  (COORDINATOR, ADVISOR, ADMIN) are prompted to change password on first login.
  Students are excluded (passwordless auth).

### UC06 — Supervisor Evaluation (Joshua)

**Trigger:** UC05 report upload. `InternshipReportService` must fire a new tokenized link + OTP
to `registration.supervisorEmail` after the report is saved. Add this call at the end of the
existing `submitReport()` method.

**Token flow** (mirrors UC04 exactly — study `token/SupervisorToken*` before starting):
1. Generate a new `SupervisorToken` row (UUID access token + 6-digit OTP, 72h expiry recommended).
   The existing `SupervisorToken` has a `@OneToOne` with `InternshipRegistration`, but the UC04
   token is **deleted** on confirm/reject, so creating a new row for the same registration is safe.
   You may reuse the same entity/table or create a parallel `SupervisorEvaluationToken` entity
   in `internship/evaluation/` to keep concerns separate — either works.
2. Email the supervisor via `EmailService` with a link to `/supervisor/evaluate?token=<uuid>`.
3. Supervisor opens link → enters OTP → fills out evaluation form → submits.
4. On submission: store evaluation, transition registration status to `EVALUATION_SUBMITTED`.

**New package:** `internship/evaluation/` with the standard layout:
`SupervisorEvaluation.java`, `SupervisorEvaluationRepository.java`, `SupervisorEvaluationService.java`,
`SupervisorEvaluationController.java`, `SupervisorEvaluationRequestDTO.java`.

**Endpoints** (all public — no JWT, same as UC04 supervisor endpoints):

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/supervisor/evaluation/validate?token=` | Gate page load — 404 invalid, 410 expired |
| POST | `/api/v1/supervisor/evaluation/verify` | `{token, otp}` → return registration + student details |
| POST | `/api/v1/supervisor/evaluation/submit` | `{token, otp, ...formFields}` → store evaluation, transition status |

**Evaluation form fields to capture** (map to entity columns):
- `attendanceDays` (int) — number of days the student was present
- `performanceRating` (enum or int 1–5)
- `engineeringBackground` (boolean) — supervisor declares Computer or EE background
- `comments` (text, optional)
- `resultDocumentApproved` (boolean) — Internship Result Document sign-off
- `evaluationDocumentApproved` (boolean) — Internship Report Evaluation Document sign-off

**Status values to add** to `InternshipRegistrationStatus` enum:
`EVALUATION_SUBMITTED` (after supervisor submits), `FINALIZED_SUCCESSFUL`, `FINALIZED_UNSUCCESSFUL`
(set by coordinator in UC07). Update the DB check constraint after adding — see backend CLAUDE.md.

**Notify** student and coordinator via email when evaluation is submitted.

**Frontend** (Maula, wired by Ufuk): New public page `/supervisor/evaluate?token=<uuid>` — same
three-stage pattern as `/supervisor/verify`: OTP entry → form → confirmation. Add
`features/supervisor-evaluation-api.ts` for the three API calls.

### UC07 — Coordinator Finalizes Internship (Taha)

**Blocked until UC06 is merged.**

Coordinator reviews all documents for a given registration and marks it successful or unsuccessful.
This is the final step in the internship lifecycle.

**New endpoint** (JWT required, COORDINATOR role):

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/registrations/evaluated` | List all registrations in `EVALUATION_SUBMITTED` status |
| GET | `/api/v1/registrations/{id}/documents` | Return registration + linked report + evaluation in one response |
| PUT | `/api/v1/registrations/{id}/finalize` | `{outcome: "SUCCESSFUL"|"UNSUCCESSFUL", feedback?}` → set final status |

**Business rules:**
- Only registrations in `EVALUATION_SUBMITTED` status can be finalized.
- Coordinator must provide written feedback when marking unsuccessful.
- Deadline: coordinator must finalize within 3 days of the evaluation submission date —
  store `evaluationSubmittedAt` on `InternshipRegistration` when UC06 submits.
  Surface a warning (not hard block) in the response if the deadline has passed.
- On finalize: email the student with the outcome and any feedback.

**Frontend** (Maula, wired by Taha): Extend the coordinator dashboard with a new
"Evaluated" tab/section listing `EVALUATION_SUBMITTED` registrations. Detail page shows
the report PDF link, evaluation form answers, and approve/reject controls.

### UC08 — Advisor Approves Multidisciplinary Commitment (Ufuk)

**Scope:** BBM425 (3rd year) students only. A 3rd-year student submitting a registration in UC02
also submits a Multidisciplinary Commitment Document. **First step:** confirm this document
is currently stored. Check `InternshipRegistration` entity — if there is no
`commitmentDocumentPath` field, add one (nullable, populated only for BBM425 registrations).
Store it the same way report PDFs are stored: `uploads/commitments/{studentId}/{registrationId}/{filename}`.

**Flow:**
1. Student submits UC02 registration with commitment document attached.
   - Add `commitmentDocument` as an optional `MultipartFile` to `POST /api/v1/registrations`.
   - If the student is 3rd year and no document is attached, reject with a specific error.
   - Save the file to disk and store the path on the registration.
2. UC02 submission triggers an email notification to the assigned Academic Advisor
   (`registration.student.advisor`). The `Student` entity does **not yet have** an `advisor`
   association — add a `@ManyToOne Advisor advisor` field to `Student.java` and wire it in
   `DataSeeder` for `3rdyear@cs.hacettepe.edu.tr`.
3. Advisor logs in and reviews the document.

**New endpoints** (JWT required, ADVISOR role):

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/advisor/commitments/pending` | List all 3rd-year registrations awaiting advisor approval |
| GET | `/api/v1/advisor/commitments/{id}/document` | Serve the commitment document PDF |
| PUT | `/api/v1/advisor/commitments/{id}/approve` | Advisor approves — records approval |
| PUT | `/api/v1/advisor/commitments/{id}/reject` | `{feedback}` — advisor rejects, notifies student |

**Approval gate:** a BBM425 registration should not advance past PENDING to AWAITING_SUPERVISOR
until **both** the coordinator (UC03) and the academic advisor (UC08) have approved.
Add an `advisorApproved` boolean column to `InternshipRegistration` (default `false` for BBM325,
`null` for BBM425 until reviewed). Coordinator approval endpoint (`PUT /registrations/{id}/approve`)
must check `advisorApproved == true` for 3rd-year registrations before transitioning status.

**Frontend** (Maula, wired by Ufuk): New advisor layout + sidebar (mirror the coordinator layout).
Pages: pending commitments list, document viewer with approve/reject controls.
Add advisor route guard in `advisor/route.tsx` checking `role === "ADVISOR"`.

### UC09 — Track Internship Status and History (Tameem)

The existing `GET /api/v1/registrations/my` already returns most needed data. Verify and extend:

**Backend — what to verify/add:**
- Response must include: `id`, `companyName`, `companyAddress`, `supervisorEmail`,
  `startDate`, `endDate`, `status`, `coordinatorFeedback`, `supervisorFeedback`, `createdAt`, `updatedAt`.
- Add `internshipType` field (`BBM325` | `BBM425`) to `InternshipRegistration` entity and
  populate it on submission. This lets the frontend label each past internship correctly.
- Add `GET /api/v1/registrations/{id}` (student-scoped) to fetch a single registration by ID
  if a detail page is needed.
- No new status values needed for UC09 — all statuses already exist.

**Business rule to surface:** if a student has two registrations and the semester gap rule
was violated (both under the same course code, or internships in consecutive semesters),
flag it in the response. Add a boolean `hasComplianceWarning` and `complianceNote` string
to the registration DTO.

**Frontend:** The student's `/student/my-internships` page already shows a status stepper.
Extend it to:
- List all past internships (not just the latest one) with company, dates, type, and final outcome.
- Show coordinator feedback and supervisor feedback inline for each registration.
- Highlight any compliance warnings from the backend.

### UC12 — FAQ and Announcements (Tameem)

New package: `faq/` with two sub-features — FAQ entries and Announcements.

**Entities:**
- `FaqEntry` — `id`, `question` (text), `answer` (text), `displayOrder` (int), `createdAt`
- `Announcement` — `id`, `title` (varchar), `body` (text), `createdBy` (FK → User),
  `createdAt`, `updatedAt`, `expiresAt` (nullable — null means no expiry)

**Endpoints:**

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/v1/faq` | JWT required (any role) | List all FAQ entries ordered by `displayOrder` |
| GET | `/api/v1/announcements` | JWT required (any role) | List active announcements (not expired) |
| POST | `/api/v1/faq` | COORDINATOR or ADMIN | Create FAQ entry |
| PUT | `/api/v1/faq/{id}` | COORDINATOR or ADMIN | Edit FAQ entry |
| DELETE | `/api/v1/faq/{id}` | COORDINATOR or ADMIN | Delete FAQ entry |
| POST | `/api/v1/announcements` | COORDINATOR or ADMIN | Create announcement |
| PUT | `/api/v1/announcements/{id}` | COORDINATOR or ADMIN | Edit announcement |
| DELETE | `/api/v1/announcements/{id}` | COORDINATOR or ADMIN | Delete announcement |

**SecurityConfig note:** `SecurityConfig` only whitelists `/api/v1/auth/**` and `/api/v1/supervisor/**`
as public. Both FAQ and announcement read endpoints require a valid JWT — they are NOT public
unless you explicitly add `/api/v1/faq` and `/api/v1/announcements` to the permit-all list in
`SecurityConfig`. The use case spec says company supervisors (no account) can also read the FAQ,
but for the demo scope, requiring JWT for all reads is acceptable. If you want true public access,
add `.requestMatchers("/api/v1/faq", "/api/v1/announcements").permitAll()` to the SecurityConfig
filter chain.

**Frontend:** Add a "FAQ & Announcements" page reachable from both the student and coordinator sidebars.
Students see read-only views of both sections. Coordinator/admin users get create/edit/delete controls
inline. Announcements are shown at the top as time-stamped cards; FAQ entries are shown as an
accordion below.

### UC13 — Password Reset (Tameem)

Two independent sub-tasks:

**Sub-task A — Forgot password flow:**
1. Add `POST /api/v1/auth/forgot-password` (public): accepts `{email}`. Looks up the user,
   generates a UUID reset token with a 1-hour expiry, stores it (new entity `PasswordResetToken`
   or a column on `User`), and emails the user a reset link.
   - Link format: `http://localhost:3000/auth/reset-password?token=<uuid>`
   - Do not reveal whether the email exists — always return 200 with a generic message.
2. Add `POST /api/v1/auth/reset-password` (public): accepts `{token, newPassword}`.
   Validates token exists and hasn't expired, applies the same password rules as registration
   (min 8 chars, 1 uppercase, 1 number), hashes and saves the new password, invalidates the token.
3. **Frontend:** Add `/auth/forgot-password` (email input form) and `/auth/reset-password`
   (new password form) pages. Link "Forgot password?" from the login page.

**Sub-task B — `mustChangePassword` enforcement:**
Non-student roles (COORDINATOR, ADVISOR, ADMIN) have `mustChangePassword = true` by default
on their seeded accounts. After login, if `mustChangePassword` is true, the frontend must
redirect to the change-password page before allowing access to any other route.

The login response already returns `mustChangePassword` in the JWT response body. Add this
check to the role-based redirect in `routes/index.tsx`: if `mustChangePassword === true`,
navigate to `/auth/change-password` instead of the normal dashboard. The existing
`POST /api/v1/auth/change-password` endpoint already handles the password update and
clears the flag.

Students are excluded — they use university SSO and never have a local password to change.

### UC14 — View and Edit Profile (Tameem)

Extend the existing `user/` package — no new package needed.

**New endpoints** (JWT required, any role):

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/users/me` | Return the authenticated user's profile |
| PUT | `/api/v1/users/me` | Update editable fields |

**Profile response** should include all base `User` fields plus role-specific extras:
- All roles: `id`, `firstName`, `lastName`, `email`, `role`, `createdAt`
- STUDENT only: `studentNumber`, `academicYear`, `isEligible`

Note: `academicYear` is set by coordinator via BİLSİS Excel upload (UC10), not
self-reported or auto-derived. Students may take BBM325/BBM425 outside the typical
year (e.g. summer BBM325, early BBM425) — the system should not enforce year-based
rules beyond what the coordinator-uploaded eligible student list already encodes.

**Editable fields** (PUT body):
- All roles: `firstName`, `lastName` (keep it simple — no contact email/phone for now
  since those aren't in the entity yet)
- Do not allow changing `email`, `role`, `studentNumber`, or `academicYear` via this endpoint.

**Frontend:** Replace the placeholder `/student` and `/coordinator` index pages with a simple
profile card showing the user's details. Add an Edit button that opens an inline form for the
editable fields. A single `ProfileCard` component can be shared across roles.

### DEL4 Document Deadlines

| Deliverable                | Deadline              |
|----------------------------|-----------------------|
| Demo 2 presentation        | April 30, 2026 09:30  |
| Test Result Report         | May 3, 2026 23:00     |
| Coding Standard            | May 3, 2026 23:00     |
| Design Diagram Document    | May 3, 2026 23:00     |
| Updated Test Cases         | May 3, 2026 23:00     |

Each UC owner writes the test results for their own UC.
Design diagrams: sequence diagrams required for UC01–UC09.
