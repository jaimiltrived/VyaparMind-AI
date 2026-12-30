import { useNavigate } from 'react-router-dom'
import { ArrowRight, Building2, ShieldCheck, Sparkles, Target, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export function AboutPage() {
  const navigate = useNavigate()

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-b from-emerald-50/60 to-white py-16 border-b border-slate-100">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            <Sparkles className="h-3.5 w-3.5" />
            About VyaparMind AI
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900">
            Built to give every Indian business clarity over its cash flow.
          </h1>
          <p className="text-base text-slate-600 max-w-2xl mx-auto">
            VyaparMind AI replaces scattered spreadsheets and disconnected billing tools with one role-based financial operating system.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Target,
                title: 'Our Mission',
                desc: 'Empower MSMEs, distributors, and finance teams with real-time financial visibility and explainable AI without sacrificing accounting accuracy.',
              },
              {
                icon: ShieldCheck,
                title: 'Accuracy First',
                desc: 'Our AI never guesses or invents financial totals. Every number is computed deterministically from your verified ledger.',
              },
              {
                icon: Users,
                title: 'Role-Tailored Design',
                desc: 'Owners, Admins, Accountants, and Employees each get a focused workspace authorized strictly for their responsibilities.',
              },
            ].map((item) => {
              const Icon = item.icon
              return (
                <Card key={item.title}>
                  <CardContent className="p-6 space-y-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-semibold text-slate-900">{item.title}</h2>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <Card className="border-emerald-200 bg-emerald-50/40">
            <CardContent className="p-8 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                  <Building2 className="h-4 w-4" />
                  Multi-Tenant Architecture
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  Ready to explore VyaparMind AI for your business?
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  Create your business workspace in under 2 minutes with GSTIN onboarding and team invites.
                </p>
              </div>
              <div className="flex gap-3 shrink-0">
                <Button variant="outline" onClick={() => navigate('/contact')}>
                  Contact Us
                </Button>
                <Button onClick={() => navigate('/register')}>
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  )
}
