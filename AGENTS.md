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

This environment uses PowerShell 5.1. Chain commands with `;` not `&&`:

```powershell
cd frontend; npm run lint    # ✓
cd frontend && npm run lint  # ✗
```

## Commands

| Task          | Command                                                         |
| ------------- | --------------------------------------------------------------- |
| Frontend dev  | `cd frontend; npm run dev`                                      |
| Lint          | `cd frontend; npm run lint`                                     |
| Format        | `cd frontend; npm run format`                                   |
| Type check    | `cd frontend; npx tsc -b --noEmit` (no npm script)             |
| API typegen   | `cd frontend; npm run typegen` (needs backend on :8080)         |
| Backend build | `cd backend; ./mvnw clean package`                              |
| Backend tests | `cd backend; ./mvnw test`                                       |
| DB reset      | `docker compose down -v; docker compose up db mailpit`          |

## Architecture

### Frontend
- **Router:** TanStack Router file-based routing (`src/routes/`). Never edit `routeTree.gen.ts`.
- **API:** `openapi-fetch` client `$api` from `@/lib/api` — auto-generated types from `api-typegen.d.ts` (never edit). Must use `params.path` for path params, never template literals.
- **Auth:** Zustand store (`stores/auth-store.ts`) persists tokens to cookies. `$api` middleware has `refreshPromise` single-flight guard for concurrent refresh.
- **Public endpoints:** `/api/v1/auth/**` and `/api/v1/supervisor/**`. Supervisor uses separate unauthenticated `supervisorApi` client.
- **UI:** shadcn/ui in `src/components/ui/`. Add via `npx shadcn@latest add <name>`, never edit manually.
- **Entry:** `src/main.tsx` — QueryClient, router, theme providers. TanStack Query with 10s staleTime, no retries in dev.

### Backend
- **Package pattern:** Each feature has `<Feature>.java`, `Repository`, `Service`, `Controller`, `DTO`, `Mapper` under `com.indefatigables.interngate.<feature>/`.
- **Entities use `@SuperBuilder`** (not `@Builder`) because they extend `User`. Subclasses with no extra fields (Coordinator, Advisor, Admin) must NOT have `@AllArgsConstructor`.
- **`spring.jpa.open-in-view` is `false`** — load lazy associations explicitly inside `@Transactional`.
- **Email:** All HTML via `MimeMessage` + branded layout in `EmailService`. Dev Mailpit at `localhost:8025`.
- **DB:** Hibernate `ddl-auto=update` does NOT update CHECK constraints when enum values grow — run manual ALTER or `docker compose down -v`.

### Supervisor Flow (public, stateless)
validate (GET) → verify (POST, OTP) → action (POST). Rating values: 1 (Poor) to 5 (Excellent).

## Conventions

- **No semicolons, single quotes** — Prettier enforced. Import ordering via `@trivago/prettier-plugin-sort-imports` (see `.prettierrc` groups).
- **ESLint:** `no-console` error, `consistent-type-imports` with `inline-type-imports` fix style, unused vars with `^_` prefix.
- **Date format:** `yyyy-MM-dd` via `date-fns/format`.
- **Forms:** Zod + react-hook-form. **Toasts:** sonner. **Icons:** Lucide React.
- **Classes:** `cn()` from `@/lib/utils` for conditional Tailwind classes.
- **Branch:** `feature/{name}/{what}`. **Commit:** `type: short lowercase description`. Never push to `main`.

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

Note: `isEligible` defaults to `true` for all students. `academicYear` defaults to `1`. First-year students are blocked from UC02 by the academic year check.

## Gotchas

1. **`mustChangePassword` wrong redirect** — Login sends flagged users to `/forgot-password`. Should go to `/auth/change-password`. Affects coordinator demo.
2. **Multipart file upload** — openapi-fetch typegen generates wrong FormData types. Cast: `body: formData as unknown as { commitmentDocument: string }`. Field name must match backend `@RequestParam`.
3. **DB check constraints** — Add new `InternshipRegistrationStatus` values to DB manually (Hibernate won't update). SQL in `backend/CLAUDE.md`.
4. **`noUncheckedIndexedAccess: true`** — Enabled in root `tsconfig.json`. Array access returns `T | undefined`. Guard or use optional chaining.
5. **`npm run build` may fail** — Pre-existing error in `nav-user.tsx`. Dev server works fine. Typecheck with `npx tsc -b --noEmit`.
6. **Coordinator approve button race** — `setAction()` is async; `handleAction()` may read stale state. Use `useEffect` or pass callback. (Partially fixed in MR !37.)
7. **PDF via `window.open` yields 401** — No auth header sent. Fetch blob URL through `$api` instead. Affects UC07/UC08 document views.
8. **`handleSignatureCapture` uses `prompt()`** — Not a real signature pad. Canvas/signature-pad component needed for production.

## See Also

- `backend/CLAUDE.md` — All endpoints, entities, DB migrations, backend coding conventions
- `frontend/CLAUDE.md` — Frontend route structure, critical issues, detailed API patterns
- `frontend/AGENTS.md` — Compact frontend-only quick reference
- `CLAUDE.md` (root) — Team assignments, demo planning, use case specs
