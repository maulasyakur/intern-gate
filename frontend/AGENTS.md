# Frontend — AGENTS.md

React 19 / TypeScript / Vite / TanStack Router / Tailwind CSS 4 / shadcn/ui.

## Dev Commands

```bash
npm run dev        # Start dev server on port 3000
npm run build      # Production build (pre-existing failure in nav-user.tsx — ignore)
npm run lint       # ESLint
npm run format     # Prettier write
npm run typegen    # Regenerate API types from backend at localhost:8080 → src/types/api-typegen.d.ts
```

No `typecheck` script. Use `npx tsc -b --noEmit` to verify types.

**Required env:** `VITE_BACKEND_URL=http://localhost:8080` in `frontend/.env`. Without it the fallback is `https://localhost:8080/` (TLS) which breaks all local API calls.

## Architecture

- **Router**: TanStack Router, file-based routing (`src/routes/`). Never edit `routeTree.gen.ts`.
- **State**: Zustand (`src/stores/auth-store.ts`) — `accessToken`, `refreshToken`, `userData`, persisted to cookies.
- **API**: openapi-fetch client `$api` from `@/lib/api` — has auth middleware that attaches Bearer token and handles refresh.
- **Supervisor API**: separate unauthenticated client `supervisorApi` from `@/lib/supervisor-api` — no token needed.
- **UI**: shadcn/ui in `src/components/ui/`. Add via `npx shadcn@latest add <name>`, never edit manually.
- **Types**: `src/types/api-typegen.d.ts` — auto-generated, never edit manually.

## Route Structure

### Authenticated Routes

| Parent Route | Purpose | Auth Guard |
|---|---|---|
| `src/routes/_authenticated/` | Protected layout | Checks `auth.accessToken` |
| `src/routes/_authenticated/student/` | Student area | Role: STUDENT |
| `src/routes/_authenticated/coordinator/` | Coordinator area | Role: COORDINATOR |
| `src/routes/_authenticated/advisor/` | Advisor area | Role: ADVISOR |

### Public Routes

| Route | Purpose |
|---|---|
| `src/routes/(auth)/` | Login & register |
| `src/routes/supervisor/verify/` | Supervisor OTP verification (UC04) |
| `src/routes/supervisor/evaluate/` | Supervisor evaluation (UC06) |

Role redirects happen in `beforeLoad` hooks. `routes/index.tsx` handles role-based redirect after login.

## API Layer

- All calls use typed paths from `api-typegen.d.ts`. Use `params.path` for path params — never template literals:
  ```typescript
  // correct
  $api.DELETE('/api/v1/registrations/{id}', { params: { path: { id } } })
  // wrong — bypasses type safety
  $api.DELETE(`/api/v1/registrations/${id}`)
  ```
- `$api` automatically attaches `Authorization: Bearer <accessToken>` and refreshes if expired.
- Supervisor portal uses `supervisorApi` (no auth header).

## Coding Conventions

- **No semicolons** — Prettier config.
- **Single quotes** for imports and strings (updated in MR !33).
- Route files thin — import feature components, wire data fetching. Business logic stays in `features/`.
- Toasts: `sonner` (`toast.success()`, `toast.error()`).
- Navigate: `useNavigate()` from TanStack Router.
- Path alias: `@/` → `src/`.

## Key Patterns

- **Date format**: `yyyy-MM-dd` (use `date-fns/format`)
- **Forms**: Zod + react-hook-form
- **OTP Input**: `InputOTP`, `InputOTPSlot` from `input-otp`
- **shadcn/ui**: `cn()` from `@/lib/utils` for conditional classes

## TanStack Router — Dynamic Routes

- Dynamic segment files: `$paramName.tsx` (e.g., `$internshipId.tsx`)
- Access params: `Route.useParams()`
- Navigate programmatically:
  ```typescript
  navigate('/coordinator/approve-registration/' + id)
  ```

## UC Status

| UC | Route | Status |
|----|-------|--------|
| UC01 | `/(auth)/sign-in`, `/(auth)/sign-up` | ✓ Done |
| UC02 | `/_authenticated/student/register-internship/` | ✓ Done |
| UC03 | `/_authenticated/coordinator/` | ✓ Done |
| UC04 | `/supervisor/verify/` | ✓ Done |
| UC05 | student my-internships page | placeholder — no API call |
| UC06 | `/supervisor/evaluate/` | placeholder — mock data, not wired |
| UC07 | coordinator dashboard | not started |
| UC08 | `/_authenticated/advisor/` | not started |

## Critical Issues (Must Fix Before Demo)

1. **Concurrent refresh stampede** — `lib/api.ts` has no single-flight guard. Multiple parallel requests with no `accessToken` all try to refresh independently → backend rotates tokens → all but first fail → session breaks. Add module-level `refreshPromise`.
2. **`mustChangePassword` wrong redirect** — login sends flagged users to `/forgot-password` (mock, does nothing). Should go to `/auth/change-password`. Coordinator account `vance@cs.hacettepe.edu.tr` is blocked by this.
3. **Coordinator approve button dead** — `onClick` calls `setAction('approve')` then `handleAction()` synchronously. State not yet updated → action is `null` → mutation never fires.
4. **Multipart file upload** — openapi-fetch typegen generates wrong types for FormData. Cast required: `body: formData as unknown as { commitmentDocument: string }`. Field name must match backend `@RequestParam`.

## Common Gotchas

- `npm run build` may fail (pre-existing error in `nav-user.tsx`) — dev server works fine.
- DatePicker: `date` + `onDateChange` props (not internal state).
- Route guards: use `createFileRoute()`, not `createRoute()`.
- Tabs: `value` on `<Tab>` must match `value` on `<TabsTrigger>`.
