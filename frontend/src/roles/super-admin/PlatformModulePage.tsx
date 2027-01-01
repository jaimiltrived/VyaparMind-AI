import { useState } from 'react'
import { useApp } from '@/context/AppContext'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export type PlatformModuleKey =
  | 'users'
  | 'plans'
  | 'subscriptions'
  | 'billing'
  | 'revenue'
  | 'ai-usage'
  | 'ai-models'
  | 'system-health'
  | 'notifications'
  | 'support'
  | 'features'
  | 'settings'

const MODULE_META: Record<
  PlatformModuleKey,
  { title: string; subtitle: string; rows: { label: string; detail: string; status: string }[] }
> = {
  users: {
    title: 'Platform Users',
    subtitle: '4,820 active accounts across 1,250 businesses',
    rows: [
      { label: 'Aarav Mehta (aarav@mehtadistributors.in)', detail: 'Owner • Mehta Electronics', status: 'Active' },
      { label: 'Sneha Nair (sneha@kaveriretail.in)', detail: 'Owner • Kaveri Retail', status: 'Active' },
      { label: 'Rohan Deshmukh (accounts@mehtadistributors.in)', detail: 'Accountant • Mehta Electronics', status: 'Active' },
    ],
  },
  plans: {
    title: 'Subscription Plans',
    subtitle: 'Starter, Professional, and Business tiers',
    rows: [
      { label: 'Starter Plan — ₹999 / month', detail: 'Up to 3 users, 200 invoices/mo, basic reports', status: 'Active' },
      { label: 'Professional Plan — ₹1,999 / month', detail: 'Up to 10 users, AI Document Review, Cash Flow', status: 'Active' },
      { label: 'Business Plan — ₹4,999 / month', detail: 'Unlimited invoices, custom RBAC, priority AI', status: 'Active' },
    ],
  },
  subscriptions: {
    title: 'Subscriptions',
    subtitle: 'Active, trial, expired, and cancelled tenant subscriptions',
    rows: [
      { label: 'Mehta Electronics & Distributors', detail: 'Business Plan • Renews 14 Jan 2027', status: 'Active' },
      { label: 'Apex Agro Supplies', detail: 'Starter Trial • 11 days left', status: 'Pending' },
      { label: 'Narmada Textiles Pvt Ltd', detail: 'Professional Plan • Payment retry', status: 'Overdue' },
    ],
  },
  billing: {
    title: 'Billing & Payments',
    subtitle: 'Platform subscription invoices and gateway settlements',
    rows: [
      { label: 'SUB-9921 • Mehta Electronics', detail: '₹4,999 • Razorpay Auto-debit', status: 'Completed' },
      { label: 'SUB-9920 • Kaveri Retail', detail: '₹1,999 • UPI Mandate', status: 'Completed' },
      { label: 'SUB-9918 • Narmada Textiles', detail: '₹1,999 • Card declined', status: 'Failed' },
    ],
  },
  revenue: {
    title: 'Platform Revenue Analytics',
    subtitle: 'MRR ₹8.5L • ARR ₹1.02 Cr • Net Revenue Retention 112%',
    rows: [
      { label: 'Business Tier Contribution', detail: '₹4.8L MRR (56% of platform revenue)', status: 'Active' },
      { label: 'Professional Tier Contribution', detail: '₹2.9L MRR (34% of platform revenue)', status: 'Active' },
      { label: 'Starter Tier Contribution', detail: '₹0.8L MRR (10% of platform revenue)', status: 'Active' },
    ],
  },
  'ai-usage': {
    title: 'AI Usage & Quotas',
    subtitle: '85,000 requests this month across document OCR & financial assistant',
    rows: [
      { label: 'Document OCR & Extraction', detail: '41,200 pages processed • 94.2% avg confidence', status: 'Active' },
      { label: 'AI Financial Assistant Queries', detail: '38,400 grounded queries • 0 hallucinated totals', status: 'Active' },
      { label: 'Anomaly & Duplicate Detection', detail: '5,400 batch scans completed', status: 'Active' },
    ],
  },
  'ai-models': {
    title: 'AI Model Management',
    subtitle: 'Configured LLM and OCR extraction models',
    rows: [
      { label: 'Primary Financial Assistant Model', detail: 'Gemini 2.5 Pro (Grounded RAG + Spring Boot tools)', status: 'Active' },
      { label: 'Document Extraction Engine', detail: 'Vision OCR v2.4 + Schema Validator', status: 'Active' },
    ],
  },
  'system-health': {
    title: 'System Health',
    subtitle: 'API, database, and background worker telemetry',
    rows: [
      { label: 'Spring Boot API Gateway', detail: '99.98% uptime • 48ms median latency', status: 'Active' },
      { label: 'PostgreSQL Multi-Tenant DB', detail: 'CPU 28% • Replication lag 0ms', status: 'Active' },
      { label: 'Redis Session & Rate Limiter', detail: 'Healthy • 99.99% hit rate', status: 'Active' },
    ],
  },
  notifications: {
    title: 'Platform Notifications',
    subtitle: 'System-wide maintenance and release announcements',
    rows: [
      { label: 'GST E-Invoicing Schema Update v1.4', detail: 'Scheduled rollout 02 Jan 2027', status: 'Pending' },
      { label: 'Q4 Security Patch Applied', detail: 'Zero-downtime deployment completed', status: 'Completed' },
    ],
  },
  support: {
    title: 'Support Tickets',
    subtitle: 'Customer support requests from business owners & admins',
    rows: [
      { label: '#SUP-4092 • Mehta Electronics', detail: 'Question on GSTR-1 HSN summary export', status: 'Pending' },
      { label: '#SUP-4088 • Kaveri Retail', detail: 'Seat upgrade request for 3 accountants', status: 'Completed' },
    ],
  },
  features: {
    title: 'Feature Management',
    subtitle: 'Progressive feature flags across tenant tiers',
    rows: [
      { label: 'ai_cashflow_simulator', detail: 'Enabled for Professional & Business tiers', status: 'Active' },
      { label: 'supplier_quotation_ai', detail: 'Enabled for 100% of Business tier', status: 'Active' },
      { label: 'auto_bank_reconciliation_beta', detail: 'Internal beta (5% rollout)', status: 'Pending' },
    ],
  },
  settings: {
    title: 'Platform Settings',
    subtitle: 'Global security, retention, and compliance defaults',
    rows: [
      { label: 'Audit Log Retention', detail: '7 years (statutory compliance)', status: 'Active' },
      { label: 'Tenant Isolation Enforcement', detail: 'Strict businessId row-level filter', status: 'Active' },
    ],
  },
}

export function PlatformModulePage({ moduleKey }: { moduleKey: PlatformModuleKey }) {
  const { pushToast } = useApp()
  const meta = MODULE_META[moduleKey]
  const [flags, setFlags] = useState<Record<string, boolean>>({
    ai_cashflow_simulator: true,
    supplier_quotation_ai: true,
    auto_bank_reconciliation_beta: false,
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{meta.title}</h1>
          <p className="text-sm text-slate-500">{meta.subtitle}</p>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => pushToast({ title: `${meta.title} refreshed`, variant: 'success' })}
        >
          Refresh Data
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{meta.title} Overview</CardTitle>
          <CardDescription>Illustrative platform administration view</CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-slate-100 p-0">
          {meta.rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-4 p-4 text-xs">
              <div>
                <p className="text-sm font-semibold text-slate-900">{row.label}</p>
                <p className="mt-0.5 text-slate-500">{row.detail}</p>
              </div>
              <div className="flex items-center gap-3">
                {moduleKey === 'features' && (
                  <input
                    type="checkbox"
                    checked={Boolean(flags[row.label])}
                    onChange={(e) => {
                      setFlags((prev) => ({ ...prev, [row.label]: e.target.checked }))
                      pushToast({ title: `Feature flag ${row.label} updated`, variant: 'success' })
                    }}
                    className="h-4 w-4 accent-emerald-600"
                  />
                )}
                <StatusBadge status={row.status} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
