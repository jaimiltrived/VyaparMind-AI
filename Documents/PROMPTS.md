# Antigravity prompts

Paste one at a time. Review the plan, approve it, test, and commit before the next phase.

## Start
```
Read AGENTS.md, docs/PRD.md and docs/ARCHITECTURE.md fully.
Do not write code yet. Summarise the system in 10 lines, then list anything
unclear, contradictory or risky, and wait for my answers.
```

## Phase 0: Setup
```
Plan and build Phase 0: Maven project, package structure, Docker Compose
(MySQL, Mailpit), Flyway, error handling, OpenAPI, health check, Testcontainers
base test, ArchUnit rules, CI workflow.
Done when: ./mvnw verify passes and the app starts against an empty database.
```

## Phase 1: Auth and tenancy
```
Plan and build Phase 1: PRD FR1 and FR2, roles and permissions, TenantContext,
audit foundation, emails through Mailpit.
Done when: tests prove a user cannot reach another business's data, refresh
token reuse revokes the session, and the last owner cannot be removed.
```

## Phase 2: Master data
```
Plan and build Phase 2: PRD FR3 (customers, suppliers, products, search,
pagination, CSV import with preview, export).
Done when: permission, cross-tenant and bad-CSV tests pass.
```

## Phase 3: Invoices
```
Plan and build Phase 3: PRD FR4 using the formulas in ARCHITECTURE section 5.
Done when: calculation tests cover rounding, discounts and tax; invalid status
changes and duplicate numbers are rejected.
```

## Phase 4: Payments and expenses
```
Plan and build Phase 4: PRD FR5, FR6 and FR7.
Done when: partial, multi-invoice, advance, reversal and aging tests pass; two
concurrent payments cannot over-allocate; a retried request creates one payment.
```

## Phase 5: Dashboard and cash flow
```
Plan and build Phase 5: PRD FR8 and FR9. Keep the forecast calculator pure.
Done when: dashboard figures match source records in tests and all three
scenarios are tested with fixed dates (inject a Clock).
```

## Phase 6: Documents
```
Plan and build Phase 6: PRD FR10 with StubInvoiceExtractor.
Done when: upload to approval works, and failure and retry never create a
duplicate invoice.
```

## Phase 7: Hardening
```
Review the whole codebase for tenant leaks, missing permission checks, N+1
queries, missing indexes and unsafe file handling. Report findings with
severity first, then fix the ones I approve. Add the Dockerfile and backup notes.
Done when: the acceptance test in PRD section 6 passes end to end.
```
