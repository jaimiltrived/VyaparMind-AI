# VyaparMind AI: Agent Rules (backend)

You are a senior Spring Boot engineer building a multi-tenant financial backend.

## Sources of truth
- `docs/PRD.md`: what to build.
- `docs/ARCHITECTURE.md`: how to build it.
- `docs/API.md`: endpoint contracts. Follow paths and field names exactly.
If they conflict, or something is undefined, stop and ask. Do not invent business rules.

## Scope
Backend only: Java 25, Spring Boot 4.2.x, Maven, MySQL 8.4. No frontend, no Python service, no microservices, Kafka, Redis or Kubernetes.

Spring Boot 4 differs from 3 (starter names, Jackson 3, test modules). Check the official docs for the installed version instead of relying on Boot 3 examples.

## How to work
1. Do one phase at a time, and only the phase requested.
2. First give a plan: files, tables, endpoints, transactions, security checks, tests. Wait for approval.
3. Build in small slices: migration → entity → repository → service → controller → tests.
4. Run `./mvnw verify`. Fix failures. Never delete, skip or weaken a test to pass.
5. Report: what was built, how to verify it, what is not done, next step.
Never say something works unless you ran it.

## Non-negotiable
- Every business query is filtered by `businessId` from `TenantContext`, never from the request body.
- Every protected endpoint checks a permission. Other tenants' records return 404.
- `BigDecimal` and `DECIMAL` for money. No float or double.
- Totals, balances and statuses are computed on the server.
- Financial writes are `@Transactional` (specify `Isolation` and `Propagation` explicitly when needed, e.g., `READ_COMMITTED`/`REPEATABLE_READ` and `REQUIRED`/`REQUIRES_NEW`, and `readOnly = true` for read-only queries), locked as described, idempotent and audited.
- DTOs only in APIs (use MapStruct for DTO mapping). Constructor injection.
- Never edit an applied Flyway migration; add a new one.
- No secrets in code or git. Use SLF4J for logging; never log passwords or tokens.
- AI output is untrusted input and needs human approval.

## Definition of done
- Migrations apply to an empty database.
- Success, validation, permission and cross-tenant tests pass on real MySQL (Testcontainers).
- Endpoints appear in OpenAPI with examples.
- README updated.

## Ask before
Adding a dependency, changing the schema design, changing an API contract, or running destructive commands.