## Dev Commands

```bash
npm run dev        # Start dev server (Vite, port auto-assigned)
npm run build     # TypeScript + Vite build
npm run lint      # ESLint (slow, may timeout)
npm run format   # Prettier write
npm run typegen  # Regenerate API types (requires backend at localhost:8080)
```

No `typecheck` script exists. Use `npx tsc -b --noEmit` to check types.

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

### Unauthenticated Routes (Token-based)

| Route | Purpose | Auth |
|-------|---------|------|
| `src/routes/supervisor/verify/` | Supervisor OTP verification | Token-based, no login |
| `src/routes/supervisor/evaluate/` | Final internship evaluation | Token-based, no login |

Role redirects happen in `beforeLoad` hooks - unauthenticated users get redirected to `/sign-in`.

## API Integration

- Backend types auto-generated: `src/types/api-typegen.d.ts`
- Regenerate with: `npm run typegen` (requires backend running at localhost:8080)
- API client: `$api` from `@/lib/api` (has auth middleware)
- Token refresh middleware is active - handles 401 automatically

### Supervisor API Endpoints (No Auth Required)

- `POST /api/v1/supervisor/verify` - Verify OTP with token, returns registration details
- `POST /api/v1/supervisor/confirm` - Accept internship
- `POST /api/v1/supervisor/reject` - Reject with feedback (requires `token`, `otp`, `feedback`)
- `GET /api/v1/supervisor/validate` - Validate token before OTP

**Supervisor API client**: Use `supervisorApi` from `@/lib/supervisor-api` (no auth middleware) for supervisor endpoints.

## Key Patterns

- **Component exports**: Named exports from `src/features/` folder
- **Date format for API**: `yyyy-MM-dd` (use `date-fns/format`)
- **Form validation**: Zod schemas with react-hook-form
- **Toasts**: `sonner` for notifications
- **OTP Input**: Use `input-otp` package components (`InputOTP`, `InputOTPSlot`)

## TanStack Router - Dynamic Routes

- Route files must end in `route.tsx` (not `index.tsx`) for dynamic segments
- Dynamic param syntax: `$paramName.tsx` (e.g., `$internshipId.tsx`)
- Access params: `Route.useParams()` (not `useParams()` from router)
- Navigate to dynamic route:
  ```typescript
  navigate('/coordinator/approve-registration/' + id)
  // NOT: navigate({ to: '/path/$param', params: {...} }) - this syntax fails
  ```

## Common Gotchas

- DatePicker component takes `date` and `onDateChange` props (not internal state)
- Tabs vs TabsContent - ensure matching `value`/`trigger` values
- TanStack Router route files must end in `route.tsx` or `index.tsx`
- Route guards use `createFileRoute()`, not `createRoute()`
- When running `tsc` directly, use `npx tsc -b` with project references, not single-file checks

## Coordinator Dashboard Specifics

- Pending registrations: `GET /api/v1/registrations/pending` → `InternshipRegistrationResponseDTO[]`
- **No student info in API response** - backend returns only company/internship data
- Use placeholder "Student" and generated ID (e.g., "APP-0001") until backend adds student fields
- Approve: `PUT /api/v1/registrations/{id}/approve`
- Reject: `PUT /api/v1/registrations/{id}/reject` (requires `status` + `feedback`)
- Request Revision: `PUT /api/v1/registrations/{id}/revision` (requires `status` + `feedback`)
- No single-get endpoint for registration - filter from pending list by ID
