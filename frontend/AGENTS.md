# Frontend — AGENTS.md

## Dev Commands

```bash
npm run dev        # Start dev server (Vite, port auto-assigned)
npm run build    # TypeScript + Vite build (may fail pre-existing)
npm run lint     # ESLint (slow, may timeout)
npm run format   # Prettier write
npm run typegen  # Regenerate API types (requires backend at localhost:8080)
```

No `typecheck` script. Use `npx tsc -b --noEmit` to verify types.

## Architecture

- **Router**: TanStack Router with file-based routing (`src/routes/`)
- **State**: Zustand (`src/stores/auth-store.ts`)
- **API**: openapi-fetch with middleware for token refresh (`src/lib/api.ts`)
- **Auth**: Cookie-based tokens (accessToken, refreshToken, userData)
- **UI**: shadcn/ui components in `src/components/ui/`

## Route Structure

### Authenticated Routes

| Parent Route | Purpose | Auth Guard |
|--------------|---------|------------|
| `src/routes/_authenticated/` | Protected routes | Checks `auth.accessToken` |
| `src/routes/_authenticated/student/` | Student area | Role: STUDENT |
| `src/routes/_authenticated/coordinator/` | Coordinator area | Role: COORDINATOR |
| `src/routes/_authenticated/advisor/` | Advisor area | Role: ADVISOR |
| `src/routes/_authenticated/admin/` | Admin area | Role: ADMIN |

### Unauthenticated (Token-based)

| Route | Purpose | Auth |
|-------|---------|------|
| `src/routes/supervisor/verify/` | Supervisor OTP verification | Token-based, no login |
| `src/routes/supervisor/evaluate/` | Final internship evaluation | Token-based, no login |

Role redirects happen in `beforeLoad` hooks.

## API Integration

- Backend types: `src/types/api-typegen.d.ts`
- Regenerate: `npm run typegen` (requires backend at localhost:8080)
- Client: `$api` from `@/lib/api` (has auth middleware)
- Supervisor routes: use `supervisorApi` from `@/lib/supervisor-api` (no auth)

## Key Patterns

- **Date format**: `yyyy-MM-dd` (use `date-fns/format`)
- **Form validation**: Zod + react-hook-form
- **Toasts**: `sonner`
- **OTP Input**: `InputOTP`, `InputOTPSlot` from `input-otp`

## TanStack Router — Dynamic Routes

- Files end in `route.tsx` (not `index.tsx`) for dynamic segments
- Syntax: `$paramName.tsx` (e.g., `$internshipId.tsx`)
- Access params: `Route.useParams()`
- Navigate:
  ```typescript
  navigate('/coordinator/approve-registration/' + id)
  // NOT: navigate({ to: '/path/$param', params: {...} })
  ```

## Common Gotchas

- DatePicker: `date` + `onDateChange` props (not internal state)
- Tabs: ensure matching `value`/`trigger` values
- Route guards: use `createFileRoute()`, not `createRoute()`
- `npm run build` may fail (pre-existing error in `nav-user.tsx`) — fast refresh works despite lint warnings