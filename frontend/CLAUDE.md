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

Never commit `.env`. The only required variable is `VITE_API_BASE_URL=http://localhost:8080/api/v1`. If this is missing the app silently sends all API calls to `localhost:3000` (the dev server itself) and every request 404s.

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
├── main.tsx                  # App entry — ThemeProvider, AuthProvider, router setup
├── routes/                   # TanStack file-based routes (auto-generates routeTree.gen.ts)
│   ├── __root.tsx            # Root layout — Toaster, TooltipProvider, router context type
│   ├── index.tsx             # "/" — role-based redirect (coordinator vs student)
│   ├── auth/                 # Login & register pages (public, floating theme toggle)
│   ├── student/              # Student layout + pages
│   │   ├── route.tsx         # Layout: sidebar + auth guard
│   │   ├── index.tsx         # Student landing
│   │   ├── my-internships.tsx
│   │   └── register-internship/
│   │       ├── index.tsx     # Redirect to bbm325 or bbm425 based on academicYear
│   │       ├── bbm325.tsx    # BBM325 registration form
│   │       └── bbm425.tsx    # BBM425 registration form
│   ├── coordinator/          # Coordinator layout + pages
│   │   ├── route.tsx         # Layout: sidebar + auth guard
│   │   ├── index.tsx         # Redirect to pending-applications
│   │   └── pending-applications/
│   │       ├── index.tsx     # Table listing all pending registrations
│   │       └── $registrationId.tsx  # Review detail page
│   │   ├── advisor/              # Advisor layout + pages
│   │   │   ├── route.tsx         # Layout: sidebar + auth guard (ADVISOR role)
│   │   │   ├── index.tsx         # Redirect to commitments
│   │   │   └── commitments/
│   │   │       ├── index.tsx     # Commitments list with tabs
│   │   │       └── $commitmentId.tsx  # Review detail page
│   │   └── supervisor/           # Public supervisor pages (no auth guard)
│   │       ├── verify.tsx        # Token + OTP verification → confirm/reject
│   │       └── evaluate.tsx      # Evaluation form
├── features/                 # Feature modules (components + API logic)
│   ├── auth/                 # Auth context, login/register forms, auth-api
│   ├── student/              # Student sidebar, registration forms
│   ├── coordinator/          # Coordinator sidebar, review cards
│   ├── advisor/              # Advisor sidebar
│   ├── advisor-api.ts        # API client for advisor commitments
│   ├── registrations-api.ts  # API client for internship registrations
│   ├── reports-api.ts        # API client for internship report upload (UC05)
│   ├── supervisor-api.ts     # API client for supervisor token verify/confirm/reject (UC04)
│   └── supervisor-evaluation-api.ts  # API client for supervisor evaluation (UC06)
├── components/               # Shared components
│   ├── ui/                   # shadcn/ui primitives (do not edit manually — use shadcn CLI)
│   ├── theme-toggle.tsx      # Light/System/Dark toggle (sidebar + floating variants)
│   ├── theme-provider.tsx    # ThemeProvider + useTheme() hook
│   └── *.tsx                 # Other app-level shared components (logo, date-picker, etc.)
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
- Role-based redirects happen at `/` (`routes/index.tsx`): COORDINATOR → `/coordinator/pending-applications`, ADVISOR → `/advisor/commitments`, others → `/student`.
- The supervisor route (`/supervisor/verify`) is public — no auth guard, no layout route wrapper.

### Auth

- JWT stored in `localStorage` under `authToken`.
- `lib/api.ts` has an Axios interceptor that attaches `Authorization: Bearer <token>` to every request.
- `AuthProvider` wraps the app, provides `useAuth()` hook with `isAuthenticated`, `user`, `login()`, `logout()`.
- Login navigates to `/`, which then redirects based on role.

### Theme

- `ThemeProvider` (in `components/theme-provider.tsx`) wraps the entire app. Supports `"light"`, `"dark"`, `"system"`. Persists to `localStorage` under key `"theme"`. Responds to OS dark mode changes when set to `"system"`.
- `useTheme()` hook returns `{ theme, setTheme }`.
- `ThemeToggle` component (`components/theme-toggle.tsx`) has two variants:
  - `variant="sidebar"` — full-width 3-segment pill (Light / System / Dark) with labels, used in `SidebarFooter` of both sidebars.
  - `variant="floating"` — single circular icon button that cycles through modes on click, with a 2-second label that fades out. Used on public pages (auth, supervisor verify) at top-right.
- Keyboard shortcut: pressing `D` outside an input also toggles the theme (built into ThemeProvider).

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
- **Custom shadow variables** — `--shadow-sm` and friends in `index.css` use a dark red/maroon color (`hsl(354deg 74% 20%)`). Avoid using `shadow-sm` etc. on small UI elements — use explicit `shadow-[0_1px_3px_rgba(0,0,0,0.1)]` instead.

## What's Already Built

### UC01 — Auth (Login / Register)

- Login form at `/auth/login` — validates `@cs.hacettepe.edu.tr` email
- Register form at `/auth/register`
- Auth context with JWT persistence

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
- On load: calls `GET /supervisor/validate?token=` to gate the page before showing the OTP form. Shows "Link Unavailable" with specific messages for invalid (404) and expired (410) tokens.
- Three-stage flow: OTP verification → review details + confirm/reject decision → rejection feedback → done message
- `features/supervisor-api.ts` — `validateToken`, `verify`, `confirm`, `reject`
- Student's my-internships page handles `SUPERVISOR_REJECTED` status in the stepper and shows `supervisorFeedback` in the info grid

### UC05 — Student Report Upload

- Report upload form embedded in `/student/my-internships` — visible only when registration status is `ACTIVE`
- PDF-only, max 10 MB, drag-and-drop via `FileUpload` component
- On success: registration status transitions to `REPORT_SUBMITTED` locally, stepper advances to step 4
- `features/reports-api.ts` — `reportsApi.submit(registrationId, file)` posts multipart to `/reports`, `reportsApi.getMyReports()` fetches `/reports/my`

### UC06 — Supervisor Evaluation

- Public page at `/supervisor/evaluate?token=<uuid>` — no login required
- Gate on page load: calls `GET /supervisor/evaluation/validate?token=` to check token validity
- Three-stage flow: OTP verification → evaluation form → confirmation
- Evaluation form has three sections: General Behavior, Technical Performance, Final Assessment
- `features/supervisor-evaluation-api.ts` — `validateToken`, `verify`, `submit`
- Rating inputs (1–5 buttons), checkbox for engineering requirement, grade input (0–100)

### UC08 — Advisor Commitment Review

- Advisor layout at `/advisor/` with role guard (`role === "ADVISOR"`)
- Commitments list at `/advisor/commitments/` — Pending and Revision tabs
- Commitment detail page at `/advisor/commitments/$commitmentId` — PDF viewer + Approve/Reject/Request Revision actions
- `features/advisor-api.ts` — `getPending`, `getRevision`, `approve`, `reject`, `requestRevision`, `getDocument`
- Role redirect: ADVISOR users redirected to `/advisor/commitments` on login

### UC06 — Supervisor Evaluation

**Route:** `/supervisor/evaluate?token=<uuid>` — public, no auth guard, no layout wrapper. Mirror the existing `/supervisor/verify` route structure exactly.

**Three-stage flow** (same pattern as UC04 `/supervisor/verify`):
1. **Gate** — on page load, call `validateToken(token)`. If 404 → show "Link Invalid" error page. If 410 → show "Link Expired" error page. If 200 → proceed to stage 2.
2. **OTP entry** — show OTP input form. On submit call `verifyOtp(token, otp)`. On success, store returned registration details in local state and advance to stage 3.
3. **Evaluation form** — multi-section form (see fields below). On submit call `submitEvaluation(token, otp, formFields)`. On success show confirmation screen.

**API module:** Create `features/supervisor-evaluation-api.ts` with three functions:

```ts
validateToken(token: string): Promise<void>
// GET /api/v1/supervisor/evaluation/validate?token=<token>
// Returns 200 (no body) if valid, 404 if not found, 410 if expired

verifyOtp(token: string, otp: string): Promise<EvaluationRegistrationDetails>
// POST /api/v1/supervisor/evaluation/verify
// Body: { token, otp }
// Returns: { id, companyName, companyAddress, startDate, endDate, status, studentFirstName, studentLastName }

submitEvaluation(token: string, otp: string, form: EvaluationForm): Promise<void>
// POST /api/v1/supervisor/evaluation/submit
// Body: { token, otp, ...all form fields }
// Returns 200 no body on success
```

**Evaluation form fields** — three sections:

Section A — General Behavior:
- `discipline` (int 1–5)
- `workEffort` (int 1–5)
- `relations` (int 1–5)
- `attendanceNote` (text, optional)

Section B — Technical Performance:
- `comprehension` (int 1–5)
- `completionSpeed` (int 1–5)
- `teamWork` (int 1–5)
- `programmingLevel` (int 1–5)

Section C — Final Assessment:
- `engineeringRequirementMet` (boolean)
- `supervisorMajor` (text — supervisor's own field of study)
- `finalGrade` (int 0–100)
- `isSuccessful` (boolean)
- `digitalSignature` (text — base64 encoded or plain text signature)

**Status after submit:** registration transitions to `EVALUATION_SUBMITTED`. Update the student's `/student/my-internships` stepper to handle this status (step after `REPORT_SUBMITTED`).

### UC08 — Advisor Commitment Review

**Student side** — BBM425 registration flow needs commitment doc upload step:
- After submitting BBM425 registration, student uploads doc via `POST /registrations/{id}/commitment-document` (multipart, PDF ≤10 MB)
- `my-internships` stepper must handle `AWAITING_ADVISOR` (between coordinator approval and supervisor step) and `ADVISOR_REVISION_REQUIRED` (show `advisorFeedback`, resubmit button)
- Resubmit via `PUT /registrations/{id}/resubmit-commitment` (multipart)
- `features/registrations-api.ts` — add `uploadCommitmentDocument(id, file)` and `resubmitCommitmentDocument(id, file)`

**Advisor side** — new layout mirroring coordinator:
- Add `routes/advisor/` with `route.tsx` (auth guard, role check `role === "ADVISOR"`), `index.tsx` (redirect to commitments)
- `routes/advisor/commitments/index.tsx` — pending + revision tabs, list from `GET /advisor/commitments/pending` and `/revision`
- `routes/advisor/commitments/$commitmentId.tsx` — document viewer (iframe/link to `GET /advisor/commitments/{id}/document`) + approve/reject/revision controls
- `features/advisor/` — sidebar, commitment list card, review panel
- `features/advisor-api.ts` — `getPending()`, `getRevision()`, `getDocument(id)`, `approve(id)`, `reject(id, feedback)`, `requestRevision(id, feedback)`
- Role redirect: add `ADVISOR → /advisor/commitments` in `routes/index.tsx`
- `AdvisorFeedbackRequest` body shape: `{ feedback: string }` for reject and revision endpoints

## API Endpoints Used by Frontend

| Feature | Method | Endpoint | Role |
| --- | --- | --- | --- |
| Login | POST | `/auth/login` | Public |
| Register | POST | `/auth/register` | Public |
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
- **Double quotes** for JSX and strings (Prettier default).
- Feature modules follow the pattern: `features/<role>/<feature-name>.tsx` for components, `features/<feature>-api.ts` for API logic.
- Route files are thin — they import feature components and wire up data fetching, keeping business logic in `features/`.
- Use `sonner` (`toast.success()`, `toast.error()`) for user-facing notifications.
- Use `useNavigate()` from TanStack Router for programmatic navigation.
- Path alias: `@/` maps to `src/` (configured in `vite.config.ts` and `tsconfig.app.json`).

## Known Issues / Tech Debt

- **`validate()` is a stub** — `auth-api.ts` `validate()` always returns valid with hardcoded user data. Needs a real `GET /auth/validate` backend endpoint that decodes the JWT and returns user info.
- **No role check on layout routes** — `student/route.tsx` and `coordinator/route.tsx` only check `isAuthenticated`, not the user's role. A coordinator can access student pages by navigating directly.
- **`StudentPortal.tsx` is dead code** — not wired into any route. Either integrate it or delete it.
- **Breadcrumbs are hardcoded** — both student and coordinator layouts show placeholder text.
- **Floating theme toggle label layout** — the 2-second fade-out label below the button renders oddly at certain screen sizes and needs polish for mobile.
- **No dashboard pages** — both student and coordinator index pages (`/student`, `/coordinator`) are placeholders. A proper dashboard is needed, starting with the profile view (UC14 — View/Edit Profile).
- **Coordinator sidebar home button links to `/student`** — bug in `components/sidebar-home-button.tsx`, should link to `/coordinator`.
- **Coordinator sidebar has a double comma** — `},,` syntax error in `features/coordinator/app-sidebar.tsx` line 33. Doesn't break runtime but should be cleaned up.
- **Student duplicate internship prevention is incomplete** — the backend checks for duplicate company name but doesn't prevent a student from having multiple active/approved registrations simultaneously. Full validation rules need to be defined and implemented.

## Commit Message Format

Follow the project-wide pattern: `type: short description in lowercase`

Common types: `feat`, `fix`, `refactor`, `chore`.
Reference the use case when applicable: `feat: UC04 supervisor verification page`.
