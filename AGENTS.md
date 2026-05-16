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

- **Frontend:** `frontend/.env` — only `VITE_BACKEND_URL=http://localhost:8080`. Without it, `lib/supervisor-api.ts` falls back to `https://localhost:8080/` (TLS) which will fail.
- **Backend:** `backend/src/main/resources/application-local.properties` — hardcode DB creds from root `.env`. Maven doesn't read `.env`. Also needs `jwt.secret` (32+ chars) + `interngate.coordinator.email`.
- **Root `.env`:** Copy `.env.example`. Used by Docker Compose only.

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
- **Router:** TanStack Router file-based routing (`src/routes/`). Never edit `routeTree.gen.ts` (auto-generated). `autoCodeSplitting: true` in vite config.
- **API:** `openapi-fetch` client `$api` from `@/lib/api` — auto-generated types from `src/types/api-typegen.d.ts` (never edit). Must use `params.path` for path params, never template literals. `$api` middleware has `refreshPromise` single-flight guard for concurrent refresh (implemented in lib/api.ts:10-38).
- **Supervisor API:** Separate unauthenticated `supervisorApi` from `@/lib/supervisor-api` — no token needed, base URL from same `VITE_BACKEND_URL` env var.
- **Auth:** Zustand store (`stores/auth-store.ts`) persists tokens to cookies.
- **UI:** shadcn/ui in `src/components/ui/`. Add via `npx shadcn@latest add <name>`, never edit manually.
- **Entry:** `src/main.tsx` — QueryClient (10s staleTime, no retries in dev), router, theme/font/direction context providers.
- **Styling:** Tailwind CSS 4 via `@tailwindcss/vite` plugin — no `tailwind.config.js`, config is in CSS. Custom shadow variables use dark red — avoid `shadow-sm` on small elements, use `shadow-[0_1px_3px_rgba(0,0,0,0.1)]` instead.
- **`noUncheckedIndexedAccess: true`** in root `tsconfig.json` — array access returns `T | undefined`. Guard or optional chain.
- **`npm run build` may fail** — pre-existing error in `nav-user.tsx`. Dev server works fine. Typecheck with `npx tsc -b --noEmit`.
- **shadcn:** New York style, `components.json` registered.

### Routes (public)
| Route | Purpose | Auth |
|-------|---------|------|
| `/(auth)/sign-in`, `/(auth)/sign-up` | Login & register | Public |
| `/supervisor/verify/?token=` | UC04 — OTP + confirm/reject | Public |
| `/supervisor/evaluate/?token=` | UC06 — evaluation form | Public |
| `/supervisor/survey/?token=` | UC16 — feedback survey | Public |

### Routes (authenticated, role-guarded)
| Layout | Role | Pages |
|--------|------|-------|
| `/_authenticated/student/` | STUDENT | dashboard, internships, history, report, deadlines, notifications, faq, register-internship, **survey** |
| `/_authenticated/coordinator/` | COORDINATOR | dashboard, pending-registrations, approve-registration, finalize-registration, deadlines, faq, + ComingSoon stubs, **survey-responses** |
| `/_authenticated/advisor/` | ADVISOR | dashboard, review-commitment, + ComingSoon stubs |
| `/_authenticated/admin/` | ADMIN | dashboard, user-management, rule-configuration, audit-logs, system-reports, system-settings, **survey-responses** |
| `/_authenticated/settings/` | All roles | profile, appearance, notifications |

### Backend
- **Package pattern:** Each feature → `<Feature>.java`, `Repository`, `Service`, `Controller`, `DTO`, `Mapper` under `com.indefatigables.interngate.<feature>/`.
- **Entities use `@SuperBuilder`** (not `@Builder`) because they extend `User`. Subclasses with no extra fields (Coordinator, Advisor, Admin) must NOT have `@AllArgsConstructor`.
- **`spring.jpa.open-in-view` is `false`** — load lazy associations explicitly inside `@Transactional`.
- **Email:** All HTML via `MimeMessage` + branded layout in `EmailService`. Dev Mailpit at `localhost:8025`.
- **DB:** Hibernate `ddl-auto=update` does NOT update CHECK constraints when enum values grow — run manual ALTER or `docker compose down -v`.

### Supervisor Flow (public, stateless)
All supervisor endpoints are under `/api/v1/supervisor/**` — no JWT, whitelisted in `SecurityConfig`.

Each flow follows: `GET .../validate?token=` (gates page) → `POST .../verify` (OTP) → `POST .../confirm|reject|submit` (action).

## Conventions

- **No semicolons, single quotes** — Prettier enforced. Import ordering via `@trivago/prettier-plugin-sort-imports` (see `.prettierrc` groups — react/vite first, then Radix, TanStack, third-party, then `@/` aliases).
- **ESLint:** `no-console` error, `consistent-type-imports` with `inline-type-imports` fix style, unused vars with `^_` prefix. `react-hooks/exhaustive-deps` warns.
- **Date format:** `dd/MM/yyyy` display via `date-fns/format(parseISO(...), 'dd/MM/yyyy')`. API returns `yyyy-MM-dd` strings.
- **Forms:** Zod + react-hook-form. **Toasts:** sonner. **Icons:** Lucide React. **Tables:** TanStack Table.
- **Classes:** `cn()` from `@/lib/utils` for conditional Tailwind classes.
- **Route files are thin** — import feature components from `features/`, keep business logic in `features/`.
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

Note: `isEligible` defaults to `true` for all students. `academicYear` defaults to `1`. First-year students blocked from UC02.

## Gotchas

1. **`mustChangePassword` wrong redirect** — Login sends flagged users to `/forgot-password` (mock, does nothing). Should go to `/auth/change-password`. Affects coordinator demo (gotcha 2 in frontend AGENTS.md).
2. **Multipart file upload** — openapi-fetch typegen generates wrong FormData types. Cast: `body: formData as unknown as { commitmentDocument: string }`. Field name must match backend `@RequestParam`.
3. **DB check constraints** — Add new `InternshipRegistrationStatus` values to DB manually (Hibernate won't update). See `backend/CLAUDE.md` for SQL.
4. **Coordinator approve button race** — `setAction()` is async; `handleAction()` may read stale state. Partially fixed in select components.
5. **PDF via `window.open` yields 401** — No auth header sent. Fetch blob URL through `$api` instead. Affects UC07/UC08 document views.
6. **`handleSignatureCapture` uses `prompt()`** — Canvas/signature-pad component needed for production.
7. **`lib/api.ts` fallback** — If `VITE_BACKEND_URL` is unset, `$api` uses `http://localhost:8080/` but `supervisorApi` uses `https://localhost:8080/` (TLS) — will fail.
8. **DatePicker** — uses `date` + `onDateChange` props, not internal state.

## Backend Packages Status

| Package | Status | Use Cases |
|---------|--------|-----------|
| `auth/`, `user/`, `config/`, `internship/registration/`, `internship/report/`, `token/`, `internship/evaluation/`, `mail/`, `advisor/`, `internship/finalization/` | Done | UC01-08 |
| `company/`, `semester/`, `notification/`, `survey/`, `audit/`, `faq/` | Not started | UC09-16 |

## See Also

- `backend/CLAUDE.md` — All endpoints, entities, DB migrations, backend coding conventions
- `frontend/CLAUDE.md` — Frontend route structure, critical issues, detailed API patterns
- `frontend/AGENTS.md` — Compact frontend-only quick reference
- `CLAUDE.md` (root) — Team assignments, demo planning, use case specs
