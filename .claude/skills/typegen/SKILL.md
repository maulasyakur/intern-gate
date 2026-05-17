---
name: typegen
description: Regenerate frontend API TypeScript types from the running backend via openapi-typescript
disable-model-invocation: true
---

Run the following from the repo root:

```bash
cd frontend && npm run typegen
```

This hits `http://localhost:8080/v3/api-docs` and writes updated types to
`src/types/api-typegen.d.ts`.

**Prerequisites:** backend must be running (`./mvnw spring-boot:run -Dspring-boot.run.profiles=local`).

After running, check that `api-typegen.d.ts` has the new endpoint paths before wiring any frontend hooks or query functions.
