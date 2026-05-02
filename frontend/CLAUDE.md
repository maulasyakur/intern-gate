# InternGate Frontend — CLAUDE.md

React 19 / TypeScript / Vite / TanStack Router / Tailwind CSS 4 / shadcn/ui.

> **Note (MR !33 refactor):** Auth layer migrated from Axios + localStorage to openapi-fetch + Zustand store. Project structure and file paths shifted. `frontend/AGENTS.md` has a quick summary of current conventions.

## First-time Setup

**Prerequisites:** Node.js (LTS), backend running on `localhost:8080`

```bash
cd frontend
npm install
```

**Create `.env`** in the `frontend/` directory:

```bash
cp .env.example .env
```

Required variable: `VITE_BACKEND_URL=http://localhost:8080`. If missing, the fallback in `lib/api.ts` uses `https://localhost:8080/` which will fail (backend has no TLS).

## Daily Development Flow

```bash
npm run dev
```

Runs on `http://localhost:3000`. Hot module replacement via Vite.

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start dev server on port 3000 |
| `npm run build` | Production build (pre-existing failures in `nav-user.tsx` — ignore) |
| `npm run lint` | ESLint |
| `npm run format` | Prettier (auto-fix) |
| `npm run typegen` | Regenerate OpenAPI types from running backend (`src/types/api-typegen.d.ts`) |

## Project Structure

```
src/
├── main.tsx                  # App entry — QueryClient, router setup
├── routes/                   # TanStack file-based routes (auto-generates routeTree.gen.ts)
│   ├── __root.tsx            # Root layout
│   ├── index.tsx             # "/" — role-based redirect
│   ├── _authenticated/       # Auth-guarded layout wrapper
│   │   ├── route.tsx         # Auth guard (checks accessToken)
│   │   ├── student/          # Student layout + pages
│   │   └── coordinator/      # Coordinator layout + pages
│   ├── (auth)/               # Login & register pages (public)
│   └── supervisor/           # Public supervisor pages (no auth guard)
│       ├── verify/           # Token + OTP verification → confirm/reject
│       └── evaluate/         # Supervisor evaluation flow (UC06)
├── features/                 # Feature modules (components + API logic)
│   ├── auth/                 # Auth forms, sign-in components
│   ├── student/              # Student sidebar, registration forms, internship list
│   ├── coordinator/          # Coordinator sidebar, review cards, approve/reject
│   └── supervisor/           # Supervisor evaluation form (UC06)
├── stores/
│   └── auth-store.ts         # Zustand store — accessToken, refreshToken, userData, setters
├── lib/
│   ├── api.ts                # openapi-fetch client ($api) with token refresh middleware
│   ├── supervisor-api.ts     # Separate unauthenticated openapi-fetch client for supervisor routes
│   └── utils.ts              # cn() helper (clsx + tailwind-merge)
├── components/               # Shared components
│   └── ui/                   # shadcn/ui primitives (do not edit manually — use shadcn CLI)
├── hooks/                    # Custom hooks
└── types/
    └── api-typegen.d.ts      # Auto-generated OpenAPI types (do not edit manually)
```

## Key Architecture Decisions

### Routing

- **TanStack Router** with file-based routing. The plugin auto-generates `routeTree.gen.ts` — never edit this file.
- Auth-guarded pages live under `_authenticated/` layout route. Its `route.tsx` checks for a valid `accessToken` in the Zustand store.
- Role-based redirects happen at `/` (`routes/index.tsx`): coordinators → `/coordinator`, students → `/student`, advisors → `/advisor`.
- Supervisor routes (`/supervisor/verify`, `/supervisor/evaluate`) are public — no auth guard, no layout wrapper.

### Auth

- **Zustand store** (`stores/auth-store.ts`) holds `accessToken`, `refreshToken`, and `userData`. Persisted to cookies via zustand-persist.
- `lib/api.ts` exports `$api` (openapi-fetch client). A middleware on `$api` attaches `Authorization: Bearer <accessToken>` to every request. If `accessToken` is empty, it silently calls `/api/v1/auth/refresh-token` first (single-flight guard needed — see Critical Issues below).
- `lib/supervisor-api.ts` exports a separate unauthenticated client used by the supervisor portal pages.
- Login navigates to `/`, which then redirects based on role.
- `mustChangePassword` flag is returned by the login response. Non-student roles with this flag set must be redirected to the change-password page before accessing the app.

### API Layer

- `lib/api.ts` — shared `$api` openapi-fetch client, base URL from `VITE_BACKEND_URL`.
- All API calls use typed paths from `types/api-typegen.d.ts`. Use `params.path` for path parameters — **do not interpolate** template literals: `$api.DELETE('/api/v1/registrations/{id}', { params: { path: { id } } })`.
- Feature-specific logic lives in `features/` components or dedicated API modules.

### UI Components

- **shadcn/ui** components live in `components/ui/`. Generated via the `shadcn` CLI — avoid manual edits.
- To add a new shadcn component: `npx shadcn@latest add <component-name>`
- Feature-specific components live in `features/<feature>/`.

### Styling

- Tailwind CSS 4 via `@tailwindcss/vite` plugin (no `tailwind.config.js` — config is in CSS).
- `cn()` utility from `lib/utils.ts` for conditional class merging.
- Icons from `lucide-react`.
- **Custom shadow variables** — `--shadow-sm` and friends use a dark red/maroon color (`hsl(354deg 74% 20%)`). Avoid `shadow-sm` on small UI elements — use explicit `shadow-[0_1px_3px_rgba(0,0,0,0.1)]` instead.

## What's Already Built

### UC01 — Auth (Login / Register)

- Login form at `/auth/login` (or `/(auth)/sign-in`) — validates `@cs.hacettepe.edu.tr` email
- Register form at `/auth/register`
- Zustand auth store with cookie persistence

### UC02 — Student Internship Registration

- Multi-step registration forms at `/student/register-internship/bbm325` and `/bbm425`
- Company info form with address, supervisor email, date pickers
- My internships list at `/student/my-internships` — shows status, coordinator feedback, supervisor feedback

### UC03 — Coordinator Review

- Pending applications table at `/coordinator/pending-applications` — uses TanStack Table
- Review detail page at `/coordinator/pending-applications/$registrationId`
- Approve, reject, request revision actions with feedback textarea

### UC04 — Supervisor Confirms Internship

- Public page at `/supervisor/verify?token=<uuid>` — no login required
- On load: calls `GET /supervisor/validate?token=` to gate the OTP form. Shows "Link Unavailable" for invalid (404) and expired (410) tokens.
- Three-stage flow: OTP verification → review details + confirm/reject decision → done message
- `lib/supervisor-api.ts` — unauthenticated client used for all supervisor calls

### UC06 — Supervisor Evaluation (route exists, NOT fully wired)

- Route at `/supervisor/evaluate?token=<uuid>` exists but renders mock data.
- No OTP gate, no API calls to `/api/v1/supervisor/evaluation/*`. Needs wiring.
- `features/supervisor-evaluation-api.ts` does not exist yet — needs to be created.

### UC08 — Advisor Commitment Review (NOT YET BUILT)

**Student side** — BBM425 registration flow needs commitment doc upload step:
- After submitting BBM425 registration, student uploads doc via `POST /registrations/{id}/commitment-document` (multipart, PDF ≤10 MB)
- `my-internships` stepper must handle `AWAITING_ADVISOR` and `ADVISOR_REVISION_REQUIRED`
- `features/registrations-api.ts` — add `uploadCommitmentDocument(id, file)` and `resubmitCommitmentDocument(id, file)`

**Advisor side** — new layout mirroring coordinator:
- Add `routes/advisor/` with `route.tsx` (auth guard, role check `role === "ADVISOR"`), `index.tsx` (redirect to commitments)
- `routes/advisor/commitments/index.tsx` — pending + revision tabs
- `routes/advisor/commitments/$commitmentId.tsx` — document viewer + approve/reject/revision controls
- `features/advisor-api.ts` — `getPending()`, `getRevision()`, `getDocument(id)`, `approve(id)`, `reject(id, feedback)`, `requestRevision(id, feedback)`
- Role redirect: add `ADVISOR → /advisor/commitments` in `routes/index.tsx`

## API Endpoints Used by Frontend

| Feature | Method | Endpoint | Role |
| --- | --- | --- | --- |
| Login | POST | `/auth/login` | Public |
| Register | POST | `/auth/register` | Public |
| Refresh token | POST | `/auth/refresh-token` | Public |
| Change password | POST | `/auth/change-password` | JWT |
| Submit registration | POST | `/registrations` | STUDENT |
| My registrations | GET | `/registrations/my` | STUDENT |
| Withdraw registration | DELETE | `/registrations/{id}` | STUDENT |
| Upload commitment doc | POST | `/registrations/{id}/commitment-document` | STUDENT |
| Resubmit commitment doc | PUT | `/registrations/{id}/resubmit-commitment` | STUDENT |
| Pending registrations | GET | `/registrations/pending` | COORDINATOR |
| Approve | PUT | `/registrations/{id}/approve` | COORDINATOR |
| Reject | PUT | `/registrations/{id}/reject` | COORDINATOR |
| Request revision | PUT | `/registrations/{id}/revision` | COORDINATOR |
| Upload report | POST | `/reports` | STUDENT |
| My reports | GET | `/reports/my` | STUDENT |
| Validate supervisor token | GET | `/supervisor/validate?token=` | Public |
| Supervisor verify OTP | POST | `/supervisor/verify` | Public |
| Supervisor confirm | POST | `/supervisor/confirm` | Public |
| Supervisor reject | POST | `/supervisor/reject` | Public |
| Validate evaluation token | GET | `/supervisor/evaluation/validate?token=` | Public |
| Evaluation verify OTP | POST | `/supervisor/evaluation/verify` | Public |
| Submit evaluation | POST | `/supervisor/evaluation/submit` | Public |
| Advisor pending commitments | GET | `/advisor/commitments/pending` | ADVISOR |
| Advisor revision commitments | GET | `/advisor/commitments/revision` | ADVISOR |
| Advisor download document | GET | `/advisor/commitments/{id}/document` | ADVISOR |
| Advisor approve | PUT | `/advisor/commitments/{id}/approve` | ADVISOR |
| Advisor reject | PUT | `/advisor/commitments/{id}/reject` | ADVISOR |
| Advisor request revision | PUT | `/advisor/commitments/{id}/revision` | ADVISOR |

## Coding Conventions

- **No semicolons** — project uses Prettier without semicolons.
- **Single quotes** for imports/strings (Prettier config updated in MR !33).
- Feature modules follow the pattern: `features/<role>/<feature-name>.tsx` for components.
- Route files are thin — import feature components, wire up data fetching, keep business logic in `features/`.
- Use `sonner` (`toast.success()`, `toast.error()`) for user-facing notifications.
- Use `useNavigate()` from TanStack Router for programmatic navigation.
- Path alias: `@/` maps to `src/` (configured in `vite.config.ts` and `tsconfig.app.json`).

## Critical Issues (Must Fix)

1. **Concurrent refresh stampede** — `lib/api.ts` middleware has no single-flight guard. Multiple simultaneous requests with no `accessToken` each fire an independent refresh → backend rotates tokens → all but first fail → broken session. Add a module-level `refreshPromise` variable.
2. **`mustChangePassword` redirect** — login sends users with this flag to `/forgot-password` (a mock placeholder). Should go to `/auth/change-password`. Coordinator account `coordinator@cs.hacettepe.edu.tr` has this flag — blocks UC03 demo.
3. **Coordinator approve button** — `onClick` calls `setAction('approve')` then immediately `handleAction()`. State hasn't updated yet → action is `null` → approve silently does nothing. *(Fixed in MR !37 for advisor/review-commitment and coordinator/finalize-registration.)*
4. **`$api.DELETE` template literal** — `$api.DELETE(\`/api/v1/registrations/${id}\`)` bypasses type safety. Use `params.path` instead.
5. **Multipart form data uploads** — openapi-fetch typegen generates wrong types (expects string, not File). Use `FormData` with type cast: `body: formData as unknown as { commitmentDocument: string }`. Field name must match backend `@RequestParam`.

6. **PDF document view endpoints require auth, opened via `window.open`** — `review-commitment.tsx` opens `/api/v1/advisor/commitments/{id}/document` and `finalize-registration.tsx` opens `/api/v1/registrations/{id}/report-document` with `window.open()`, which sends no `Authorization` header → 401. Fix: fetch with `$api.GET`, get a blob URL, then open it. Affects UC08 advisor PDF view and UC07 report PDF view.
7. **`hooks-finalize.ts` `useFinalizeInternship` is unused** — `finalize-registration.tsx` has its own inline `finalizeMutation` instead of consuming the hook. Remove the hook or use it.
8. **`handleSignatureCapture` uses `prompt()`** — `features/supervisor/evaluation.tsx` captures digital signature via browser `prompt()`. Should use a canvas/signature-pad component for production.

## Commit Message Format

Follow the project-wide pattern: `type: short description in lowercase`

Common types: `feat`, `fix`, `refactor`, `chore`.
Reference the use case when applicable: `feat: UC04 supervisor verification page`.
