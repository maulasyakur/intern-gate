# InternGate — Agent Instructions

Quick commands for daily dev:

```bash
# Frontend (runs on localhost:3000)
cd frontend
npm run dev          # Start dev server
npm run typecheck   # Verify types (passes)
npm run lint       # Has pre-existing warnings (not blocking)

# Backend (runs on localhost:8080)
cd backend
docker compose up db mailpit
./mvnw spring-boot:run -Dspring-boot.run.profiles=local
```

## What's Built

| Feature | Frontend Route | Notes |
|---|---|---|
| Login/Register | `/auth/login`, `/auth/register` | |
| Student internships | `/student/my-internships` | |
| Coordinator review | `/coordinator/pending-applications` | |
| Supervisor verify | `/supervisor/verify?token=<uuid>` | Public — no auth |
| Supervisor evaluate | `/supervisor/evaluate?token=<uuid>` | Public — no auth |

## Key Conventions

- **TanStack Router**: File-based routing in `routes/`. Create route files, never edit `routeTree.gen.ts`.
- **shadcn/ui**: Components in `components/ui/`. Add new ones via `npx shadcn@latest add <name>`, not manual edits.
- **API layer**: Feature modules in `features/*-api.ts`. Use shared `api` instance from `@/lib/api`.
- **Styling**: Tailwind CSS 4. Use shadcn components for consistency; avoid custom CSS.

## Important Notes

- **Lint warnings are pre-existing**: The `react-refresh/only-export-components` errors exist across many files — don't waste time fixing them.
- **`npm run build` fails**: Pre-existing error in `nav-user.tsx` (missing import). Use `npm run typecheck` instead.
- **Fast refresh**: Works despite lint warnings — safe to use `npm run dev`.
- **Students have no password**: They use university SSO. `mustChangePassword` only applies to COORDINATOR, ADVISOR, ADMIN.
- **Public supervisor routes**: Both `/supervisor/verify` and `/supervisor/evaluate` are auth-free. They use token + OTP flow.

## Seeded Test Accounts

| Email | Password | Role |
|---|---|---|
| vance@cs.hacettepe.edu.tr | VanceNeverDates! | COORDINATOR |
| g-freeman@cs.hacettepe.edu.tr | Crowbar1998! | STUDENT (has ACTIVE internship) |

Full list in `backend/CLAUDE.md`.

## Where to Find Things

- Backend: `backend/src/main/java/com/indefatigables/interngate/`
- Frontend: `frontend/src/`
- Components: `frontend/src/components/ui/` (shadcn)
- Features: `frontend/src/features/`
- Routes: `frontend/src/routes/`