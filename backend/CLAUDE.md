# InternGate Backend — CLAUDE.md

Spring Boot 4.0.5 / Java 21 / PostgreSQL 15.

## First-time Setup

**Prerequisites:** Java 21 (Eclipse Temurin recommended — matches the Dockerfile runtime), Docker

**1. Create `.env`** in the project root (next to `docker-compose.yml`):

```bash
cp .env.example .env
# Default values in .env.example are fine for local dev
```

Never commit `.env`.

**2. Create `src/main/resources/application-local.properties`** (already gitignored).

This file overrides the Docker service hostnames and adds local-only secrets. At minimum it needs:

```properties
# Override Docker hostnames for local dev
spring.datasource.url=jdbc:postgresql://localhost:5432/interngate
spring.datasource.username=<value from your .env>
spring.datasource.password=<value from your .env>
spring.mail.host=localhost

# JWT secret — any string of at least 32 characters, dev only
jwt.secret=interngate-dev-jwt-secret-key-2026!!

# Coordinator email for notifications (matches seeded account)
interngate.coordinator.email=coordinator@cs.hacettepe.edu.tr
```

Hardcode the DB credentials from your `.env` here — Maven does not read `.env` automatically like Docker Compose does.

## Daily Development Flow

**1. Start supporting services** (PostgreSQL + Mailpit):

```bash
docker compose up db mailpit
```

**2. In a separate terminal, run the backend:**

```bash
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=local
# or for windows
./mvnw spring-boot:run "-Dspring-boot.run.profiles=local"
```

First run downloads Maven dependencies — takes a few minutes. Subsequent runs are fast. Hot reload via Spring Boot DevTools restarts the app automatically on source changes.

## Verifying Everything Works

| Check              | How                                            | Expected result                                  |
| ------------------ | ---------------------------------------------- | ------------------------------------------------ |
| Backend up         | `curl http://localhost:8080/api/v1/auth/login` | 400 Bad Request (no body sent)                   |
| Database connected | App starts without errors                      | No crash on startup means DB is reachable        |
| Mailpit up         | Open `http://localhost:8025`                   | Mailpit web UI loads — all emails render as HTML |

On first startup `DataSeeder` inserts the seeded accounts automatically — you'll see `[DataSeeder] Seeded ...` lines in the console.

## Testing Auth Endpoints

Register a new student:

```bash
curl -X POST http://localhost:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Test","lastName":"Student","email":"b2230356136@cs.hacettepe.edu.tr","password":"Test1234!"}'
```

Login as coordinator:

```bash
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"coordinator@cs.hacettepe.edu.tr","password":"Coordinator123!"}'
```

Both return `{"token":"eyJ...","role":"...","mustChangePassword":...}`. Use the token on protected endpoints:

```bash
curl http://localhost:8080/api/v1/some-endpoint \
  -H "Authorization: Bearer <token>"
```

## Seeded Test Accounts

Managed in `config/DataSeeder.java`. Most accounts have `mustChangePassword: false` for easier testing.

| Role        | Email                             | Password          | Notes                                                                      |
| ----------- | --------------------------------- | ----------------- | -------------------------------------------------------------------------- |
| COORDINATOR | `coordinator@cs.hacettepe.edu.tr` | `Coordinator123!` | mustChangePassword=true                                                    |
| STUDENT     | `g-freeman@cs.hacettepe.edu.tr`   | `Crowbar1998!`    | academicYear=3, seeded ACTIVE internship at Black Mesa — use for UC05 demo |
| STUDENT     | `2ndyear@cs.hacettepe.edu.tr`     | `2ndYear!`        | academicYear=2                                                             |
| STUDENT     | `3rdyear@cs.hacettepe.edu.tr`     | `3rdYear!`        | academicYear=3                                                             |
| STUDENT     | `firstyear@cs.hacettepe.edu.tr`   | `Test1234!`       | academicYear=1, mustChangePassword=true, blocked from UC02                 |
| ADVISOR     | `advisor@cs.hacettepe.edu.tr`     | `Advisor123!`     | mustChangePassword=true                                                    |
| ADMIN       | `admin@cs.hacettepe.edu.tr`       | `Admin123!`       | mustChangePassword=true                                                    |

Note: `isEligible` defaults to `true` for all students (including newly registered ones). `academicYear` defaults to `1`. First-year students are still blocked from UC02 by the academic year check.

## Resetting the Database

Full wipe (drops all data, re-seeds on next startup):

```bash
docker compose down -v
docker compose up db mailpit
```

Partial wipe (clears registrations/reports, keeps user accounts):

```sql
DELETE FROM internship_reports;
DELETE FROM supervisor_access_tokens;
DELETE FROM internship_registrations;
```

Reset a single student's report for re-testing:

```sql
DELETE FROM internship_reports WHERE student_id = (SELECT id FROM users WHERE email = '<email>');
UPDATE internship_registrations SET status = 'ACTIVE' WHERE student_id = (SELECT id FROM users WHERE email = '<email>');
```

## What's Already Built

### Entities (`user/` and `internship/registration/`)

- `User` — base class: id, firstName, lastName, email, password (nullable), role, mustChangePassword, createdAt
- `Student extends User` — studentNumber, academicYear, isEligible, advisor (ManyToOne → Advisor, nullable)
- `Coordinator extends User` — no extra fields
- `Advisor extends User` — no extra fields
- `Admin extends User` — no extra fields
- `InternshipRegistration` — companyName, companyAddress, supervisorEmail, startDate, endDate, status, internshipType, isMultidisciplinary, commitmentDocumentPath, coordinatorFeedback, supervisorFeedback, advisorFeedback, createdAt, updatedAt
- `InternshipRegistrationStatus` enum — PENDING, APPROVED, REJECTED, REVISION_REQUIRED, AWAITING_SUPERVISOR, ACTIVE, SUPERVISOR_REJECTED, REPORT_SUBMITTED, EVALUATION_SUBMITTED, AWAITING_ADVISOR, ADVISOR_REJECTED, ADVISOR_REVISION_REQUIRED
- `InternshipType` enum — BBM325 (2nd year), BBM425 (3rd year); set on registration submit, used for UC08 routing and UC09 frontend labeling
- `SupervisorToken` — accessToken (UUID), verificationCode (6-digit OTP), expiresAt, registration (OneToOne)
- `Role` enum — STUDENT, COORDINATOR, ADVISOR, ADMIN

### Auth (UC01 — `auth/`)

| Method | Endpoint                       | Access       | Description                                                                                              |
| ------ | ------------------------------ | ------------ | -------------------------------------------------------------------------------------------------------- |
| POST   | `/api/v1/auth/register`        | Public       | Students only. Email must end with `@cs.hacettepe.edu.tr`. Password: min 8 chars, 1 uppercase, 1 number. |
| POST   | `/api/v1/auth/login`           | Public       | All roles. Returns JWT + role + mustChangePassword.                                                      |
| POST   | `/api/v1/auth/change-password` | JWT required | Validates current password, sets new password, clears mustChangePassword flag.                           |

JWT tokens expire after 24 hours. All other endpoints require `Authorization: Bearer <token>`.

### Config (`config/`)

- `SecurityConfig` — CSRF disabled, stateless sessions, CORS for `http://localhost:3000`, `/api/v1/auth/**` and `/api/v1/supervisor/**` are public, everything else requires JWT
- `DataSeeder` — seeds coordinator, student, advisor, admin on startup if they don't exist
- `JwtAuthFilter` — reads JWT from `Authorization: Bearer` header, sets Spring Security context

### UC02 — Internship Registration Submission ✓

`InternshipRegistrationService` + `InternshipRegistrationController` in `internship/registration/`.

| Method | Endpoint                                         | Role    | Description                                                                                                                       |
| ------ | ------------------------------------------------ | ------- | --------------------------------------------------------------------------------------------------------------------------------- |
| POST   | `/api/v1/registrations`                          | STUDENT | Submit registration. Validates: not 1st year, is eligible, ≥20 working days (excludes weekends + holidays), no duplicate company. |
| DELETE | `/api/v1/registrations/{id}`                     | STUDENT | Withdraw a PENDING registration (must belong to the student).                                                                     |
| GET    | `/api/v1/registrations/my`                       | STUDENT | List the student's own registrations. Returns coordinatorFeedback and supervisorFeedback.                                         |
| POST   | `/api/v1/registrations/{id}/commitment-document` | STUDENT | Upload commitment PDF (multipart). BBM425 only, status must be PENDING. PDF ≤10 MB.                                               |
| PUT    | `/api/v1/registrations/{id}/resubmit-commitment` | STUDENT | Re-upload after advisor revision. Status must be ADVISOR_REVISION_REQUIRED → AWAITING_ADVISOR.                                    |

### UC03 — Coordinator Reviews Registration ✓

| Method | Endpoint                              | Role        | Description                                                                                |
| ------ | ------------------------------------- | ----------- | ------------------------------------------------------------------------------------------ |
| GET    | `/api/v1/registrations/pending`       | COORDINATOR | List all PENDING registrations.                                                            |
| PUT    | `/api/v1/registrations/{id}/approve`  | COORDINATOR | PENDING → AWAITING_SUPERVISOR. Generates supervisor token (24h expiry) + sends HTML email. |
| PUT    | `/api/v1/registrations/{id}/reject`   | COORDINATOR | PENDING → REJECTED. Requires feedback in request body.                                     |
| PUT    | `/api/v1/registrations/{id}/revision` | COORDINATOR | PENDING → REVISION_REQUIRED. Requires feedback in request body.                            |

### UC04 — Supervisor Confirms Internship ✓

`SupervisorTokenService` + `SupervisorTokenController` in `token/`.

All endpoints are **public** (no JWT) — supervisor has no account in the system.

| Method | Endpoint                             | Description                                                                                                                                 |
| ------ | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/api/v1/supervisor/validate?token=` | Checks token exists and hasn't expired. Called on page load to gate the OTP form. Returns 404 (invalid) or 410 (expired).                   |
| POST   | `/api/v1/supervisor/verify`          | `{token, otp}` — validates both, returns registration details (student name, company, dates).                                               |
| POST   | `/api/v1/supervisor/confirm`         | `{token, otp}` — AWAITING_SUPERVISOR → ACTIVE. Deletes token, emails student + coordinator.                                                 |
| POST   | `/api/v1/supervisor/reject`          | `{token, otp, feedback}` — AWAITING_SUPERVISOR → SUPERVISOR_REJECTED. Sets supervisorFeedback, deletes token, emails student + coordinator. |

Token flow: coordinator approves → UUID token + 6-digit OTP generated → stored in `supervisor_access_tokens` table with 24h expiry → HTML email sent to supervisor's company email → supervisor opens link, enters OTP, confirms or rejects.

### UC05 — Student Uploads Report PDF ✓

`InternshipReportService` + `InternshipReportController` in `internship/report/`.

| Method | Endpoint             | Role    | Description                                                                                                                                                                                                    |
| ------ | -------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| POST   | `/api/v1/reports`    | STUDENT | Upload PDF (multipart). Validates: registration is ACTIVE, PDF only, ≤10 MB, no duplicate per registration. Transitions registration → REPORT_SUBMITTED. Sends HTML email to student, supervisor, coordinator. |
| GET    | `/api/v1/reports/my` | STUDENT | List the student's submitted reports.                                                                                                                                                                          |

PDF files are stored on the local filesystem at `uploads/reports/{studentId}/{registrationId}/{uuid}_{filename}`. Path is persisted in DB. In Docker, the directory is mounted as a named volume (`report_uploads`) so files survive container restarts.

Two stubs remain (documented with TODOs):

- `assertWithinSubmissionWindow()` — no-op until `SemesterService` is built
- `assertStudentEnrolledInRequiredCourse()` — no-op until `CourseEnrollmentService` is built

### Email (`mail/EmailService.java`)

All emails are sent as **HTML** using `MimeMessage` + `MimeMessageHelper`. A shared private `buildHtml(greeting, bodyHtml)` method wraps every email in a consistent branded layout (purple header bar, white card body, footer). Google Fonts Inter is linked in the head.

Frontend URL in email links: use the `appUrl` field (`@Value("${interngate.app.url:http://localhost:3000}")`). Do not hardcode `localhost:3000`. Set `APP_URL` env var in Docker/production.

Methods:

- `sendSupervisorToken(to, token, otp)` — CTA button linking to verify page + highlighted OTP code block
- `sendSupervisorConfirmedToStudent / ToCoordinator` — confirmation notifications
- `sendSupervisorRejectedToStudent / ToCoordinator` — rejection notifications with red callout block for the reason
- UC05 report notifications are inline in `InternshipReportService` (not yet migrated to EmailService)
- `sendSupervisorEvaluationRequest(to, token, otp, studentName)` — CTA button linking to `/supervisor/evaluate?token=` + OTP code block
- `sendEvaluationSubmittedToStudent(to, firstName)` — notifies student when supervisor submits evaluation
- `sendEvaluationSubmittedToCoordinator(to, studentName)` — notifies coordinator when evaluation is ready for finalization
- `sendAdvisorCommitmentReview(to, studentName, isMultidisciplinary, registrationId)` — sent to advisor when coordinator approves BBM425
- `sendAdvisorRejectedToStudent(to, firstName, feedback)` — sent to student when advisor rejects
- `sendAdvisorRevisionToStudent(to, firstName, feedback)` — sent to student when advisor requires revision
- `sendDocumentResubmittedToAdvisor(to, studentName)` — sent to advisor when student resubmits after revision

### UC06 — Supervisor Evaluation ✓

`SupervisorEvaluationService` + `SupervisorEvaluationController` in `internship/evaluation/`.

Triggered by UC05: `InternshipReportService.submitReport()` calls `evaluationService.triggerEvaluationFlow()` after saving the report. This generates a new `SupervisorToken` (72h expiry) and emails the supervisor a link to `/supervisor/evaluate?token=<uuid>`.

All endpoints are **public** (no JWT) — same pattern as UC04.

| Method | Endpoint                                        | Description                                                                                                                                      |
| ------ | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| GET    | `/api/v1/supervisor/evaluation/validate?token=` | Gate page load — 404 invalid, 410 expired.                                                                                                       |
| POST   | `/api/v1/supervisor/evaluation/verify`          | `{token, otp}` — validates both, returns registration + student details.                                                                         |
| POST   | `/api/v1/supervisor/evaluation/submit`          | `{token, otp, ...formFields}` — stores evaluation, transitions registration → EVALUATION_SUBMITTED, deletes token, emails student + coordinator. |

Token reuses the `SupervisorToken` entity/table. UC04 token is deleted on confirm/reject, so a new row for the same registration is safe.

Evaluation form fields stored in `supervisor_evaluations` table:

- Section A (General Behavior): `discipline`, `workEffort`, `relations` (int 1–5), `attendanceNote` (text)
- Section B (Performance): `comprehension`, `completionSpeed`, `teamWork`, `programmingLevel` (int 1–5)
- Section C: `engineeringRequirementMet` (boolean), `supervisorMajor` (text), `finalGrade` (int 0–100), `isSuccessful` (boolean), `digitalSignature` (base64 text)

**DB note:** `EVALUATION_SUBMITTED` was added to `InternshipRegistrationStatus`. Run the constraint update or `docker compose down -v` before testing — see DB Check Constraints section above.

### UC08 — Advisor Approves Multidisciplinary Commitment ✓ (backend)

`AdvisorCommitmentService` + `AdvisorCommitmentController` in `advisor/`.
All endpoints require JWT + ADVISOR role.

| Method | Endpoint                                    | Description                                                                |
| ------ | ------------------------------------------- | -------------------------------------------------------------------------- |
| GET    | `/api/v1/advisor/commitments/pending`       | List AWAITING_ADVISOR registrations for this advisor                       |
| GET    | `/api/v1/advisor/commitments/revision`      | List ADVISOR_REVISION_REQUIRED registrations for this advisor              |
| GET    | `/api/v1/advisor/commitments/{id}/document` | Serve commitment PDF as download                                           |
| PUT    | `/api/v1/advisor/commitments/{id}/approve`  | AWAITING_ADVISOR → AWAITING_SUPERVISOR (triggers supervisor token + email) |
| PUT    | `/api/v1/advisor/commitments/{id}/reject`   | `{feedback}` → ADVISOR_REJECTED, emails student                            |
| PUT    | `/api/v1/advisor/commitments/{id}/revision` | `{feedback}` → ADVISOR_REVISION_REQUIRED, emails student                   |

Commitment PDFs stored at `uploads/multidisciplinary-docs/{studentId}/{registrationId}/{uuid}_{filename}`. Configure via `commitment.upload.dir` property.
Ownership check: advisor can only act on registrations where `student.advisor.email == advisorEmail`.

### UC10 — BİLSİS Import + Roster Gate + Coordinator Statistics ✓

`BilsisImportService` + `BilsisImportController` in `bilsis/`, `StatisticsService` + `StatisticsController` in `internship/registration/`.

The import does **not** flip `Student.isEligible`. Instead, every CSV row becomes a `BilsisRosterEntry` keyed on `(courseType, studentNumber)`. The active roster for each course gates UC05 report submission. `AuthService.register` consults the roster on signup to seed new accounts.

All endpoints require JWT + COORDINATOR role.

| Method | Endpoint                                      | Description                                                                                                                                                                                |
| ------ | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| POST   | `/api/v1/coordinator/bilsis/imports`          | Multipart upload (`file`, `label`, `courseType`). Parses `.xlsx` (fastexcel-reader) or `.csv`, upserts roster rows. For each row where a `Student` already exists, mirrors academicYear + advisor onto it. Deactivates the previous import for this course and deletes its roster entries. |
| GET    | `/api/v1/coordinator/bilsis/imports`          | List previously uploaded imports, newest first. Only one import is `active` per `courseType`.                                                                                              |
| DELETE | `/api/v1/coordinator/bilsis/imports/{id}`     | Removes the import + its roster entries. Existing `Student` rows are NOT reverted (academicYear / advisor stay as last seen).                                                              |
| GET    | `/api/v1/coordinator/statistics`              | Aggregate counts: registrations by status / course type; eligible-student counts; **roster counts per course**; totals.                                                                    |

Response shape (`ImportResult`): `{ importId, label, courseType, totalRows, rosterEntries, studentsUpdated, pendingRegistrationCount, advisorsCreated, pendingRegistrationRows }`. Rows where no `Student` exists yet become `pendingRegistrationRows` — the roster entry is still written, and the student will get their academicYear/advisor filled in when they self-register later.

Excel column mapping (column-order based, headers skipped): `[0] Öğrenci No` → `studentNumber`, `[2] Adı` / `[3] Soyadı` → roster `firstName`/`lastName` (informational, never overwrites existing `User` rows), `[6] Sınıf` → `academicYear`, `[8] Danışman` → resolved/created `Advisor`, `[9] E-Posta` → email key for the UC01 lookup.

Advisor auto-create: titles like `Prof.Dr.`, `Doç.Dr.`, `Dr.`, `Öğr.Gör.` are stripped; last token = lastName, the rest = firstName; synthetic email `<firstName>.<lastName>@cs.hacettepe.edu.tr` (collision-suffixed), `password = null`, `mustChangePassword = true`. `toTitleCase` strips U+0307 (Java's `Locale.ROOT.toLowerCase` inserts a combining dot for Turkish İ) and the JPQL match also strips it on both sides — both fixes are required to avoid duplicate advisor rows.

UC05 gate: `InternshipReportService.assertStudentEnrolledInRequiredCourse(student, registration.internshipType)` returns 403 with a clear message if the student isn't in the active roster for that course.

UC01 seeding: `AuthService.register` queries `BilsisRosterEntryRepository.findAllActiveByEmail` and, if any roster entry matches, copies `studentNumber`, `academicYear`, `advisor` onto the new `Student` row. Otherwise defaults apply (`studentNumber = email prefix`, `academicYear = 1`, `advisor = null`).

**`Student.isEligible` default is `false`**; `DataSeeder` explicitly sets `.isEligible(true)` for the demo accounts (firstyear stays false). Admin tooling (UC11) flips it for new students; BİLSİS import no longer touches it.

### UC07 — Coordinator Finalizes Internship ✓ (backend)

`FinalizationService` + `FinalizationController` in `internship/finalization/`.
All endpoints require JWT + COORDINATOR role.

| Method | Endpoint                                     | Description                                                                              |
| ------ | -------------------------------------------- | ---------------------------------------------------------------------------------------- |
| GET    | `/api/v1/registrations/evaluated`            | List all EVALUATION_SUBMITTED registrations                                              |
| GET    | `/api/v1/registrations/{id}/documents`       | Full registration + linked report + supervisor evaluation in one response                |
| GET    | `/api/v1/registrations/{id}/report-document` | Serve the report PDF inline (Content-Disposition: inline)                                |
| PUT    | `/api/v1/registrations/{id}/finalize`        | `{outcome: "SUCCESSFUL"\|"UNSUCCESSFUL", feedback?}` → sets final status, emails student |

Only registrations in `EVALUATION_SUBMITTED` status can be finalized. Feedback is required when outcome is `UNSUCCESSFUL`.

## Package Structure

Root package: `com.indefatigables.interngate`

Each feature lives in its own sub-package. Follow this layout inside every package:

```text
<feature>/
├── <Feature>.java           # JPA entity
├── <Feature>Repository.java # extends JpaRepository
├── <Feature>Service.java    # @Service, business logic
├── <Feature>Controller.java # @RestController
├── <Feature>DTO.java        # request/response shapes (no raw entity exposure)
└── <Feature>Mapper.java     # entity ↔ DTO conversion
```

| Package                    | Status      | Use cases                                                                       |
| -------------------------- | ----------- | ------------------------------------------------------------------------------- |
| `auth/`                    | Done        | UC01 login, register, change-password                                           |
| `user/`                    | Done        | User, Student (StudentRepository), Coordinator, Advisor, Admin (UserRepository) |
| `config/`                  | Done        | SecurityConfig, DataSeeder, JwtAuthFilter, OpenApiConfig                        |
| `internship/registration/` | Done        | UC02 submit/withdraw/list, UC03 approve/reject/revision                         |
| `internship/report/`       | Done        | UC05                                                                            |
| `token/`                   | Done        | UC04 supervisor OTP tokens                                                      |
| `internship/evaluation/`   | Done        | UC06 supervisor evaluation                                                      |
| `mail/`                    | Done        | EmailService — HTML email sending for all UCs                                   |
| `advisor/`                 | Done        | UC08 advisor commitment review                                                  |
| `internship/finalization/` | Done        | UC07 coordinator finalization                                                   |
| `company/`                 | Not started | Company, CompanySupervisor                                                      |
| `bilsis/`                  | Done        | UC10 BİLSİS .xlsx/.csv → `bilsis_roster_entries`; gates UC05 + seeds UC01 register |
| `notification/`            | Not started | UC15 notifications                                                              |
| `survey/`                  | Not started | UC16 feedback survey                                                            |
| `audit/`                   | Not started | UC11 audit logging                                                              |
| `faq/`                     | Not started | UC12 FAQ entries                                                                |

## Coding Conventions

### Entities

- Use `@Entity @Table(name = "...")` on every entity.
- Primary keys: `@Id @GeneratedValue(strategy = GenerationType.IDENTITY)`.
- Use Lombok: `@Data`, `@NoArgsConstructor`, `@SuperBuilder` on all entities.
- `@SuperBuilder` is required (not `@Builder`) because entities extend `User`. Use `@Builder.Default` for fields with default values.
- Subclasses with **no extra fields** (Coordinator, Advisor, Admin) must NOT have `@AllArgsConstructor` — it generates the same signature as `@NoArgsConstructor` and causes a compile error.
- Avoid exposing entities directly — always map to a DTO before returning from a controller.

### Services

- Annotate with `@Service`.
- Put `@Transactional` on methods that write to the database.
- `open-in-view` is `false` — load lazy associations explicitly inside the transaction.

### Controllers

- Annotate with `@RestController @RequestMapping("/api/v1/...")`.
- Accept/return DTOs, not entities.
- Use `@Valid` on request body parameters.
- Use `ResponseStatusException` for error responses (keeps things simple without a global handler for now).
- The authenticated user's email is available as `@AuthenticationPrincipal String email` in controller methods.

### Security

- `/api/v1/auth/**` and `/api/v1/supervisor/**` are public. Everything else requires a valid JWT.
- Role-based access: use `@PreAuthorize("hasRole('COORDINATOR')")` on controller methods, or check roles in the service.
- The JWT payload contains `userId`, `email`, and `role`.

### Email

- Dev: Mailpit SMTP on `mailpit:1025` (no auth, no TLS). View at `http://localhost:8025`.
- All emails use `MimeMessage` (HTML). Do not use `SimpleMailMessage` — it sends plain text.
- Use the shared `send(to, subject, greeting, bodyHtml)` helper in `EmailService` to ensure consistent branding.

### DB Check Constraints

Hibernate's `ddl-auto=update` creates check constraints on enum columns when the table is first created, but **does not update them** when new enum values are added. When adding a new status value:

1. Add the value to the Java enum.
2. Manually update the DB constraint:

```sql
ALTER TABLE internship_registrations DROP CONSTRAINT internship_registrations_status_check;
ALTER TABLE internship_registrations ADD CONSTRAINT internship_registrations_status_check
  CHECK (status::text = ANY (ARRAY['PENDING','APPROVED','REJECTED','REVISION_REQUIRED',
    'AWAITING_SUPERVISOR','ACTIVE','SUPERVISOR_REJECTED','REPORT_SUBMITTED',
    'EVALUATION_SUBMITTED','FINALIZED_SUCCESSFUL','FINALIZED_UNSUCCESSFUL',
    'AWAITING_ADVISOR','ADVISOR_REJECTED','ADVISOR_REVISION_REQUIRED']::text[]));
```

Or do a full DB reset (`docker compose down -v`) to recreate the table fresh.

## Dependencies (pom.xml highlights)

| Dependency                            | Purpose                                           |
| ------------------------------------- | ------------------------------------------------- |
| `spring-boot-starter-webmvc`          | REST controllers                                  |
| `spring-boot-starter-data-jpa`        | ORM, repositories                                 |
| `spring-boot-starter-security`        | Auth filter chain                                 |
| `spring-boot-starter-validation`      | `@Valid`, `@NotBlank`, `@Pattern`, etc.           |
| `spring-boot-starter-mail`            | Email sending (MimeMessage HTML support included) |
| `postgresql`                          | JDBC driver (runtime)                             |
| `lombok`                              | Boilerplate reduction (compile-time only)         |
| `jjwt-api / jjwt-impl / jjwt-jackson` | JWT generation and validation (v0.12.6)           |
| `fastexcel-reader`                    | UC10 BİLSİS `.xlsx` parsing (v0.18.4)             |

Add new dependencies to `pom.xml`. Maven will download them automatically on the next run — no Docker rebuild needed for local dev.

## Other Commands

```bash
./mvnw compile -q       # fast compilation check (no tests, no JAR)
./mvnw clean package    # build JAR at target/interngate-*.jar
./mvnw test             # run tests (skipped inside Docker builds by design)

# Full Docker build (for testing the container or sharing with teammates)
docker compose up --build
```

## Known Issues / Tech Debt

- **Deleting a user requires clearing refresh tokens first** — `refresh_tokens.user_id` has a FK with no cascade. Call `refreshTokenRepository.deleteByUser(user)` before `userRepository.delete(user)`. See `AdminService.deleteUser()` for the pattern.
- **No in-place role changes** — `User` uses JPA table-per-class inheritance; each subtype lives in its own table (`students`, `coordinators`, etc.). Calling `user.setRole(newRole)` only updates the column — the row stays in the original table. Role migration requires delete + re-create of the correct subtype.
- **`ReviewRequest.status` field is unused** — the `status` field in `ReviewRequest` DTO is dead weight. The status is determined by which endpoint is called (approve/reject/revision), not the request body. Remove it.
- **`getPendingRegistrations()` missing `@Transactional(readOnly = true)`** — read-only transaction annotation should be added for consistency and potential performance benefit.
- **UC05 email notifications are inline** — `InternshipReportService` sends emails directly via `JavaMailSender` instead of going through `EmailService`. Should be migrated for consistent branding.
- **No dashboard for coordinator** — `GET /registrations/pending` only returns PENDING status. A full dashboard endpoint returning all registrations across all statuses is needed for UC10.
- **No profile endpoints** — UC14 (view/edit profile) has no backend implementation yet.
- **Student duplicate internship check is incomplete** — the `existsByStudentIdAndCompanyNameIgnoreCase` check only prevents the same company name, but doesn't handle cases where a student already has an active/approved internship at a different company for the same period.
- **`isEligible` defaults to `true`** — `Student.isEligible` defaults to `true` including for newly registered students. Once UC10 lands, new registrations should default to `false`; `DataSeeder` must explicitly set `true` for seeded students.

### UC10 scope decisions deferred for the May 21 demo

Captured here so they aren't lost if InternGate continues post-course. Each item is small in isolation but adds spec-faithfulness if the project goes further.

- **Student picks course type in UC02, server validates prereqs.** Today `InternshipRegistrationService` derives `internshipType` from `Student.academicYear` (2→BBM325, 3→BBM425). The frontend already has `/student/register-internship/bbm325` and `/bbm425` URLs — they're decorative. Make the backend trust the URL choice (or a request body field) and reject BBM425 submissions when the student has no FINALIZED_SUCCESSFUL BBM325 registration. Without this, a 3rd-year repeating BBM325 (failed/never-did the 2nd-year-summer internship) can't register the right course.
- **`Student.academicYear` doesn't auto-advance.** A 1st-year who self-registers stays `academicYear=1` until *something* writes a new value. UC10 import does write it when the student is on a roster, but rosters arrive *after* the registration window. Either: (a) admin tools (UC11) expose a year-edit, (b) UC02 stops gating on `academicYear` and relies entirely on course-prereq + isEligible, or (c) a "promote my year" self-service ahead of registration windows.
- **UC10 spec items we didn't implement.** USE_CASES.md UC10 also calls out: "monitor document submission compliance per student", "track statistics such as approval rates and company distribution", "define academic semester date ranges", "send direct feedback messages to students". We covered the import + roster + minimal aggregate stats. The other four are coordinator-tooling work — natural homes are the existing `coordinator/` frontend area + new `semester/` and `notification/` packages.
- **`assertWithinSubmissionWindow()` is still a no-op.** Spec says reports must be submitted within 1 month of the following course period's start. Needs a `SemesterService` (date ranges per academic semester) that UC10 should also write to when configuring deadlines.
- **JWT refresh on present-but-expired access token.** Access tokens expire in 15 min; `frontend/src/lib/api.ts` middleware only refreshes when the token is *empty*. An expired-but-present token gets attached and 403s. Fix: decode JWT client-side, check `exp` against `Date.now()/1000`, route through the same single-flight refresh path.
- **Turkish casing in JPQL.** We strip U+0307 (combining dot above) on advisor name comparisons via `LOWER(REPLACE(...))`. Other string columns (student first/last name in search/filter contexts) aren't normalized. A small `@PrePersist` hook or a domain-level `TurkishNormalizer` utility would prevent future surprises.
- **Roster history is not retained.** Re-uploading a course deletes the previous active import's roster entries. That's intentional for UC05's "is the student in *this* semester's roster" query, but it means no audit trail of past cohorts. If retention becomes a requirement, switch `BilsisRosterEntry.bilsisImport.active` filter to a date-window query and stop deleting on deactivation.
- **`bilsis_imports.matched_count` / `unmatched_count` columns are mis-named.** They now hold `studentsUpdated` / `pendingRegistrationCount` respectively. Migrating the column names is cheap but touches the entity, repo, and DTO mapper — skipped to minimize blast radius for the demo.
- **No UI for browsing pending-registration roster rows.** Today the coordinator only sees them in the post-upload result dialog (transient). A small page that lists "students on the active roster who haven't created an account yet" would close the loop on UC10's "monitor document submission compliance" intent. Already supported by the data — needs a `GET /api/v1/coordinator/bilsis/imports/{id}/roster?status=pending` endpoint plus a table.

## Commit Message Format

Follow the project-wide pattern: `type: short description in lowercase`

Common types for backend work: `feat`, `fix`, `refactor`, `test`, `chore`.
Reference the use case when applicable: `feat: UC04 supervisor confirmation endpoints`.
