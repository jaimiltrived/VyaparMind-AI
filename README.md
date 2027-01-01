# VyaparMind AI

**Smart Business Finance, GST Invoicing, Cash Flow Forecasting & Operations OS**

VyaparMind AI is a role-based SaaS frontend built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, and **Recharts**, designed with a clean light-mode interface and emerald green primary accents.

---

## Key Highlights

- **Public Marketing & Product Site**:
  - `/` — **Overview** with interactive live KPI, Cash Flow AI, and AI Copilot preview, trust metrics, role showcase, testimonials, and FAQ accordion.
  - `/features` — **AI & Platform Features** deep-dive.
  - `/pricing` — **Pricing & Plans** (Monthly/Annual toggle + Demo request form).
  - `/about`, `/security`, `/contact` — Company mission, security/RBAC architecture, and contact form.
- **Authentication & 6-Digit OTP**:
  - `/login` — Password or passwordless OTP sign-in with **Back to Home** navigation.
  - `/register` — Account creation with 6-digit OTP verification and onboarding handoff.
  - `/verify-otp` — Interactive 6-digit Email/SMS OTP input with resend countdown (demo OTP: `123456`).
  - `/forgot-password` & `/reset-password` — End-to-end recovery flow.
  - `/onboarding` — 3-step business workspace & GSTIN setup.
- **5-Role RBAC Architecture**:
  - **Business Owner (`/app/owner/*`)** — Executive dashboard, full invoicing/payments/customers/suppliers/expenses, cash flow, analytics, AI assistant, documents, team & role management, subscription, settings, security, and audit logs.
  - **Business Admin (`/app/admin/*`)** — Operations dashboard, invoices, payments, customers, suppliers, expenses, cash flow, analytics, AI assistant, documents, team management, and operational activity logs (restricted from ownership & billing).
  - **Accountant (`/app/accountant/*`)** — Financial dashboard, sales & purchase invoices, payment reconciliation, receivables, payables, expenses, cash flow, financial reports, Tax & GST reports, documents, and AI financial assistant.
  - **Employee (`/app/employee/*`)** — Assigned-work dashboard, tasks & deadlines, permitted customers/invoices/payments, expense submissions, documents, and limited AI assistant.
  - **Platform Super Admin (`/app/super-admin/*`)** — Separate platform console for registered businesses (with audited support-access reason logging), users, plans, subscriptions, billing, revenue analytics, AI usage & models, system health, feature flags, and platform logs.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | React 19 + TypeScript |
| Bundler | Vite 6 |
| Styling | Tailwind CSS 3 + `tailwindcss-animate` |
| Routing | React Router v7 |
| Charts | Recharts |
| Icons | Lucide React |

---

## Project Structure

```text
frontend/
├── index.html
├── package.json
├── tailwind.config.js
└── src/
    ├── auth/          # RBAC permissions & route/permission guards
    ├── components/    # Reusable UI primitives & common widgets (OtpInput, StatCard, StatusBadge)
    ├── context/       # Business-isolated AppContext & state actions
    ├── layouts/       # PublicLayout, BusinessLayout, SuperAdminLayout
    ├── lib/           # INR formatting, date formatting, CSV export helpers
    ├── pages/         # Public, auth, onboarding, and core business pages
    ├── roles/         # Role navigation configs + Owner/Admin/Accountant/Employee/SuperAdmin pages
    ├── services/      # Typed initial workspace data
    ├── styles/        # Tailwind base & theme tokens
    └── types/         # TypeScript domain & RBAC interfaces
```

---

## Getting Started

```bash
cd frontend
npm install
npm run dev
```

To create a production build:

```bash
cd frontend
npm run build
```

---

## Security & Data Isolation Principles

- **Business Isolation**: Every financial record (`Invoice`, `Payment`, `Customer`, `Supplier`, `Expense`, `DocumentReview`) is scoped by `businessId`.
- **RBAC Enforcement**: Routes and navigation items are guarded by `RoleGuard` and `PermissionGuard` (paired with Spring Security RBAC on backend APIs).
- **Grounded AI**: Financial totals are never invented by the LLM—calculations come from verified ledger data with supporting invoice references.
