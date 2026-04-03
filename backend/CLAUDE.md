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
```

First run downloads Maven dependencies — takes a few minutes. Subsequent runs are fast. Hot reload via Spring Boot DevTools restarts the app automatically on source changes.

## Verifying Everything Works

| Check | How | Expected result |
| --- | --- | --- |
| Backend up | `curl http://localhost:8080/api/v1/auth/login` | 400 Bad Request (no body sent) |
| Database connected | App starts without errors | No crash on startup means DB is reachable |
| Mailpit up | Open `http://localhost:8025` | Mailpit web UI loads |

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
  -d '{"email":"vance@cs.hacettepe.edu.tr","password":"VanceNeverDies!"}'
```

Both return `{"token":"eyJ...","role":"...","mustChangePassword":...}`. Use the token on protected endpoints:

```bash
curl http://localhost:8080/api/v1/some-endpoint \
  -H "Authorization: Bearer <token>"
```

## Seeded Test Accounts

All seeded accounts have `mustChangePassword: true`. Managed in `config/DataSeeder.java`.

| Role | Email | Password |
| --- | --- | --- |
| COORDINATOR | `vance@cs.hacettepe.edu.tr` | `VanceNeverDies!` |
| STUDENT | `g-freeman@cs.hacettepe.edu.tr` | `Crowbar1998!` |
| ADVISOR | `iroh@cs.hacettepe.edu.tr` | `JasmineTea88!` |
| ADMIN | `gman@cs.hacettepe.edu.tr` | `GMAN2004!` |

## What's Already Built

### Entities (`user/` and `internship/registration/`)

- `User` — base class: id, firstName, lastName, email, password (nullable), role, mustChangePassword, createdAt
- `Student extends User` — studentNumber, academicYear, isEligible
- `Coordinator extends User` — no extra fields
- `Advisor extends User` — no extra fields
- `Admin extends User` — no extra fields
- `InternshipRegistration` — companyName, companyAddress, supervisorEmail, startDate, endDate, status, coordinatorFeedback, createdAt, updatedAt
- `InternshipRegistrationStatus` enum — PENDING, APPROVED, REJECTED, REVISION_REQUIRED, AWAITING_SUPERVISOR
- `Role` enum — STUDENT, COORDINATOR, ADVISOR, ADMIN

### Auth (UC01 — `auth/`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/v1/auth/register` | Public | Students only. Email must end with `@cs.hacettepe.edu.tr`. Password: min 8 chars, 1 uppercase, 1 number. |
| POST | `/api/v1/auth/login` | Public | All roles. Returns JWT + role + mustChangePassword. |
| POST | `/api/v1/auth/change-password` | JWT required | Validates current password, sets new password, clears mustChangePassword flag. |

JWT tokens expire after 24 hours. All other endpoints require `Authorization: Bearer <token>`.

### Config (`config/`)

- `SecurityConfig` — CSRF disabled, stateless sessions, CORS for `http://localhost:3000`, `/api/v1/auth/**` public, everything else requires JWT
- `DataSeeder` — seeds coordinator, student, advisor, admin on startup if they don't exist
- `JwtAuthFilter` — reads JWT from `Authorization: Bearer` header, sets Spring Security context

## Demo 1 Scope (April 9)

UC01 is implemented as the auth prerequisite. The three graded UCs for Demo 1 are:

| UC | Description | Owner |
| --- | --- | --- |
| UC02 | Student submits internship registration | Taha |
| UC03 | Coordinator reviews and approves registration | Joshua |
| UC05 | Student uploads internship report PDF | Tameem |

UC05 will be demoed on a seeded "Active" internship — UC04 does not need to be implemented.

## Next Steps — What Each Person Needs to Build

### Taha — UC02 (Internship Registration Submission)

`InternshipRegistration` entity already exists. Build on top of it:

- `InternshipRegistrationService` — submit registration with validation:
  - 1st year students (`academicYear == 1`) cannot apply
  - Internship must be at least 20 working days (exclude weekends and public holidays from date range)
  - Student cannot have two registrations at the same company
- `InternshipRegistrationController` — endpoints:
  - `POST /api/v1/registrations` — submit (STUDENT role)
  - `DELETE /api/v1/registrations/{id}` — withdraw a PENDING registration (STUDENT role)
  - `GET /api/v1/registrations/my` — student views their own registrations
- Request/response DTOs

### Joshua — UC03 (Coordinator Reviews Registration)

Also builds on `InternshipRegistration`. Add coordinator methods to the service and new endpoints:

- `GET /api/v1/registrations/pending` — list all PENDING registrations (COORDINATOR role)
- `GET /api/v1/registrations/{id}` — view full details (COORDINATOR role)
- `PUT /api/v1/registrations/{id}/approve` — status → AWAITING\_SUPERVISOR
- `PUT /api/v1/registrations/{id}/reject` — status → REJECTED, fills coordinatorFeedback
- `PUT /api/v1/registrations/{id}/revision` — status → REVISION\_REQUIRED, fills coordinatorFeedback

### Tameem — UC05 (Student Uploads Report PDF)

Create a new entity first:

- `InternshipReport` in `internship/report/` — fields: id, student (ManyToOne), internshipRegistration (ManyToOne), filePath (String), submittedAt (LocalDateTime), status (SUBMITTED)
- Store PDF files on local filesystem via Docker volume; save file path in DB
- `POST /api/v1/reports` — upload PDF (STUDENT role), only allowed if linked registration status is ACTIVE
- `GET /api/v1/reports/my` — student views their submitted reports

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

| Package | Status | Use cases |
| --- | --- | --- |
| `auth/` | Done | UC01 login, register, change-password |
| `user/` | Done | User, Student, Coordinator, Advisor, Admin |
| `config/` | Done | SecurityConfig, DataSeeder, JwtAuthFilter |
| `internship/registration/` | Entity done, service/controller needed | UC02, UC03 |
| `internship/report/` | Not started | UC05, UC07 |
| `internship/evaluation/` | Not started | UC06 supervisor evaluation |
| `token/` | Not started | UC04, UC06 supervisor OTP tokens |
| `company/` | Not started | Company, CompanySupervisor |
| `semester/` | Not started | UC10 semester config |
| `notification/` | Not started | UC15 notifications |
| `document/` | Not started | UC08 commitment docs |
| `survey/` | Not started | UC16 feedback survey |
| `audit/` | Not started | UC11 audit logging |
| `faq/` | Not started | UC12 FAQ entries |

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

- `/api/v1/auth/**` is public. Everything else requires a valid JWT.
- Role-based access: use `@PreAuthorize("hasRole('COORDINATOR')")` on controller methods, or check roles in the service.
- The JWT payload contains `userId`, `email`, and `role`.

### Email

- Dev: Mailpit SMTP on `mailpit:1025` (no auth, no TLS).
- Use Spring's `JavaMailSender` injected into a dedicated notification service.

## Dependencies (pom.xml highlights)

| Dependency | Purpose |
| --- | --- |
| `spring-boot-starter-webmvc` | REST controllers |
| `spring-boot-starter-data-jpa` | ORM, repositories |
| `spring-boot-starter-security` | Auth filter chain |
| `spring-boot-starter-validation` | `@Valid`, `@NotBlank`, `@Pattern`, etc. |
| `spring-boot-starter-mail` | Email sending |
| `postgresql` | JDBC driver (runtime) |
| `lombok` | Boilerplate reduction (compile-time only) |
| `jjwt-api / jjwt-impl / jjwt-jackson` | JWT generation and validation (v0.12.6) |

Add new dependencies to `pom.xml`. Maven will download them automatically on the next run — no Docker rebuild needed for local dev.

## Other Commands

```bash
./mvnw clean package    # build JAR at target/interngate-*.jar
./mvnw test             # run tests (skipped inside Docker builds by design)

# Full Docker build (for testing the container or sharing with teammates)
docker compose up --build
```

## Commit Message Format

Follow the project-wide pattern: `type: short description in lowercase`

Common types for backend work: `feat`, `fix`, `refactor`, `test`, `chore`.
Reference the use case when applicable: `feat: UC02 internship registration submission endpoint`.
