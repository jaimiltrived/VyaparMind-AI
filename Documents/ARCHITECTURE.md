# VyaparMind AI: Backend Architecture

## 1. Stack
| Concern | Choice |
|---|---|
| Language | Java 17.0.14 |
| Framework | Spring Boot 4.2.x (MVC, Security, Data JPA, Validation, Actuator) |
| Build | Maven with wrapper |
| Database | MySQL 8.4 LTS, Flyway migrations, `ddl-auto=validate` |
| Docs | springdoc-openapi (a release compatible with Boot 4) |
| Logging | SLF4J (Logback with JSON logs and `traceId` MDC) |
| Tests | JUnit 5, Mockito, Testcontainers (real MySQL), ArchUnit |
| Local | Docker Compose: MySQL, Mailpit |

## 2. Style
Modular monolith. One deployable, packaged by feature under `com.vyaparmind`:

`config, common, security, auth, business, customer, supplier, product, invoice, payment, expense, document, cashflow, dashboard, notification, audit`

Each module: `api/` (controllers, DTOs), `domain/` (entities, rules), `service/`, `repository/`.

Rules:
- Controller → service → repository. No logic in controllers.
- A module calls another only through its public service interface, never its repository.
- `dashboard` and `cashflow` are read-only over other modules.
- Entities never leave the service layer. Use MapStruct for DTO mapping.
- Service methods use `@Transactional` with explicit `Isolation` and `Propagation` when needed (`readOnly = true` for reads, `REQUIRED`/`REQUIRES_NEW` and `READ_COMMITTED`/`REPEATABLE_READ` for writes).

## 3. Request security and tenancy
1. The access token (JWT, 15 min) identifies the **user only**.
2. Business-scoped requests send `X-Business-Id`.
3. A filter loads the active membership. None → 403.
4. It builds a request-scoped `TenantContext(userId, businessId, role, permissions)`.
5. Methods check permissions with `@PreAuthorize("hasAuthority('INVOICE_APPROVE')")`.
6. Every repository query takes `businessId`: `findByIdAndBusinessId`. Plain `findById` on business data is forbidden (ArchUnit test).
7. Another business's record returns 404.

The database enforces it too: parents have `UNIQUE(business_id, id)` and children use composite foreign keys, for example `(business_id, customer_id) → customers(business_id, id)`. A cross-business link cannot be stored.

Background jobs store `business_id` and set the context explicitly.

**Tokens:** refresh tokens are random, stored only as hashes, sent in an HttpOnly, Secure, SameSite=Strict cookie, and rotated on each use. Reuse of an old token revokes the whole session. Refresh and logout also check the `Origin` header. Passwords use Argon2id.

## 4. Data model
All tables: `id BIGINT`, `created_at`, `updated_at`. Business tables also: `business_id NOT NULL`. Money: `DECIMAL(19,4)`. Quantity: `DECIMAL(19,3)`. Enums: `VARCHAR`.

| Table | Key columns | Constraints and indexes |
|---|---|---|
| users | email, password_hash, status | UQ email |
| refresh_tokens | user_id, token_hash, family_id, expires_at, revoked_at | UQ token_hash |
| user_action_tokens | user_id, type, token_hash, expires_at, used_at | UQ token_hash |
| businesses | name, type, gstin, currency, fy_start_month, status | |
| business_memberships | business_id, user_id, role, status | UQ(business_id, user_id) |
| invitations | business_id, email, role, token_hash, expires_at | UQ token_hash |
| customers / suppliers | name, phone, email, gstin, credit_days, status, version | IDX(business_id, name) |
| products | name, sku, unit, sale_price, purchase_price, tax_rate | UQ(business_id, sku) |
| invoices | type, number, customer_id, supplier_id, invoice_date, due_date, subtotal, discount, tax, charges, total, status, approved_by, approved_at, version | CHECK one party matching type; IDX(business_id, type, status, due_date) |
| invoice_items | invoice_id, product_id, description, qty, unit, unit_price, discount, tax_rate, line_total | CHECK qty > 0 |
| payments | direction, customer_id, supplier_id, amount, paid_on, method, txn_ref, status, reversed_at, reversal_reason | CHECK amount > 0; IDX(business_id, paid_on) |
| payment_allocations | payment_id, invoice_id, amount | UQ(payment_id, invoice_id); CHECK amount > 0 |
| expense_categories | name | UQ(business_id, name) |
| expenses | category_id, supplier_id, amount, expense_date, method, status | IDX(business_id, expense_date) |
| cash_balance_snapshots | as_of_date, amount | UQ(business_id, as_of_date) |
| planned_cash_items | direction, amount, due_date, description, status | IDX(business_id, due_date) |
| documents | storage_key, mime, size, sha256, invoice_id, expense_id | IDX(business_id, sha256) |
| ai_jobs | document_id, status, attempts, result_json, error | IDX(status, created_at) |
| import_jobs | type, status, preview_json | |
| idempotency_keys | user_id, idem_key, request_hash, response_status, response_body | UQ(business_id, idem_key) |
| notifications | user_id, type, payload_json, read_at | |
| audit_events | user_id, action, entity_type, entity_id, changes_json | append-only; business_id nullable for auth events |

Invoice number uniqueness: sales `UQ(business_id, type, number)`; purchases `UQ(business_id, supplier_id, number)`. Use generated columns so each rule applies only to its type. Cancelled invoices keep their number.

## 5. Financial rules
- Use `BigDecimal` only. Round each line to 2 places with `HALF_UP`.
- `line_total = (qty × unit_price − discount) × (1 + tax_rate/100)`
- `total = sum(line totals) + charges − invoice discount`. The invoice discount applies after tax. Confirm this with an accountant before the pilot.
- `outstanding = total − sum(allocations of non-reversed payments)`
- `overdue = APPROVED and outstanding > 0 and due_date < today`

**Record or allocate a payment** (one transaction, `@Transactional(isolation = Isolation.READ_COMMITTED, propagation = Propagation.REQUIRED)`):
1. Insert the idempotency key. Same key and body → return the stored response. Same key, different body → 409.
2. Lock the payment (if existing), then the invoices with `SELECT ... FOR UPDATE` in ascending id order.
3. Check same business, same party, APPROVED, direction matches type (RECEIVED ↔ SALES, MADE ↔ PURCHASE).
4. Check each amount against outstanding and the payment's free amount.
5. Save payment, allocations and audit event. Commit.

**Reversal:** lock, set status REVERSED, audit. Allocations stay for history but no longer count.

**Cancellation:** lock the invoice first, then confirm it has no active allocations.

## 6. Cash
`current cash = latest snapshot + received − made − expenses`, counting records dated after the snapshot date. An expense paid to a supplier must not also be entered as a purchase payment.

The forecast is a pure Java class: inputs in, daily balances out, no database access, so it can be unit tested exhaustively.

## 7. Documents and AI boundary
```java
public interface InvoiceExtractor {
    ExtractionResult extract(ExtractionRequest request);
}
```
- v1 ships `StubInvoiceExtractor`. A later `HttpInvoiceExtractor` calls FastAPI with timeouts and limited retries.
- A scheduled worker claims jobs with `FOR UPDATE SKIP LOCKED`; stuck jobs are re-queued up to 3 attempts.
- Files go through a `FileStorage` interface (local disk now, S3 later) under `business/{id}/` with generated names. Check file content, not just the extension.
- The result is validated before use. Approval creates at most one invoice per job.

## 8. API
Base `/api/v1`. Errors use RFC 9457 `ProblemDetail` with `code` and `traceId`. Success returns the resource; lists return `{items, page, size, totalItems}`.

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/{register,verify-email,login,refresh,logout,forgot-password,reset-password,change-password}`, `GET,PATCH /auth/me`, `GET,DELETE /auth/sessions` |
| Business | `/businesses`, `/businesses/{id}`, `/businesses/{id}/members`, `/invitations/accept` |
| Master data | `/customers`, `/suppliers`, `/products` (CRUD, archive); `/imports`, `/exports` |
| Invoices | `/invoices`, `/invoices/{id}`, `/invoices/{id}/{submit,approve,cancel}`, `/invoices/{id}/payments` |
| Payments | `/payments`, `/payments/{id}/allocations`, `/payments/{id}/reverse` |
| Expenses | `/expense-categories`, `/expenses`, `/expenses/{id}/void` |
| Documents | `POST /documents`, `GET /documents/{id}`, `GET /ai-jobs/{id}`, `POST /ai-jobs/{id}/approve` |
| Finance | `/receivables`, `/payables`, `/dashboard/summary`, `/cashflow/balances`, `/cashflow/planned-items`, `/cashflow/forecast`, `/cashflow/affordability` |
| Other | `/audit-events`, `/notifications` |

For `/businesses/{id}/...` the path id is checked against membership. `Idempotency-Key` is required on payment creation, allocation and reversal.

## 9. Operations
Profiles `dev`, `test`, `prod`; secrets from environment variables; CORS allowlist; rate limits on auth endpoints; SLF4J (Logback) JSON logs with a trace id; Actuator health only is public; multi-stage Dockerfile; CI runs build and tests; database and file backups with a tested restore.