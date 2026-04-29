# InternGate — AGENTS.md

Quick commands:

```bash
# Frontend (port 3000)
cd frontend && npm run dev

# Backend (port 8080)
cd backend && docker compose up db mailpit
./mvnw spring-boot:run "-Dspring-boot.run.profiles=local"
```

## Important Notes

- **Lint warnings are pre-existing** — ignore `react-refresh/only-export-components` errors.
- **`npm run build` fails** — pre-existing error in `nav-user.tsx`. Use `npm run lint` instead.
- **Students have no password** — they use university SSO. `mustChangePassword` only applies to COORDINATOR, ADVISOR, ADMIN.
- **Public supervisor routes** — `/supervisor/verify` and `/supervisor/evaluate` use token + OTP (no JWT).

## Key Conventions

- **TanStack Router**: File-based routing in `routes/`. Create route files, never edit `routeTree.gen.ts`.
- **shadcn/ui**: Add new components via `npx shadcn@latest add <name>`.
- **API layer**: Feature modules in `features/*-api.ts`. Use `$api` from `@/lib/api`.
- **Styling**: Tailwind CSS 4. Use shadcn components; avoid custom CSS.

## Seeded Test Accounts

| Email | Password | Role |
|---|---|---|
| vance@cs.hacettepe.edu.tr | VanceNeverDies! | COORDINATOR (mustChangePassword: true) |
| g-freeman@cs.hacettepe.edu.tr | Crowbar1998! | STUDENT (has ACTIVE internship) |

Full list in `backend/CLAUDE.md`.

## Where Things Are

- Backend: `backend/src/main/java/com/indefatigables/interngate/`
- Frontend: `frontend/src/`
- Components: `frontend/src/components/ui/` (shadcn)
- Features: `frontend/src/features/`
- Routes: `frontend/src/routes/`