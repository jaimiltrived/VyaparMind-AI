# VyaparMind AI: API Specification

Part A is the public Spring Boot API. Part B is the internal API that Spring Boot calls on the Python service. Items marked **[Later]** are outside v1.

## Conventions
- Public base: `/api/v1`. JSON, UTF-8.
- Auth: `Authorization: Bearer <accessToken>`, except where marked **public**.
- Business APIs also need `X-Business-Id: 12`.
- Money is a number with 2 decimals (INR). Dates are `YYYY-MM-DD`, timestamps ISO-8601 UTC.
- `Idempotency-Key: <uuid>` is required where marked **[IK]**.
- Lists accept `?page=0&size=20&sort=createdAt,desc` and return:
```json
{"items": [], "page": 0, "size": 20, "totalItems": 0}
```
- Errors (`application/problem+json`):
```json
{"type":"about:blank","title":"Validation failed","status":400,"code":"VALIDATION_ERROR",
 "traceId":"b7f1c2","errors":[{"field":"email","message":"must be a valid email"}]}
```
| Status | Codes |
|---|---|
| 400 | VALIDATION_ERROR, INVALID_TOKEN |
| 401 | UNAUTHENTICATED, BAD_CREDENTIALS |
| 403 | FORBIDDEN, NOT_A_MEMBER, EMAIL_NOT_VERIFIED |
| 404 | NOT_FOUND (also for another business's record) |
| 409 | DUPLICATE, INVALID_STATE, STALE_VERSION, IDEMPOTENCY_CONFLICT |
| 422 | OVER_ALLOCATION, PARTY_MISMATCH, NO_CASH_BALANCE |
| 423 / 429 | ACCOUNT_LOCKED / RATE_LIMITED |
| 503 | AI_UNAVAILABLE |

`204` means success with no body.

---

# Part A: Spring Boot public API

## A1. Auth

**POST /auth/register** (public) → 201
```json
{"name":"Ravi Patel","email":"ravi@example.com","password":"S3cure!pass99"}
```
```json
{"id":1,"name":"Ravi Patel","email":"ravi@example.com","status":"PENDING_VERIFICATION"}
```

**POST /auth/verify-email** (public) → 204
```json
{"token":"<emailed token>"}
```

**POST /auth/login** (public) → 200, sets the refresh cookie
```json
{"email":"ravi@example.com","password":"S3cure!pass99"}
```
```json
{"accessToken":"<jwt>","expiresIn":900,"user":{"id":1,"name":"Ravi Patel"}}
```

**POST /auth/refresh** (refresh cookie) → 200, rotates the cookie. No body.
```json
{"accessToken":"<jwt>","expiresIn":900}
```

**POST /auth/logout** (refresh cookie) → 204. No body.

**POST /auth/forgot-password** (public) → 204, even if the email is unknown
```json
{"email":"ravi@example.com"}
```

**POST /auth/reset-password** (public) → 204
```json
{"token":"<emailed token>","newPassword":"N3w!passw0rd"}
```

**POST /auth/change-password** → 204
```json
{"currentPassword":"S3cure!pass99","newPassword":"N3w!passw0rd"}
```

**GET /auth/me** → 200
```json
{"id":1,"name":"Ravi Patel","email":"ravi@example.com",
 "businesses":[{"businessId":12,"name":"Patel Traders","role":"BUSINESS_OWNER"}]}
```

**PATCH /auth/me** → 200, same shape as GET
```json
{"name":"Ravi K Patel"}
```

**GET /auth/sessions** → 200
```json
[{"id":"f3a9","userAgent":"Chrome on Windows","lastUsedAt":"2027-01-01T08:00:00Z","current":true}]
```

**DELETE /auth/sessions/{sessionId}** → 204

## A2. Business and members

**POST /businesses** → 201
```json
{"name":"Patel Traders","type":"WHOLESALE","email":"accounts@example.com","phone":"9800000000",
 "address":"Ring Road","state":"Gujarat","country":"IN","currency":"INR","gstin":null,"fyStartMonth":4}
```
```json
{"id":12,"name":"Patel Traders","role":"BUSINESS_OWNER","status":"ACTIVE","createdAt":"2027-01-01T08:00:00Z"}
```

**GET /businesses** → 200
```json
[{"id":12,"name":"Patel Traders","role":"BUSINESS_OWNER","status":"ACTIVE"}]
```

**GET /businesses/{id}** → 200: all fields of the create request plus `id`, `status`, `version`.

**PUT /businesses/{id}** → 200: create request plus `"version":0`; returns the GET shape.

**GET /businesses/{id}/members** → 200
```json
[{"id":5,"userId":1,"name":"Ravi Patel","role":"BUSINESS_OWNER","status":"ACTIVE"}]
```

**POST /businesses/{id}/members** (invite) → 201
```json
{"email":"meera@example.com","role":"ACCOUNTANT"}
```
```json
{"invitationId":9,"email":"meera@example.com","role":"ACCOUNTANT","expiresAt":"2027-01-08T08:00:00Z"}
```

**POST /invitations/accept** → 200
```json
{"token":"<emailed token>"}
```
```json
{"businessId":12,"role":"ACCOUNTANT"}
```

**PATCH /businesses/{id}/members/{memberId}** → 200
```json
{"role":"BUSINESS_ADMIN"}
```
```json
{"id":6,"userId":2,"name":"Meera Shah","role":"BUSINESS_ADMIN","status":"ACTIVE"}
```

**DELETE /businesses/{id}/members/{memberId}** → 204 (409 for the last owner)

## A3. Customers, suppliers, products

**POST /customers** → 201
```json
{"name":"Shree Hardware","email":"shree@example.com","phone":"9811111111","address":"GIDC","city":"Rajkot",
 "state":"Gujarat","gstin":null,"customerType":"RETAILER","creditDays":30,"notes":""}
```
```json
{"id":101,"name":"Shree Hardware","email":"shree@example.com","phone":"9811111111","address":"GIDC",
 "city":"Rajkot","state":"Gujarat","gstin":null,"customerType":"RETAILER","creditDays":30,"notes":"",
 "status":"ACTIVE","version":0,"createdAt":"2027-01-01T08:00:00Z"}
```

**GET /customers**`?q=shree&status=ACTIVE` → 200: list of the customer object.

**GET /customers/{id}** → 200: customer object plus
```json
{"summary":{"invoiceCount":4,"invoiced":212400.00,"received":150000.00,"outstanding":62400.00,
 "overdue":12400.00,"lastPaymentDate":"2026-12-20","avgDelayDays":6}}
```

**PUT /customers/{id}** → 200: create request plus `"version":0`.

**DELETE /customers/{id}** → 204 (archives)

**Suppliers:** `POST, GET, GET /{id}, PUT, DELETE /suppliers` work the same way. `customerType` becomes `category`; summary fields are `billed`, `paid`, `outstanding`, `overdue`.
```json
{"name":"Gujarat Steel Supply","phone":"9822222222","gstin":null,"category":"RAW_MATERIAL","creditDays":45}
```
```json
{"id":201,"name":"Gujarat Steel Supply","phone":"9822222222","gstin":null,"category":"RAW_MATERIAL",
 "creditDays":45,"status":"ACTIVE","version":0}
```

**POST /products** → 201
```json
{"name":"Bearing 6204","sku":"BRG-6204","category":"Bearings","unit":"PCS",
 "salePrice":450.00,"purchasePrice":360.00,"taxRate":18.00}
```
```json
{"id":301,"name":"Bearing 6204","sku":"BRG-6204","category":"Bearings","unit":"PCS",
 "salePrice":450.00,"purchasePrice":360.00,"taxRate":18.00,"status":"ACTIVE","version":0}
```
**GET /products**, **GET /products/{id}** return that object; **PUT** takes the request plus `version`; **DELETE** → 204.

## A4. Import and export

**POST /imports** (multipart: `file`, `type=CUSTOMER|SUPPLIER|PRODUCT|EXPENSE`) → 201
```json
{"id":7,"status":"UPLOADED","columns":["Name","Mobile"],"suggestedMapping":{"Name":"name","Mobile":"phone"}}
```
**POST /imports/{id}/preview** → 200
```json
{"mapping":{"Name":"name","Mobile":"phone"}}
```
```json
{"id":7,"status":"PREVIEWED","validRows":48,"invalidRows":[{"row":5,"errors":["phone is invalid"]}]}
```
**POST /imports/{id}/confirm** → 200
```json
{"skipInvalid":true}
```
```json
{"id":7,"status":"COMPLETED","imported":48,"skipped":2}
```
**GET /exports/{type}**`?format=csv` → 200 file (`text/csv`). Types: customers, suppliers, products, invoices, payments, expenses, receivables, payables.

## A5. Invoices

**POST /invoices** → 201 (totals are ignored if sent)
```json
{"type":"SALES","number":"INV-001","customerId":101,"supplierId":null,"invoiceDate":"2027-01-01",
 "dueDate":"2027-01-31","discount":0,"charges":0,"notes":"",
 "items":[{"productId":301,"description":"Bearing 6204","unit":"PCS","qty":100,"unitPrice":450.00,"discount":0,"taxRate":18}]}
```
```json
{"id":501,"type":"SALES","number":"INV-001","customerId":101,"supplierId":null,"invoiceDate":"2027-01-01",
 "dueDate":"2027-01-31","subtotal":45000.00,"discount":0.00,"tax":8100.00,"charges":0.00,"total":53100.00,
 "status":"DRAFT","paymentStatus":"UNPAID","overdue":false,"outstanding":53100.00,"notes":"","version":0,
 "items":[{"id":1,"productId":301,"description":"Bearing 6204","unit":"PCS","qty":100,"unitPrice":450.00,"discount":0.00,"taxRate":18.00,"lineTotal":53100.00}]}
```

**GET /invoices**`?type=SALES&status=APPROVED&paymentStatus=UNPAID&overdue=true&from=&to=&partyId=&q=` → 200: list of invoice objects without `items`.

**GET /invoices/{id}** → 200: invoice object. **PUT /invoices/{id}** → 200: create request plus `version` (draft or pending only).

**POST /invoices/{id}/submit**, **/approve** → 200
```json
{"version":0}
```
```json
{"id":501,"status":"APPROVED","approvedBy":1,"approvedAt":"2027-01-01T09:00:00Z","version":1}
```
`submit` returns `"status":"PENDING_REVIEW"` without approval fields.

**POST /invoices/{id}/cancel** → 200
```json
{"version":1,"reason":"Entered twice"}
```
```json
{"id":501,"status":"CANCELLED","version":2}
```

**GET /invoices/{id}/payments** → 200
```json
[{"paymentId":801,"paidOn":"2027-01-10","amount":20000.00,"method":"UPI","status":"ACTIVE"}]
```
**GET /invoices/{id}/pdf** → 200 file (`application/pdf`)

## A6. Payments

**POST /payments** [IK] → 201
```json
{"direction":"RECEIVED","customerId":101,"supplierId":null,"amount":20000.00,"paidOn":"2027-01-10",
 "method":"UPI","txnRef":"UPI12345","notes":"","allocations":[{"invoiceId":501,"amount":20000.00}]}
```
```json
{"id":801,"direction":"RECEIVED","customerId":101,"supplierId":null,"amount":20000.00,"unallocated":0.00,
 "paidOn":"2027-01-10","method":"UPI","txnRef":"UPI12345","status":"ACTIVE",
 "allocations":[{"invoiceId":501,"amount":20000.00,"invoiceOutstanding":33100.00}]}
```
**GET /payments**`?direction=&partyId=&from=&to=` → list. **GET /payments/{id}** → payment object.

**POST /payments/{id}/allocations** [IK] → 200: returns the payment object.
```json
{"allocations":[{"invoiceId":502,"amount":5000.00}]}
```
**POST /payments/{id}/reverse** [IK] → 200
```json
{"reason":"Cheque bounced"}
```
```json
{"id":801,"status":"REVERSED","reversedAt":"2027-01-12T10:00:00Z","reversalReason":"Cheque bounced"}
```

## A7. Expenses

**POST /expense-categories** → 201
```json
{"name":"Transport"}
```
```json
{"id":3,"name":"Transport"}
```
**GET /expense-categories** → `[{"id":3,"name":"Transport"}]`

**POST /expenses** → 201
```json
{"categoryId":3,"description":"Delivery charges","amount":2500.00,"expenseDate":"2027-01-05",
 "method":"CASH","supplierId":null,"notes":""}
```
```json
{"id":901,"categoryId":3,"description":"Delivery charges","amount":2500.00,"expenseDate":"2027-01-05",
 "method":"CASH","supplierId":null,"notes":"","status":"ACTIVE","receiptDocumentId":null,"version":0}
```
**GET /expenses**`?categoryId=&from=&to=` → list. **GET /expenses/{id}** → expense object. **PUT /expenses/{id}** → request plus `version`.

**POST /expenses/{id}/void** → 200
```json
{"reason":"Wrong entry"}
```
```json
{"id":901,"status":"VOID"}
```
**POST /expenses/{id}/receipt** (multipart `file`) → 201
```json
{"documentId":611}
```
**GET /expenses/summary**`?from=2027-01-01&to=2027-01-31` → 200
```json
{"from":"2027-01-01","to":"2027-01-31","total":62500.00,"byCategory":[{"categoryId":3,"name":"Transport","amount":2500.00}]}
```

## A8. Documents and AI extraction

**POST /documents** (multipart: `file`, `invoiceType=PURCHASE`) → 202
```json
{"documentId":601,"jobId":701,"status":"QUEUED"}
```
**GET /documents/{id}** → 200 original file. 

**GET /ai-jobs/{jobId}** → 200
```json
{"id":701,"documentId":601,"status":"NEEDS_REVIEW","attempts":1,
 "result":{"fields":{"number":{"value":"GS/221","confidence":0.97},"supplierName":{"value":"Gujarat Steel Supply","confidence":0.91},
 "invoiceDate":{"value":"2026-12-28","confidence":0.62},"total":{"value":42480.00,"confidence":0.95}},
 "items":[{"description":"Steel rod","qty":100,"unitPrice":360.00,"taxRate":18,"confidence":0.88}],
 "warnings":["Low confidence: invoiceDate"]},"error":null}
```
**POST /ai-jobs/{jobId}/retry** → 202 (FAILED jobs only)
```json
{"id":701,"status":"QUEUED"}
```
**POST /ai-jobs/{jobId}/approve** → 201. Body is the corrected invoice (same as POST /invoices). Needs approve permission.
```json
{"jobId":701,"status":"COMPLETED","invoiceId":502,"invoiceStatus":"APPROVED"}
```

## A9. Finance and dashboard

**GET /receivables**`?asOf=2027-01-01` → 200 (**/payables** has the same shape for suppliers)
```json
{"asOf":"2027-01-01","total":180000.00,"overdue":45000.00,
 "aging":{"notDue":135000.00,"d1_30":30000.00,"d31_60":15000.00,"d61_90":0.00,"d90plus":0.00},
 "parties":[{"partyId":101,"name":"Shree Hardware","outstanding":62400.00,"overdue":12400.00}]}
```
**GET /dashboard/summary**`?from=2027-01-01&to=2027-01-31` → 200
```json
{"from":"2027-01-01","to":"2027-01-31","asOf":"2027-01-31","cashBalance":320000.00,"sales":450000.00,
 "purchases":300000.00,"expenses":62500.00,"receivables":180000.00,"payables":90000.00,
 "overdueReceivables":45000.00,"upcomingPayables":60000.00}
```
**POST /cashflow/balances** → 201
```json
{"asOfDate":"2027-01-01","amount":320000.00}
```
```json
{"id":1,"asOfDate":"2027-01-01","amount":320000.00}
```
**GET /cashflow/balances** → list of that object.

**POST /cashflow/planned-items** → 201
```json
{"direction":"OUT","amount":60000.00,"dueDate":"2027-01-15","description":"Rent and salaries"}
```
```json
{"id":4,"direction":"OUT","amount":60000.00,"dueDate":"2027-01-15","description":"Rent and salaries","status":"PLANNED"}
```
**GET /cashflow/planned-items** → list. **PUT /cashflow/planned-items/{id}** → same request, returns object. **DELETE** → 204.

**GET /cashflow/forecast**`?days=30&scenario=EXPECTED` → 200
```json
{"scenario":"EXPECTED","openingCash":320000.00,"inflows":180000.00,"outflows":150000.00,"closingCash":350000.00,
 "lowestBalance":{"date":"2027-01-15","amount":260000.00},
 "daily":[{"date":"2027-01-02","in":0.00,"out":0.00,"balance":320000.00}],
 "assumptions":["Customer average delay applied"],"sources":[{"type":"INVOICE","id":501}]}
```
**POST /cashflow/affordability** → 200
```json
{"amount":200000.00,"date":"2027-01-20","days":30}
```
```json
{"scenarios":[{"name":"OPTIMISTIC","closingCash":200000.00,"lowestBalance":170000.00},
 {"name":"EXPECTED","closingCash":150000.00,"lowestBalance":120000.00},
 {"name":"STRESS","closingCash":44000.00,"lowestBalance":44000.00}],
 "assumptions":["Estimate only, not a guarantee"],"sources":[{"type":"PLANNED_ITEM","id":4}]}
```

## A10. Audit and notifications

**GET /audit-events**`?entityType=INVOICE&from=&to=` → list of
```json
{"id":1001,"userId":1,"action":"INVOICE_APPROVED","entityType":"INVOICE","entityId":501,"at":"2027-01-01T09:00:00Z"}
```
**GET /notifications**`?unread=true` → list of
```json
{"id":55,"type":"AI_JOB_READY","message":"Invoice ready for review","read":false,"createdAt":"2027-01-01T08:05:00Z"}
```
**POST /notifications/{id}/read** → 204

## A11. AI features [Later]

**POST /assistant/query** → 200
```json
{"question":"Which customers are overdue?"}
```
```json
{"answer":"Shree Hardware has ₹12,400 overdue.","intent":"OVERDUE_CUSTOMERS","period":{"asOf":"2027-01-01"},
 "records":[{"type":"INVOICE","id":480}],"limitations":[]}
```
**GET /insights**`?status=OPEN` → list of
```json
{"id":31,"category":"UNUSUAL_EXPENSE","severity":"MEDIUM","explanation":"Transport is well above its usual level",
 "recordType":"EXPENSE","recordId":901,"status":"OPEN","detectedAt":"2027-01-06T00:00:00Z"}
```
**PATCH /insights/{id}** → 200, returns the insight.
```json
{"status":"DISMISSED","note":"Festival season"}
```

---

# Part B: Spring Boot → Python (internal)

- Base: `http://ai-service:8000/internal/v1`, private network only.
- Headers: `X-Internal-Token: <secret>`, `X-Request-Id: <traceId>`.
- Python never calls MySQL and never writes business records.
- Spring sends only authorised, minimum data, then validates every response.
- Timeouts: extraction 60 s, others 20 s. Retry only timeouts and 502/503/504, at most twice.
- Errors: `{"code":"UNREADABLE_DOCUMENT","message":"No text found","retryable":false}` (400, 401, 422, 503).

**GET /health** → `{"status":"UP"}`

**POST /extraction/invoice** (multipart: `file`, `metadata`). Called by the job worker for A8.
```json
{"jobId":701,"invoiceType":"PURCHASE","currency":"INR"}
```
```json
{"jobId":701,"modelVersion":"extract-1.0",
 "fields":{"number":{"value":"GS/221","confidence":0.97},"supplierName":{"value":"Gujarat Steel Supply","confidence":0.91},
 "invoiceDate":{"value":"2026-12-28","confidence":0.62},"dueDate":{"value":null,"confidence":0},
 "subtotal":{"value":36000.00,"confidence":0.94},"tax":{"value":6480.00,"confidence":0.93},"total":{"value":42480.00,"confidence":0.95}},
 "items":[{"description":"Steel rod","qty":100,"unitPrice":360.00,"taxRate":18,"confidence":0.88}],
 "warnings":["Low confidence: invoiceDate"]}
```

**POST /forecast/cashflow** [Later]. Improves collection and expense estimates; v1 uses Java rules.
```json
{"horizonDays":30,"history":[{"date":"2026-12-01","inflow":12000.00,"outflow":8000.00}]}
```
```json
{"modelVersion":"forecast-1.0","sufficientData":true,
 "predictions":[{"date":"2027-01-02","inflow":9000.00,"outflow":5000.00,"inflowLow":4000.00,"inflowHigh":14000.00}]}
```

**POST /anomalies/detect** [Later]
```json
{"records":[{"type":"EXPENSE","id":901,"category":"Transport","amount":25000.00,"date":"2027-01-05"}],
 "baseline":[{"category":"Transport","mean":3000.00,"stdDev":900.00,"samples":24}]}
```
```json
{"modelVersion":"anomaly-1.0","anomalies":[{"type":"EXPENSE","id":901,"severity":"HIGH","score":0.94,"reason":"Far above usual amount"}]}
```

**POST /assistant/classify** [Later]. Step 1: understand the question.
```json
{"question":"Which customers are overdue?","today":"2027-01-01","allowedIntents":["OVERDUE_CUSTOMERS","SALES_TOTAL"]}
```
```json
{"intent":"OVERDUE_CUSTOMERS","parameters":{},"confidence":0.96}
```
**POST /assistant/explain** [Later]. Step 2: Spring runs its own query, then Python words the result.
```json
{"question":"Which customers are overdue?","facts":[{"customer":"Shree Hardware","overdue":12400.00,"invoiceIds":[480]}]}
```
```json
{"answer":"Shree Hardware has ₹12,400 overdue.","usedInvoiceIds":[480],"limitations":[]}
```
