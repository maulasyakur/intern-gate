---
name: uc-impl
description: Scaffold a Spring Boot backend package for a given InternGate use case, following project conventions
---

When asked to implement UC{N}, follow this process exactly:

## 1. Read the spec first

- Check `docs/USE_CASES.md` for the UC description and actors.
- Check `CLAUDE.md` → "Use Case Status" table for remaining work notes.
- Check `final-demo-plan.md` for the assigned owner and acceptance criteria.

## 2. Identify the package name

Use the package name listed in `CLAUDE.md` remaining work (e.g. `semester/`, `faq/`, `survey/`).
Base package: `com.interngate.interngate`

## 3. Follow backend conventions

Read `backend/CLAUDE.md` fully before writing any code. Key rules:
- Layer order: `entity` → `repository` → `dto` → `service` → `controller`
- DTOs use records. No Lombok on DTOs.
- Services annotated `@Service`; write methods annotated `@Transactional` for any DB mutation.
- Controllers annotated `@RestController @RequestMapping("/api/v1/...")`.
- Security: public endpoints go in `SecurityConfig` permit list; role-gated endpoints use `@PreAuthorize`.
- Return `ResponseEntity<T>` with explicit status codes (201 for creates, 204 for deletes).
- Error handling via `GlobalExceptionHandler` — throw `ResponseStatusException` or a domain exception.
- Email via `EmailService` (never `SimpleMailMessage` directly).

## 4. Scaffold in this order

1. Entity class (annotate with `@Entity`, define fields matching spec)
2. Repository interface (extend `JpaRepository`)
3. Request/Response DTOs (Java records)
4. Service class (business logic, `@Transactional` mutations)
5. Controller class (map endpoints, delegate to service)
6. SecurityConfig update (add public permit rules if needed)
7. DataSeeder update (add seed data if the UC needs demo data)

## 5. After scaffolding

- Tell the user to run `/typegen` once the backend compiles and is running, to regenerate frontend API types.
- Note which frontend files need wiring (reference `frontend/CLAUDE.md` and the mock pages already in `features/`).
