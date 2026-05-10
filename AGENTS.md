# InternGate — AGENTS.md

Internship management system for Hacettepe University CS Dept. Monorepo: `backend/` (Spring Boot 4 / Java 21) + `frontend/` (React 19 / TypeScript / Vite / TanStack Router / Tailwind CSS 4 / shadcn/ui).

## Quick Start

```bash
# 1. Start PostgreSQL + Mailpit (separate terminal)
docker compose up db mailpit

# 2. Backend
cd backend; ./mvnw spring-boot:run "-Dspring-boot.run.profiles=local"

# 3. Frontend
cd frontend; npm run dev

# Services: http://localhost:3000 | http://localhost:8080/api/v1 | http://localhost:8025 (Mailpit)
```

## Setup

- **Frontend:** Create `frontend/.env` with `VITE_BACKEND_URL=http://localhost:8080`
- **Backend:** Create `backend/src/main/resources/application-local.properties` with DB creds + `jwt.secret` (32+ chars). Maven doesn't read `.env` — hardcode values from root `.env`.
- **Root `.env`:** Copy `.env.example` — defines DB creds + JWT secret for Docker Compose.

## Shell (PowerShell)

Chain commands with `;` not `&&`:

```powershell
cd frontend; npm run lint    # ✓
cd frontend && npm run lint  # ✗ fails in PS 5.1
```

## Commands

| Task          | Command                                                         |
| ------------- | --------------------------------------------------------------- |
| Frontend dev  | `cd frontend; npm run dev`                                      |
| Lint          | `cd frontend; npm run lint`                                     |
| Format        | `cd frontend; npm run format`                                   |
| Type check    | `cd frontend; npx tsc -b --noEmit`                              |
| API typegen   | `cd frontend; npm run typegen` (from backend at localhost:8080) |
| Backend build | `cd backend; ./mvnw clean package`                              |
| Backend tests | `cd backend; ./mvnw test`                                       |
| DB reset      | `docker compose down -v; docker compose up db mailpit`          |

## Key Architecture

- **Routes:** TanStack Router file-based routing (`frontend/src/routes/`). Never edit `routeTree.gen.ts`.
- **Features:** Route files are thin; business logic lives in `frontend/src/features/`.
- **API:** `openapi-fetch` client `$api` from `@/lib/api` — typed paths from auto-generated `api-typegen.d.ts` (never edit). Must use `params.path` for path params, never template literals.
- **Auth:** Zustand store (`auth-store.ts`) persists tokens to cookies. Public routes: `/api/v1/auth/**`, `/api/v1/supervisor/**`. Supervisor uses separate unauthenticated `supervisorApi` client.
- **UI:** shadcn/ui in `src/components/ui/`. Add via `npx shadcn@latest add <name>`, never edit manually.
- **Shared components:** `SimpleTable` (reusable table w/ loading/error/empty states) and `StatCard` (reusable stat card w/ optional colored badge icon) in `src/components/`.
- **Backend package pattern:** Each feature has `<Feature>.java`, `Repository`, `Service`, `Controller`, `DTO`, `Mapper` under `com.indefatigables.interngate.<feature>/`.

## Critical Gotchas

1. **`mustChangePassword` redirect** — Login sends flagged users to `/forgot-password`. Should go to `/auth/change-password`.
2. **Coordinator approve button dead** — `setAction` is async; `handleAction()` reads stale state. Use `useEffect` or pass callback.
3. **Multipart file upload** — openapi-fetch typegen generates wrong FormData types. Cast: `body: formData as unknown as { commitmentDocument: string }`. Field name must match backend `@RequestParam`.
4. **DB check constraints** — Hibernate doesn't update CHECK constraints when enum values grow. When adding a new `InternshipRegistrationStatus`, run manual ALTER or `docker compose down -v`.
5. **`noUncheckedIndexedAccess`** — array access returns `T | undefined`. Guard or use optional chaining.
6. **`npx tsc -b --noEmit`** for typecheck (no npm typecheck script). `npm run build` does `tsc -b && vite build` but may fail on pre-existing error in `nav-user.tsx`.
7. **Supervisor flow** (public pages): `validate` (GET) → `verify` (POST, OTP) → `confirm|submit` (POST). Rating values: 1-5 (Poor=1 ... Excellent=5).
8. **Refresh stampede fix exists** — `api.ts` has `refreshPromise` single-flight guard. Keep it if refactoring auth middleware.

## Project Conventions

- No semicolons, single quotes — Prettier enforced.
- `no-console` error, `consistent-type-imports` with inline fix style, `no-unused-vars` with `^_` prefix — ESLint enforced.
- Date format: `yyyy-MM-dd` with `date-fns/format`.
- Forms: Zod + react-hook-form.
- Classes: `cn()` from `@/lib/utils` for conditional tailwind classes.
- Path alias: `@/` → `src/`.
- Badge icons: Lucide React.
- Toasts: `sonner` (`toast.success()`, `toast.error()`).
- Branch: `feature/{name}/{what}`. Commit: `type: short lowercase description`. Never push to `main`.

## Seeded Accounts

| Role        | Email                           | Password        | Notes                                                                      |
| ----------- | ------------------------------- | --------------- | -------------------------------------------------------------------------- |
| COORDINATOR | coordinator@cs.hacettepe.edu.tr | Coordinator123! | mustChangePassword=true                                                    |
| STUDENT     | g-freeman@cs.hacettepe.edu.tr   | Crowbar1998!    | academicYear=3, seeded ACTIVE internship at Black Mesa — use for UC05 demo |
| STUDENT     | 2ndyear@cs.hacettepe.edu.tr     | 2ndYear!        | academicYear=2                                                             |
| STUDENT     | 3rdyear@cs.hacettepe.edu.tr     | 3rdYear!        | academicYear=3                                                             |
| STUDENT     | firstyear@cs.hacettepe.edu.tr   | Test1234!       | academicYear=1, mustChangePassword=true, blocked from UC02                 |
| ADVISOR     | advisor@cs.hacettepe.edu.tr     | Advisor123!     | mustChangePassword=true                                                    |
| ADMIN       | admin@cs.hacettepe.edu.tr       | Admin123!       | mustChangePassword=true                                                    |

Note: `isEligible` defaults to `true` for all students (including newly registered ones). `academicYear` defaults to `1`. First-year students are still blocked from UC02 by the academic year check.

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

| UC        | Status      |
| --------- | ----------- |
| UC01-UC06 | Done        |
| UC07      | Done        |
| UC08      | Done        |
| UC09      | Done        |
| UC10      | Not started |
| UC11      | Not started |
| UC12      | Not started |
| UC13      | Not started |
| UC14      | Not started |
| UC15      | Not started |
| UC16      | Not started |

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

- `backend/CLAUDE.md` — Backend entities, all endpoints, DB migrations, coding conventions
- `frontend/AGENTS.md` — Frontend dev commands, route structure, API patterns
- `CLAUDE.md` (root) — Team assignments, demo planning, use case specs
