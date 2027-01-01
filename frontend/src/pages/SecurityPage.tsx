import { useNavigate } from 'react-router-dom'
import { CheckCircle2, FileCheck2, KeyRound, Lock, ShieldAlert, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export function SecurityPage() {
  const navigate = useNavigate()

  const PILLARS = [
    {
      icon: Lock,
      title: 'Strict Business Account Isolation',
      desc: 'Every invoice, payment, customer, supplier, and expense is scoped by businessId. Multi-business users never see cross-tenant data.',
    },
    {
      icon: ShieldCheck,
      title: 'Spring Security + 5-Role RBAC',
      desc: 'Permissions are enforced both in the React UI and independently on every Spring Boot API endpoint for Owner, Admin, Accountant, Employee, and Super Admin.',
    },
    {
      icon: KeyRound,
      title: '6-Digit OTP & 2FA Verification',
      desc: 'Email and Mobile SMS OTP verification protects account registration, passwordless login, and password resets.',
    },
    {
      icon: ShieldAlert,
      title: 'Controlled Super Admin Access',
      desc: 'Platform Super Admins only see tenant metadata by default. Support access requires an explicit ticket reason and writes an immutable audit log.',
    },
    {
      icon: FileCheck2,
      title: 'Grounded Financial AI',
      desc: 'The AI Assistant never fabricates financial totals—all calculations come from verified backend records with supporting invoice links.',
    },
    {
      icon: CheckCircle2,
      title: 'Immutable Audit & Activity Logs',
      desc: 'Every invoice creation, payment reconciliation, role change, and document approval is timestamped with the acting user.',
    },
  ]

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-b from-emerald-50/60 to-white py-16 border-b border-slate-100">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            Security &amp; Compliance
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900">
            Enterprise-grade protection for your financial data.
          </h1>
          <p className="text-base text-slate-600 max-w-2xl mx-auto">
            Built with strict tenant isolation, role-based access control, OTP authentication, and full auditability.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PILLARS.map((p) => {
            const Icon = p.icon
            return (
              <Card key={p.title}>
                <CardContent className="p-6 space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-base font-semibold text-slate-900">{p.title}</h2>
                  <p className="text-xs text-slate-600 leading-relaxed">{p.desc}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="mt-12 text-center">
          <Button size="lg" onClick={() => navigate('/verify-otp')}>
            Try 6-Digit OTP Verification
          </Button>
        </div>
      </section>
    </div>
  )
}
