# VyaparMind AI: Backend PRD (v1)

## 1. Product
A multi-tenant backend for Indian wholesalers, distributors and small traders. It records customers, suppliers, invoices, payments and expenses, and shows what is owed, what is due and what cash is likely to be available.

**Tagline:** Your business. Your numbers. Your intelligent assistant.

**Principles:** accuracy before AI, explainable figures, strict business isolation, human approval for consequential actions. The product complements accounting software and accountants; it does not replace them.

## 2. Scope
**In v1:** REST API only, built with Spring Boot and MySQL.

**Not in v1:** React frontend, the Python AI service itself (only its interface and a stub), AI assistant, ML forecasting, anomaly detection, payment gateway, SMS/WhatsApp, subscriptions, platform admin console, custom roles, inventory and warehouses, supplier quotations, credit/debit notes, GST filing.

## 3. Roles
| Area | OWNER | ADMIN | ACCOUNTANT | EMPLOYEE |
|---|---|---|---|---|
| Business settings | full | read | read | none |
| Members and roles | full | manage, except owners | none | none |
| Customers, suppliers, products | full | full | full | read, create, update |
| Invoices: create, edit draft | yes | yes | yes | yes |
| Invoices: approve, cancel | yes | yes | yes | no |
| Payments: record, reverse | yes | yes | yes | no |
| Expenses | full | full | full | none |
| Dashboard, cash flow, export | yes | yes | yes | none |
| Audit log | yes | yes | no | no |

A business must always keep at least one active OWNER. A user can belong to several businesses with a different role in each.

## 4. Functional requirements

### FR1 Accounts
Register, verify email, log in, log out, refresh token, forgot/reset/change password, profile, list and revoke sessions, temporary lockout after repeated failed logins.

### FR2 Business and membership
Create a business (creator becomes OWNER), update details, invite by email, accept invite, change role, remove member. GSTIN is optional. Financial year starts in April by default.

### FR3 Customers, suppliers, products
Create, view, update, archive (never hard-delete referenced records), search, filter, paginate. CSV import with preview, per-row errors and confirm. CSV export.

### FR4 Invoices
- Types: SALES (needs a customer) and PURCHASE (needs a supplier).
- Items keep a snapshot of description, unit, quantity, unit price, discount and tax rate.
- The server calculates all totals. Client totals are ignored. Tax rates are configurable, never hardcoded.
- Lifecycle: DRAFT → APPROVED → CANCELLED. DRAFT → PENDING_REVIEW → APPROVED for AI-extracted invoices.
- Only drafts and pending invoices can be edited. An invoice with active payments cannot be cancelled.
- Duplicate check: same business, party and invoice number is rejected.
- Payment status (UNPAID, PARTIALLY_PAID, PAID) and the overdue flag are **calculated**, not stored.

### FR5 Payments
- RECEIVED (from a customer) and MADE (to a supplier). Methods: cash, bank transfer, UPI, cheque, other.
- One payment can cover many invoices and one invoice can take many payments.
- Unallocated amounts are kept as advances and can be allocated later.
- Allocation cannot exceed the payment's free amount or the invoice's outstanding amount.
- Payments are never edited or deleted; a mistake is reversed with a reason.
- Retried requests must not create a second payment.

### FR6 Receivables and payables
Totals, party-wise and invoice-wise balances, upcoming and overdue lists, aging: not due, 1–30, 31–60, 61–90, 90+ days.

### FR7 Expenses
Categories, record, update, void, receipt attachment, filters, monthly and category summaries. An expense counts as paid on its expense date.

### FR8 Dashboard
Cash balance, sales, purchases, expenses, receivables, payables, overdue and upcoming amounts. Every figure states its period or "as of" date and links to source records.

### FR9 Cash flow
- Starting point: the latest cash balance entered by the user, plus later payments and expenses.
- Forecast up to 90 days from open invoices and user-entered planned inflows and outflows.
- Three scenarios (defaults, configurable):

| Scenario | Customer collection date | Outflows |
|---|---|---|
| Optimistic | due date | as recorded |
| Expected | due date + customer's average delay | as recorded |
| Stress | expected date + 30 days | planned expenses +10% |

- Average delay needs at least 3 paid invoices, otherwise 0. A date already past moves to today + 7 days.
- Purchase affordability: given amount and date, return closing and lowest balance per scenario, assumptions and source records. The result is an estimate, never a guarantee.
- If no cash balance has been entered, say so; do not assume zero.

### FR10 Invoice documents (AI interface)
Upload PDF/JPG/PNG (max 10 MB), create a job (QUEUED → PROCESSING → NEEDS_REVIEW → COMPLETED or FAILED), store candidate fields with confidence scores, let a user correct and approve. AI output never creates an approved invoice. Retries never create duplicates.

### FR11 Audit and notifications
Audit logins, membership, master data, invoice, payment, expense, document and settings changes. In-app notifications and email for invites, verification and password reset.

## 5. Non-functional
- Money uses exact decimals; currency is INR in v1.
- List APIs are paginated (default 20, max 100).
- Target: p95 under 500 ms for list and dashboard APIs with 50,000 invoices per business.
- Timestamps in UTC; business dates in Asia/Kolkata.

## 6. Acceptance test
Register → create business → add customer → create a ₹50,000 invoice → approve → record ₹20,000, then ₹10,000 → outstanding is ₹20,000 → dashboard agrees → a user from another business gets 404 for every one of these records.

## 7. Open questions
1. Opening balances: v1 assumes old unpaid bills are entered as invoices.
2. Are sales returns and credit notes needed for the first pilot?
3. Is GST split (CGST/SGST/IGST) needed, or a single tax amount per line? v1 assumes one rate per line.
