# InternGate Backend — CLAUDE.md

Spring Boot 4.0.5 / Java 21 / PostgreSQL 15. Greenfield project — only the entry point exists so far. All packages listed below are planned but not yet implemented.

## First-time Setup

**Prerequisites:** Java 21 (Eclipse Temurin), Docker

**1. Create `.env`** in the project root (next to `docker-compose.yml`):

```bash
cp .env.example .env
# Default values in .env.example are fine for local dev
```

Never commit `.env`.

**2. Create `src/main/resources/application-local.properties`** (already gitignored):

```properties
spring.application.name=interngate

# Database — use localhost instead of the Docker service name
spring.datasource.url=jdbc:postgresql://localhost:5432/interngate
spring.datasource.username=interngate_user
spring.datasource.password=changeme
spring.datasource.driver-class-name=org.postgresql.Driver

# JPA
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.open-in-view=false

# Mail — use localhost instead of the Docker service name
spring.mail.host=localhost
spring.mail.port=1025
spring.mail.properties.mail.smtp.auth=false
spring.mail.properties.mail.smtp.starttls.enable=false

# Server
server.port=8080
```

Note: hardcode the DB credentials here instead of using `${POSTGRES_USER}` — Maven doesn't read `.env` automatically like Docker Compose does.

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

First run downloads Maven dependencies — takes a few minutes. Subsequent runs are fast.

Hot reload via Spring Boot DevTools restarts the app automatically on source changes.

## Verifying Everything Works

| Check | How | Expected result |
| --- | --- | --- |
| Backend up | `curl http://localhost:8080` | Any response (even 404) |
| Database connected | App starts without errors | No crash on startup means DB is reachable |
| Mailpit up | Open `http://localhost:8025` | Mailpit web UI loads |

Note: Spring Security is included but not yet configured — all endpoints currently redirect to `/login` (Spring's default). This is expected until `SecurityConfig.java` is implemented.

## Other Commands

```bash
./mvnw clean package    # build JAR at target/interngate-*.jar
./mvnw test             # run tests

# Full Docker build (for testing the container or sharing with teammates)
docker compose up --build
```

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

Planned packages and their use cases:

| Package | Use cases |
| --- | --- |
| `auth/` | UC01 magic-link login, UC13 password reset |
| `user/` | User, Student, Coordinator, Advisor, Admin entities |
| `company/` | Company, CompanySupervisor |
| `internship/registration/` | UC02 internship registration submission, UC03 coordinator review |
| `internship/report/` | UC05 report submission, UC07 finalization |
| `internship/evaluation/` | UC06 supervisor evaluation documents |
| `token/` | UC04, UC06 supervisor OTP and access tokens |
| `semester/` | UC10 semester config, eligible student lists |
| `notification/` | UC15 in-system and email notifications |
| `document/` | UC08 multidisciplinary commitment docs |
| `survey/` | UC16 feedback survey |
| `audit/` | UC11 audit logging |
| `faq/` | UC12 FAQ entries and announcements |
| `config/` | SecurityConfig, CORS, mail configuration |

## Coding Conventions

### Entities

- Use `@Entity @Table(name = "...")` on every entity.
- Primary keys: `@Id @GeneratedValue(strategy = GenerationType.IDENTITY)`.
- Use Lombok: `@Data`, `@NoArgsConstructor`, `@AllArgsConstructor`, `@Builder`.
- Avoid exposing entities directly — always map to a DTO before returning from a controller.

### Services

- Annotate with `@Service`.
- Put `@Transactional` on methods that write to the database.
- `open-in-view` is `false` — load lazy associations explicitly inside the transaction.

### Controllers

- Annotate with `@RestController @RequestMapping("/api/v1/...")`.
- Accept/return DTOs, not entities.
- Use `@Valid` on request body parameters; handle `MethodArgumentNotValidException` in a global `@ControllerAdvice`.

### Security (to be implemented in `config/SecurityConfig.java`)

- Stateless JWT auth — no HTTP sessions.
- CORS must allow `http://localhost:3000` (React frontend).
- Magic-link tokens (UC01) and supervisor OTP tokens (UC04/UC06) live in the `token/` package.

### Email

- Dev: Mailpit SMTP on `mailpit:1025` (no auth, no TLS).
- Use Spring's `JavaMailSender` injected into a dedicated notification service.

## Dependencies (pom.xml highlights)

| Dependency | Purpose |
| --- | --- |
| `spring-boot-starter-webmvc` | REST controllers |
| `spring-boot-starter-data-jpa` | ORM, repositories |
| `spring-boot-starter-security` | Auth filter chain |
| `spring-boot-starter-mail` | Email sending |
| `postgresql` | JDBC driver (runtime) |
| `lombok` | Boilerplate reduction (compile-time only) |

Add new dependencies to `pom.xml`, then rebuild: `docker compose up --build backend`.

## Testing

Tests live in `src/test/java/com/indefatigables/interngate/`.

Available test starters: `spring-boot-starter-data-jpa-test`, `spring-boot-starter-security-test`, `spring-boot-starter-webmvc-test`.

Naming convention mirrors the main source tree:

```text
test/.../
├── auth/AuthControllerTest.java
├── user/UserServiceTest.java
└── internship/ApplicationRepositoryTest.java
```

Run tests: `./mvnw test` (tests are skipped inside Docker builds by design).

## Commit Message Format

Follow the project-wide pattern: `type: short description in lowercase`

Common types for backend work: `feat`, `fix`, `refactor`, `test`, `chore`.  
Reference the use case when applicable: `feat: UC02 internship application submission endpoint`.
