# InternGate — Internship Workflow Management System
Hacettepe University Computer Engineering Dept. | BBM384 Spring 2026 | by Indefatigables Inc ©️

## Stack
- Frontend: React + TypeScript (Vite)
- Backend: Spring Boot 4.0.5 (Java 21)
- Database: PostgreSQL 15
- Dev Email: Mailpit
- Deployment: Docker Compose (4 containers)

## Running Locally

1. Copy `.env.example` to `.env` and fill in values
2. `docker compose up --build`
3. Frontend:  http://localhost:3000
4. Backend:   http://localhost:8080
5. Mailpit UI: http://localhost:8025

## Team
| Name | Role | Base Branch |
|---|---|---|
| Ufuk Tanrıverdi | Project Manager | feature/ufuk/... |
| Maula Ahmad Syakur | Architect | feature/maula/... |
| Taha Hasanniazi | Analyst | feature/taha/... |
| Joshua Seriki | Tester | feature/joshua/... |
| Tameem Elnaas | Config Manager | feature/tameem/... |

---

## Branch Naming
All work happens in feature branches. Nobody pushes directly to `main`.

Pattern: `feature/{your-name}/{what-you-are-working-on}`

Examples:
```text
feature/ufuk/auth
feature/ufuk/internship-application
feature/maula/architecture-diagrams
feature/taha/risk-report
feature/tameem/config-report
feature/joshua/test-cases
```

When your work is ready, open a Merge Request into `main` on GitLab. Do not merge your own MR.

---

## Commit Message Format
Pattern: `type: short description in lowercase`

| Type | When to use |
|---|---|
| `feat` | Adding a new feature or endpoint |
| `fix` | Fixing a bug |
| `chore` | Setup, config, dependencies, Docker |
| `docs` | Documentation only |
| `test` | Adding or updating tests |
| `refactor` | Restructuring code without changing behavior |

Examples:
```
chore: initial project structure with Docker Compose
feat: add User entity and UserRepository
feat: UC01 student login and registration endpoints
feat: UC02 internship application submission endpoint
fix: correct JWT expiry time in security config
docs: add README setup instructions
test: add TC01 login test cases
refactor: extract rule validation into separate service
```

Rules:
- Keep the description short (under 72 characters)
- Use present tense — "add" not "added"
- Reference the UC or TC if the commit is for a specific use case
- One logical change per commit — don't bundle unrelated things together

---

## Project Structure
```
interngate/
├── frontend/          # React + TypeScript (Vite)
├── backend/           # Spring Boot (Java 21)
├── docs/              # All delivery documents
├── docker-compose.yml
├── .env.example       # Copy this to .env locally, never commit .env
├── .gitignore
└── README.md
```

## Backend Package Structure
```
com.indefatigables.interngate/
├── auth/              # UC01 — login, register, change-password
├── user/              # User, Student, Coordinator, Advisor, Admin
├── company/           # Company, CompanySupervisor
├── internship/
│   ├── registration/  # UC02, UC03 — registration submission and review
│   ├── report/        # UC05, UC07 — report submission and finalization
│   └── evaluation/    # UC06 — supervisor evaluation documents
├── token/             # UC04 ✓, UC06 — supervisor OTP and access tokens
├── semester/          # UC10 — semester config, eligible student lists
├── notification/      # UC15 — in-system and email notifications
├── document/          # UC08 — multidisciplinary commitment docs
├── survey/            # UC16 — feedback survey
├── audit/             # UC11 — audit logging
├── faq/               # UC12 — FAQ entries and announcements
└── config/            # Security, CORS, mail configuration
```

---

## Git Flow Summary

1. Pull latest `main` before starting anything new
2. Create your branch: `git checkout -b feature/yourname/task-name`
3. Commit often with clear messages
4. When done, push and open a Merge Request into `main`
5. Assign the appropriate reviewer
6. Do not merge until reviewed
7. Delete your branch after it is merged

## Docker Usage

### First time setup

1. Copy `.env.example` to `.env` and fill in your values
2. Run `docker compose up --build`
3. Frontend: http://localhost:3000
4. Backend: http://localhost:8080
5. Mailpit UI: http://localhost:8025

### Daily development

```bash
# Start all containers
docker compose up

# Stop all containers
docker compose down
```

### When to use --build

| What changed | Command |
|---|---|
| `Dockerfile` | `docker compose up --build` |
| `pom.xml` (new dependency) | `docker compose up --build` |
| `package.json` (new package) | `docker compose up --build` |
| `application.properties` | `docker compose down && docker compose up` |
| Java source files | `docker compose restart backend` |
| React/TypeScript files | Nothing — Vite hot reloads automatically |

### Useful commands

```bash
# View logs for a specific container
docker compose logs backend
docker compose logs frontend

# Restart a single container
docker compose restart backend

# Rebuild a single container
docker compose up --build backend

# Check running containers
docker ps
```

### Ports

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8080 |
| Mailpit (email UI) | http://localhost:8025 |
| PostgreSQL | localhost:5432 |