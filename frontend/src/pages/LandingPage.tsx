import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  FileScan,
  FileText,
  KeyRound,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react'
import { Area, AreaChart, ResponsiveContainer } from 'recharts'
import { useApp } from '@/context/AppContext'
import { ROLE_HOME_PATH } from '@/auth/permissions'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { UserRole } from '@/types'

const ROLE_SHOWCASE: {
  role: UserRole
  title: string
  tagline: string
  bullets: string[]
}[] = [
  {
    role: 'OWNER',
    title: 'Business Owner',
    tagline: 'Complete executive control over revenue, profit, team, and billing.',
    bullets: [
      'Real-time revenue, expenses, net profit & receivables',
      'Team management, granular RBAC roles & audit logs',
      'AI cash-flow forecasts & strategic recommendations',
    ],
  },
  {
    role: 'ADMIN',
    title: 'Operations Admin',
    tagline: 'Run daily invoicing, vendors, and team workflows without billing risk.',
    bullets: [
      'Manage customers, suppliers, invoices & expenses',
      'Invite and coordinate operational staff',
      'Restricted from ownership transfer or subscription billing',
    ],
  },
  {
    role: 'ACCOUNTANT',
    title: 'Accountant',
    tagline: 'Focused financial workspace for reconciliation and GST compliance.',
    bullets: [
      'Sales & purchase invoice verification',
      'One-click payment reconciliation & receivables/payables',
      'GSTR-1 / ITC tax summaries with Excel & PDF export',
    ],
  },
  {
    role: 'EMPLOYEE',
    title: 'Employee',
    tagline: 'Clean, distraction-free workspace for assigned tasks and expenses.',
    bullets: [
      'View assigned tasks, deadlines & permitted customers',
      'Submit expenses with receipt uploads',
      'Ask permitted AI questions without exposing full financials',
    ],
  },
]

export function LandingPage() {
  const { isAuthenticated, role, switchRole } = useApp()
  const navigate = useNavigate()
  const [previewTab, setPreviewTab] = useState<'owner' | 'cashflow' | 'ai'>('owner')
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const FAQS = [
    {
      q: 'How does VyaparMind AI prevent the AI Assistant from inventing financial numbers?',
      a: 'All revenue, receivables, expenses, and GST totals are computed deterministically by the backend from your isolated business ledger. The AI only explains verified results and links to supporting invoices.',
    },
    {
      q: 'Can one user have different roles across different businesses?',
      a: 'Yes. Each business workspace pairs the user with a specific role (Owner, Admin, Accountant, or Employee) and enforces Spring Security RBAC permissions per businessId.',
    },
    {
      q: 'How does OTP & 2FA verification work?',
      a: 'Users can verify their account during registration, password reset, or passwordless login using a 6-digit Email or Mobile SMS OTP.',
    },
  ]

  const openRoleDemo = (targetRole: UserRole) => {
    switchRole(targetRole)
    navigate(ROLE_HOME_PATH[targetRole])
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50/70 via-white to-white pt-14 pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                <Sparkles className="h-3.5 w-3.5" />
                AI-Native Finance &amp; Operations OS for Indian Businesses
              </div>

              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12]">
                Smart invoicing, GST &amp; cash flow —{' '}
                <span className="text-emerald-600">tailored to every role.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                VyaparMind AI unifies GST invoicing, payment tracking, AI document extraction, and
                scenario cash-flow forecasting inside one role-based workspace.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  size="lg"
                  onClick={() =>
                    navigate(isAuthenticated ? ROLE_HOME_PATH[role] : '/register')
                  }
                >
                  {isAuthenticated ? 'Launch Live Workspace' : 'Start Free 14-Day Trial'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button size="lg" variant="outline" onClick={() => navigate('/features')}>
                  Explore AI Features
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  GST &amp; HSN Ready
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  5-Role RBAC Security
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Grounded AI Copilot
                </span>
              </div>
            </div>

            {/* Interactive Live Preview Card */}
            <div className="lg:col-span-6">
              <Card className="border-slate-200/90 shadow-xl overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  </div>
                  <div className="flex gap-1">
                    {(
                      [
                        { id: 'owner', label: 'Owner KPIs' },
                        { id: 'cashflow', label: 'Cash Flow AI' },
                        { id: 'ai', label: 'AI Copilot' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setPreviewTab(t.id)}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          previewTab === t.id
                            ? 'bg-white text-emerald-700 shadow-sm'
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <CardContent className="p-5 space-y-4 bg-white">
                  {previewTab === 'owner' && (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                          <p className="text-[11px] text-slate-500">Monthly Revenue</p>
                          <p className="mt-1 text-xl font-bold text-slate-900">₹5.82 L</p>
                          <p className="text-[11px] font-medium text-green-600">+13.0% vs Nov</p>
                        </div>
                        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                          <p className="text-[11px] text-slate-500">Net Cash Flow</p>
                          <p className="mt-1 text-xl font-bold text-emerald-700">+₹2.35 L</p>
                          <p className="text-[11px] text-slate-500">Healthy liquidity</p>
                        </div>
                      </div>
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs text-emerald-900">
                        <p className="font-semibold flex items-center gap-1.5">
                          <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                          AI Insight: Priority Collection
                        </p>
                        <p className="mt-1 text-emerald-800/90">
                          INV-104 (₹1,18,500) is 17 days overdue. Automated reminder queued.
                        </p>
                      </div>
                    </>
                  )}

                  {previewTab === 'cashflow' && (
                    <div className="space-y-3 text-xs">
                      <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5">
                        <span className="text-slate-600">Projected 30-Day Balance</span>
                        <span className="text-lg font-bold text-emerald-700">₹4,18,000</span>
                      </div>
                      <div className="h-24 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart
                            data={[
                              { w: 'W1', v: 325000 },
                              { w: 'W2', v: 368000 },
                              { w: 'W3', v: 342000 },
                              { w: 'W4', v: 418000 },
                            ]}
                          >
                            <Area type="monotone" dataKey="v" stroke="#059669" strokeWidth={2} fill="#d1fae5" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-lg bg-green-50 p-2.5">
                          <p className="text-[10px] text-green-700">Incoming</p>
                          <p className="font-bold text-green-800">+₹5.0L</p>
                        </div>
                        <div className="rounded-lg bg-slate-100 p-2.5">
                          <p className="text-[10px] text-slate-600">Expenses</p>
                          <p className="font-bold text-slate-800">-₹1.4L</p>
                        </div>
                        <div className="rounded-lg bg-amber-50 p-2.5">
                          <p className="text-[10px] text-amber-700">Suppliers</p>
                          <p className="font-bold text-amber-800">-₹0.5L</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {previewTab === 'ai' && (
                    <div className="space-y-3 text-xs">
                      <div className="ml-auto max-w-[80%] rounded-xl bg-emerald-600 px-3.5 py-2.5 text-white">
                        Which customers have overdue payments?
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-slate-800">
                        <p>
                          2 overdue invoices totaling <strong>₹1,82,500</strong>: Shree Ganesh
                          Retail Mart (INV-104) and Deccan Hardware (INV-102).
                        </p>
                      </div>
                    </div>
                  )}

                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() => openRoleDemo('OWNER')}
                  >
                    Try Interactive Workspace
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Metrics Strip */}
      <section className="border-y border-slate-100 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { value: '1,250+', label: 'Businesses Onboarded' },
            { value: '₹120 Cr+', label: 'Invoices Tracked' },
            { value: '94.2%', label: 'AI OCR Accuracy' },
            { value: '99.98%', label: 'Platform Uptime' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-2xl sm:text-3xl font-bold text-emerald-700">{stat.value}</p>
              <p className="mt-1 text-xs font-medium text-slate-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="py-16 border-t border-slate-100 bg-slate-50/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Everything your finance &amp; operations team needs
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Built on one consistent design system with strict business-account isolation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: FileText,
                title: 'GST Invoicing & Payments',
                desc: 'Create sales & purchase invoices with auto-GST, partial payments, and audit trails.',
              },
              {
                icon: FileScan,
                title: 'AI Document Extraction',
                desc: 'Upload PDF, JPG, or PNG bills. Review confidence scores and duplicate warnings before saving.',
              },
              {
                icon: TrendingUp,
                title: 'Cash Flow Simulator',
                desc: 'Test collection delays and inventory purchases with best/worst-case forecasts.',
              },
              {
                icon: Bot,
                title: 'Grounded AI Assistant',
                desc: 'Ask natural-language financial questions backed by verified ledger calculations.',
              },
              {
                icon: Users,
                title: 'Customer & Supplier Intelligence',
                desc: 'Detect late-paying customers and compare supplier quotations side-by-side.',
              },
              {
                icon: ShieldCheck,
                title: '5-Role RBAC Security',
                desc: 'Tailored dashboards and permissions for Owner, Admin, Accountant, Employee & Super Admin.',
              },
            ].map((item) => {
              const Icon = item.icon
              return (
                <Card key={item.title} className="hover:shadow-card-hover transition-shadow">
                  <CardContent className="p-6 space-y-3">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* 4 Business Roles Showcase */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                One platform. Role-tailored interfaces.
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Click any role below to preview its live dashboard, sidebar, and permissions.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => openRoleDemo('SUPER_ADMIN')}>
              <CreditCard className="h-4 w-4 text-emerald-600" />
              Preview Super Admin Console
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {ROLE_SHOWCASE.map((r) => (
              <Card key={r.role} className="flex flex-col justify-between">
                <CardContent className="p-5 space-y-4">
                  <div>
                    <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      {r.title}
                    </span>
                    <p className="mt-2 text-xs text-slate-600">{r.tagline}</p>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-700">
                    {r.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full"
                    onClick={() => openRoleDemo(r.role)}
                  >
                    Open {r.title} View
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials & Security Strip */}
      <section className="py-16 border-t border-slate-100 bg-slate-50/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                quote: 'Our accountant reconciles NEFT and UPI collections in half the time, while our sales staff only sees assigned customers.',
                author: 'Aarav Mehta',
                org: 'Mehta Electronics & Distributors',
              },
              {
                quote: 'AI Document Review catches duplicate supplier bills before they ever reach our ledger.',
                author: 'Sneha Nair',
                org: 'Kaveri Retail Ventures LLP',
              },
              {
                quote: 'The 30-day Cash Flow Simulator helps us plan inventory purchases without risking a working-capital crunch.',
                author: 'Rohan Deshmukh',
                org: 'Chartered Accountant',
              },
            ].map((t) => (
              <Card key={t.author}>
                <CardContent className="p-6 space-y-3">
                  <p className="text-xs text-slate-700 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                  <div className="pt-2 border-t border-slate-100">
                    <p className="text-xs font-semibold text-slate-900">{t.author}</p>
                    <p className="text-[11px] text-slate-500">{t.org}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* FAQ Accordion */}
          <div className="max-w-3xl mx-auto space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 text-center">
              Frequently Asked Questions
            </h2>
            <div className="space-y-2.5">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx
                return (
                  <Card key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between p-4 text-left text-sm font-semibold text-slate-900"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 text-slate-400 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-600 leading-relaxed">
                        {item.a}
                      </div>
                    )}
                  </Card>
                )
              })}
            </div>
          </div>

          {/* Bottom CTA */}
          <div className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold">
                Ready to launch your VyaparMind AI workspace?
              </h3>
              <p className="mt-1 text-sm text-emerald-50">
                Sign in with OTP, register a new business, or explore our 5-role preview.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="secondary"
                className="bg-white text-emerald-700 hover:bg-emerald-50"
                onClick={() => navigate('/verify-otp')}
              >
                <KeyRound className="h-4 w-4" />
                Try OTP Login
              </Button>
              <Button
                variant="outline"
                className="border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                onClick={() => navigate('/register')}
              >
                Create Account
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
