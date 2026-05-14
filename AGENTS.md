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

| Task | Command |
|------|---------|
| Frontend dev | `cd frontend; npm run dev` |
| Lint | `cd frontend; npm run lint` |
| Format | `cd frontend; npm run format` |
| Type check | `cd frontend; npx tsc -b --noEmit` |
| API typegen | `cd frontend; npm run typegen` (from backend at localhost:8080) |
| Backend build | `cd backend; ./mvnw clean package` |
| Backend tests | `cd backend; ./mvnw test` |
| DB reset | `docker compose down -v; docker compose up db mailpit` |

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

| Email | Password | Role | Notes |
|-------|----------|------|-------|
| coordinator@cs.hacettepe.edu.tr | Coordinator123! | COORDINATOR | mustChangePassword=true |
| g-freeman@cs.hacettepe.edu.tr | Crowbar1998! | STUDENT | year=3, ACTIVE internship |
| 3rdyear@cs.hacettepe.edu.tr | 3rdYear! | STUDENT | year=3 |
| advisor@cs.hacettepe.edu.tr | Advisor123! | ADVISOR | mustChangePassword=true |
| admin@cs.hacettepe.edu.tr | Admin123! | ADMIN | mustChangePassword=true |

Full table (including `firstyear`, `2ndyear`) in `backend/CLAUDE.md`.

## See Also

- `backend/CLAUDE.md` — Backend entities, all endpoints, DB migrations, coding conventions
- `frontend/AGENTS.md` — Frontend dev commands, route structure, API patterns
- `CLAUDE.md` (root) — Team assignments, demo planning, use case specs
