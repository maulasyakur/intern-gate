# InternGate Frontend — CLAUDE.md

React 19 / TypeScript / Vite / TanStack Router / Tailwind CSS 4 / shadcn/ui.

## First-time Setup

**Prerequisites:** Node.js (LTS), backend running on `localhost:8080`

```bash
cd frontend
npm install
```

**Create `.env`** in the `frontend/` directory:

```bash
cp .env.example .env
# Default values in .env.example are fine for local dev
```

Never commit `.env`.

## Daily Development Flow

```bash
npm run dev
```

Runs on `http://localhost:3000` (strict port). Hot module replacement via Vite.

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start dev server on port 3000 |
| `npm run build` | Typecheck + production build |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run format` | Prettier (auto-fix) |
| `npm run generate-api` | Regenerate OpenAPI types from running backend (`src/types/api.ts`) |

## Project Structure

```
src/
├── main.tsx                  # App entry — AuthProvider, router setup, context
├── routes/                   # TanStack file-based routes (auto-generates routeTree.gen.ts)
│   ├── __root.tsx            # Root layout — Toaster, TooltipProvider, router context type
│   ├── index.tsx             # "/" — role-based redirect (coordinator vs student)
│   ├── auth/                 # Login & register pages
│   ├── student/              # Student layout + pages
│   │   ├── route.tsx         # Layout: sidebar + auth guard
│   │   ├── index.tsx         # Student landing
│   │   ├── my-internships.tsx
│   │   └── register-internship/
│   └── coordinator/          # Coordinator layout + pages
│       ├── route.tsx         # Layout: sidebar + auth guard
│       ├── index.tsx         # Redirect to pending-applications
│       └── pending-applications/
│           ├── index.tsx     # Table listing all pending registrations
│           └── $registrationId.tsx  # Review detail page
├── features/                 # Feature modules (components + API logic)
│   ├── auth/                 # Auth context, login/register forms, auth-api
│   ├── student/              # Student sidebar, registration forms
│   ├── coordinator/          # Coordinator sidebar, review cards
│   ├── registrations-api.ts  # API client for internship registrations
│   └── reports-api.ts        # API client for internship report upload (UC05)
├── components/               # Shared components
│   ├── ui/                   # shadcn/ui primitives (do not edit manually — use shadcn CLI)
│   └── *.tsx                 # App-level shared components (logo, date-picker, etc.)
├── lib/
│   ├── api.ts                # Axios instance with base URL + JWT interceptor
│   └── utils.ts              # cn() helper (clsx + tailwind-merge)
├── hooks/                    # Custom hooks
└── types/
    └── api.ts                # Auto-generated OpenAPI types (do not edit manually)
```

## Key Architecture Decisions

### Routing

- **TanStack Router** with file-based routing. The plugin auto-generates `routeTree.gen.ts` — never edit this file.
- Route context carries `AuthState` (from `features/auth/auth-context.tsx`). Defined in `__root.tsx` via `createRootRouteWithContext<MyRouterContext>()`.
- Auth guards live in `beforeLoad` hooks on layout routes (`student/route.tsx`, `coordinator/route.tsx`).
- Role-based redirects happen at `/` (`routes/index.tsx`): coordinators go to `/coordinator/pending-applications`, students go to `/student`.

### Auth

- JWT stored in `localStorage` under `authToken`.
- `lib/api.ts` has an Axios interceptor that attaches `Authorization: Bearer <token>` to every request.
- `AuthProvider` wraps the app, provides `useAuth()` hook with `isAuthenticated`, `user`, `login()`, `logout()`.
- Login navigates to `/`, which then redirects based on role.

### API Layer

- `lib/api.ts` — shared Axios instance, base URL from `VITE_API_BASE_URL`.
- Feature-specific API modules (e.g. `registrations-api.ts`) export typed async functions.
- OpenAPI types auto-generated into `types/api.ts` via `npm run generate-api` (requires backend running).

### UI Components

- **shadcn/ui** components live in `components/ui/`. These are generated via the `shadcn` CLI — avoid manual edits.
- To add a new shadcn component: `npx shadcn@latest add <component-name>`
- App-level shared components live directly in `components/`.
- Feature-specific components live in `features/<feature>/`.
- `FileUpload` (`components/file-upload.tsx`) accepts an optional `maxSizeLabel` prop (default `"Max 5 MB"`) to override the size hint shown in the drop zone.

### Styling

- Tailwind CSS 4 via `@tailwindcss/vite` plugin (no `tailwind.config.js` — config is in CSS).
- `cn()` utility from `lib/utils.ts` for conditional class merging.
- Icons from `lucide-react`.

## What's Already Built

### UC01 — Auth (Login / Register)

- Login form at `/auth/login` — validates `@cs.hacettepe.edu.tr` email
- Register form at `/auth/register`
- Auth context with JWT persistence

### UC02 — Student Internship Registration

- Multi-step registration forms at `/student/register-internship/bbm325` and `/bbm425`
- Company info form with address, supervisor email, date pickers
- My internships list at `/student/my-internships` — shows status, coordinator feedback

### UC03 — Coordinator Review

- Pending applications table at `/coordinator/pending-applications` — uses TanStack Table
- Review detail page at `/coordinator/pending-applications/$registrationId`
- Approve, reject, request revision actions with feedback textarea

### UC05 — Student Report Upload

- Report upload form embedded in `/student/my-internships` — visible only when registration status is `ACTIVE`
- PDF-only, max 10 MB, drag-and-drop via `FileUpload` component
- On success: registration status transitions to `REPORT_SUBMITTED` locally, stepper advances to step 4
- `features/reports-api.ts` — `reportsApi.submit(registrationId, file)` posts multipart to `/reports`, `reportsApi.getMyReports()` fetches `/reports/my`

## API Endpoints Used by Frontend

| Feature | Method | Endpoint | Role |
| --- | --- | --- | --- |
| Login | POST | `/auth/login` | Public |
| Register | POST | `/auth/register` | Public |
| Submit registration | POST | `/registrations` | STUDENT |
| My registrations | GET | `/registrations/my` | STUDENT |
| Withdraw registration | DELETE | `/registrations/{id}` | STUDENT |
| Pending registrations | GET | `/registrations/pending` | COORDINATOR |
| Approve | PUT | `/registrations/{id}/approve` | COORDINATOR |
| Reject | PUT | `/registrations/{id}/reject` | COORDINATOR |
| Request revision | PUT | `/registrations/{id}/revision` | COORDINATOR |
| Upload report | POST | `/reports` | STUDENT |
| My reports | GET | `/reports/my` | STUDENT |

## Coding Conventions

- **No semicolons** — project uses Prettier without semicolons.
- **Double quotes** for JSX and strings (Prettier default).
- Feature modules follow the pattern: `features/<role>/<feature-name>.tsx` for components, `features/<feature>-api.ts` for API logic.
- Route files are thin — they import feature components and wire up data fetching, keeping business logic in `features/`.
- Use `sonner` (`toast.success()`, `toast.error()`) for user-facing notifications.
- Use `useNavigate()` from TanStack Router for programmatic navigation.
- Path alias: `@/` maps to `src/` (configured in `vite.config.ts` and `tsconfig.app.json`).

## Known Issues / Tech Debt

- **`validate()` is a stub** — `auth-api.ts` `validate()` always returns valid with hardcoded user data. Needs a real `GET /auth/validate` backend endpoint that decodes the JWT and returns user info.
- **No role check on layout routes** — `student/route.tsx` and `coordinator/route.tsx` only check `isAuthenticated`, not the user's role. A coordinator can access student pages by navigating directly.
- **`StudentPortal.tsx` is dead code** — not wired into any route.
- **Breadcrumbs are hardcoded** — both student and coordinator layouts show "Build Your Application > DashBoard" placeholder text.

## Commit Message Format

Follow the project-wide pattern: `type: short description in lowercase`

Common types: `feat`, `fix`, `refactor`, `chore`.
Reference the use case when applicable: `feat: UC03 coordinator review page`.
