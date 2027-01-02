# Service Layer Security, Threat, Risk & Quality Report

**Scope:** `src/main/java/com/example/VyaparMind/Service/` (23 files)  
**Date:** 2027-01-02  
**SonarQube Status:** `sonar analyze agentic` could not run remotely because this repository is not yet linked to a SonarQube project (`sonar link <projectKey>`). The only project currently on your SonarQube account is `jaysantoki123_e-commerce`. All findings below are from a direct static code & security audit of every implementation file in `Service/`.

---

## Executive Summary

| Severity | Count | Key Themes |
|---|---|---|
| 🔴 High | 2 | Missing login brute-force lockout/rate limiting; unauthenticated role selection on `/register` |
| 🟠 Medium | 4 | CSV formula injection on export; PII in logs & sync SMTP inside DB transactions; unbounded export/import memory & N+1 SKU checks; JWT `iss` validation |
| 🟡 Low | 2 | Multiple active OTPs per user; missing scheduled token cleanup |
| 🔵 Code Quality | 5 | God-service size (`AuthServiceImpl`), duplicated `trimToNull`, nested `if` (`S1066`), empty switch branch (`S108`), manual entity mapping |

---

## 1. Security Threats & Risks

### 1. 🔴 [HIGH] No Brute-Force Lockout or Rate Limiting on Login
- **Location:** [AuthServiceImpl.java](file:///d:/VyaparMind-AI/src/main/java/com/example/VyaparMind/Service/AuthServiceImpl.java#L140-L163) (`login`)
- **Threat / Risk:** While `verifyOtp` enforces a 5-attempt limit and temporary lock (`lockedUntil`), `login()` has **no** failed-attempt counter or lockout after repeated invalid passwords (required by [PRD.md](file:///d:/VyaparMind-AI/Documents/PRD.md#L33) FR1 and [ARCHITECTURE.md](file:///d:/VyaparMind-AI/Documents/ARCHITECTURE.md#L127)). An attacker can run unlimited password-guessing / credential-stuffing attacks.
- **Remediation:**
  - Track `failedLoginAttempts` on `User`, reset to `0` on successful login, and set `lockedUntil` after 5 consecutive failures.
  - Add IP/account rate limiting on `/api/v1/auth/login`, `/forgot-password`, and `/register`.

### 2. 🟠 [HIGH] Public Registration Accepts Arbitrary `role`
- **Location:** [AuthServiceImpl.java](file:///d:/VyaparMind-AI/src/main/java/com/example/VyaparMind/Service/AuthServiceImpl.java#L83-L100) (`register`)
- **Threat / Risk:** `RegisterRequest.role` is accepted from unauthenticated callers and stored on `User.role`, which is also embedded in the JWT ([JwtService.java](file:///d:/VyaparMind-AI/src/main/java/com/example/VyaparMind/Service/JwtService.java#L44)) and `CustomUserDetails` (`ROLE_<role>`). Although business-scoped routes check `BusinessMembership`, any future user-level endpoint checking `hasRole(...)` would trust a self-assigned role.
- **Remediation:** Do not allow unauthenticated callers to elevate privileges on `/register` (or restrict `User.role` to a standard user role and keep `BUSINESS_OWNER` / `BUSINESS_ADMIN` / `ACCOUNTANT` / `EMPLOYEE` strictly in `business_memberships`).

### 3. 🟠 [MEDIUM] CSV Formula Injection (DDE / Spreadsheet Injection) in Exports
- **Location:** [ExportServiceImpl.java](file:///d:/VyaparMind-AI/src/main/java/com/example/VyaparMind/Service/ExportServiceImpl.java#L70-L105) (`writeCustomers`, `writeSuppliers`, `writeProducts`)
- **Threat / Risk:** User-supplied strings (`name`, `address`, `notes`, `email`, `category`) are written directly to CSV. If a value starts with `=`, `+`, `-`, `@`, `\t`, or `\r` (e.g. `=HYPERLINK(...)` or `=CMD|...`), spreadsheet apps like Excel or LibreOffice Calc will execute it as a formula when an admin opens the exported file.
- **Remediation:** Sanitize string cells in `ExportServiceImpl` by prefixing values starting with `=`, `+`, `-`, `@`, `\t`, or `\r` with a single quote (`'`).

### 4. 🟠 [MEDIUM] PII in Application Logs & Synchronous SMTP Inside DB Transactions
- **Locations:**
  - [AuthServiceImpl.java](file:///d:/VyaparMind-AI/src/main/java/com/example/VyaparMind/Service/AuthServiceImpl.java#L86) (logs `normalizedEmail` on duplicate registration)
  - [EmailServiceImpl.java](file:///d:/VyaparMind-AI/src/main/java/com/example/VyaparMind/Service/EmailServiceImpl.java#L49) (`log.info` logs `recipientEmail` on verification, OTP, and invitation emails)
  - [AuthServiceImpl.java](file:///d:/VyaparMind-AI/src/main/java/com/example/VyaparMind/Service/AuthServiceImpl.java#L113) & [BusinessServiceImpl.java](file:///d:/VyaparMind-AI/src/main/java/com/example/VyaparMind/Service/BusinessServiceImpl.java#L188)
- **Threat / Risk:**
  - Logging raw email addresses creates PII exposure in log aggregators.
  - Calling `JavaMailSender.send(...)` synchronously inside `@Transactional` holds database connections open during SMTP network I/O and rolls back valid registrations/invitations if SMTP temporarily blips.
- **Remediation:** Log `userId` / masked email instead of full addresses, and dispatch emails asynchronously via `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)` + `@Async`.

### 5. 🟠 [MEDIUM] Unbounded Memory & N+1 Queries in CSV Import / Export
- **Locations:**
  - [ExportServiceImpl.java](file:///d:/VyaparMind-AI/src/main/java/com/example/VyaparMind/Service/ExportServiceImpl.java#L72-L98): uses `Pageable.unpaged()` and buffers the entire CSV in a `StringWriter` (`byte[]`).
  - [ImportServiceImpl.java](file:///d:/VyaparMind-AI/src/main/java/com/example/VyaparMind/Service/ImportServiceImpl.java#L100-L150) & [ImportServiceImpl.java](file:///d:/VyaparMind-AI/src/main/java/com/example/VyaparMind/Service/ImportServiceImpl.java#L294): loads the full CSV into `@Lob` `rawCsv` without a row-count cap, and calls `productRepository.existsByBusinessIdAndSkuIgnoreCase(businessId, sku)` **inside the row loop** (N+1 DB queries during preview).
- **Remediation:** Stream exports with `StreamingResponseBody` + paged fetching; cap max CSV rows per import; batch-check existing SKUs with a single `findAllByBusinessIdAndSkuIn` query.

### 6. 🟠 [MEDIUM] Missing JWT `iss` Claim Validation & Plaintext Secret Fallback
- **Location:** [JwtService.java](file:///d:/VyaparMind-AI/src/main/java/com/example/VyaparMind/Service/JwtService.java#L27-L63)
- **Threat / Risk:** `init()` falls back to raw UTF-8 bytes if `jwtSecret` is not valid Base64, and `generateAccessToken` / `parseAndValidate` do not set or require an `iss` (issuer) claim.
- **Remediation:** Require valid Base64-encoded 256-bit+ secrets in non-dev profiles and enforce `.issuer("vyaparmind-api")` / `.requireIssuer("vyaparmind-api")`.

### 7. 🟡 [LOW] Multiple Active OTPs & Missing Token Retention Cleanup
- **Location:** [AuthServiceImpl.java](file:///d:/VyaparMind-AI/src/main/java/com/example/VyaparMind/Service/AuthServiceImpl.java#L204-L228)
- **Risk:** Repeated `forgotPassword` calls leave older unverified `PasswordResetOtp` records active until expiry, and expired rows in `refresh_tokens`, `user_action_tokens`, `password_reset_otps`, and `reset_password_tokens` are never purged.
- **Remediation:** Invalidate prior unverified OTPs when issuing a new one, and add a `@Scheduled` cleanup job for expired tokens.

---

## 2. SonarQube / Code Quality Findings

| File | Rule / Issue | Details |
|---|---|---|
| [AuthServiceImpl.java](file:///d:/VyaparMind-AI/src/main/java/com/example/VyaparMind/Service/AuthServiceImpl.java) | `java:S1448` / `S1200` (Class size & coupling) | 535 lines handling 9 distinct auth/profile/session/OTP flows with 10+ injected beans. Split into `RegistrationService`, `SessionService`, `PasswordResetService`, and `ProfileService`. |
| [AuthServiceImpl.java](file:///d:/VyaparMind-AI/src/main/java/com/example/VyaparMind/Service/AuthServiceImpl.java#L497-L499) | `java:S108` (Empty block) | `case ACTIVE -> { }` has no comment/statement. |
| [BusinessServiceImpl.java](file:///d:/VyaparMind-AI/src/main/java/com/example/VyaparMind/Service/BusinessServiceImpl.java#L343-L349) | Duplicated helper | Defines its own `trimToNull` instead of reusing `PaginationHelper.trimToNull`. |
| [BusinessServiceImpl.java](file:///d:/VyaparMind-AI/src/main/java/com/example/VyaparMind/Service/BusinessServiceImpl.java#L294-L301) | `java:S1066` (Collapsible `if`) | Nested `if (actorRole != Role.BUSINESS_OWNER) { if (...) }` can be merged into one condition. |
| [BusinessServiceImpl.java](file:///d:/VyaparMind-AI/src/main/java/com/example/VyaparMind/Service/BusinessServiceImpl.java#L100-L125) | Missing status guard | `updateBusiness` / `inviteMember` do not check if `business.getStatus() == BusinessStatus.ARCHIVED`. |
| [ImportServiceImpl.java](file:///d:/VyaparMind-AI/src/main/java/com/example/VyaparMind/Service/ImportServiceImpl.java#L247-L307) | `java:S3776` (Cognitive complexity) & N+1 | `validateRow` combines validation for 4 import types with per-row DB queries; extract per-type validator strategies. |
| [CustomerServiceImpl.java](file:///d:/VyaparMind-AI/src/main/java/com/example/VyaparMind/Service/CustomerServiceImpl.java) & [SupplierServiceImpl.java](file:///d:/VyaparMind-AI/src/main/java/com/example/VyaparMind/Service/SupplierServiceImpl.java) | Manual field copying | Both manually copy fields on create/update; can use MapStruct `@MappingTarget` methods in `CustomerMapper` / `SupplierMapper`. |

---

## 3. Recommended Next Steps
1. **Link SonarQube (optional):** Run `sonar link <projectKey>` in `d:\VyaparMind-AI` if you want automated SonarCloud scans (`sonar analyze agentic`) on PRs and files.
2. **Prioritize High/Medium fixes before Phase 3+:**
   - Add login attempt lockout (`AuthServiceImpl.login`).
   - Add CSV formula neutralization in `ExportServiceImpl`.
   - Batch SKU lookup in `ImportServiceImpl.preview`.
