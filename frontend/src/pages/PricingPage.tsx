import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Label } from '@/components/ui/input'

const PLANS = [
  {
    name: 'Starter',
    monthly: 999,
    annual: 799,
    desc: 'For solo founders and small shops getting started with GST invoicing.',
    features: [
      'Up to 3 team members',
      '200 sales & purchase invoices / month',
      'Customer & supplier directory',
      'Basic revenue & expense reports',
    ],
    highlighted: false,
  },
  {
    name: 'Professional',
    monthly: 1999,
    annual: 1599,
    desc: 'For growing businesses needing AI document extraction and cash-flow forecasting.',
    features: [
      'Up to 10 team members (Owner, Admin, Accountant, Employee)',
      'Unlimited GST invoices & payment tracking',
      'AI Document Review (OCR + duplicate alerts)',
      '30-day & 6-month Cash Flow Simulator',
      'Tax & GST reports (Excel & PDF)',
    ],
    highlighted: true,
  },
  {
    name: 'Business',
    monthly: 4999,
    annual: 3999,
    desc: 'For multi-branch distributors and finance teams needing full AI copilot & RBAC.',
    features: [
      'Unlimited team members & custom permissions',
      'Multi-business workspace switching',
      'Full AI Financial Copilot & Quotation Comparison',
      'Full Audit Logs & priority support',
    ],
    highlighted: false,
  },
]

export function PricingPage() {
  const { pushToast } = useApp()
  const navigate = useNavigate()
  const [annual, setAnnual] = useState(true)
  const [contactEmail, setContactEmail] = useState('')
  const [contactBiz, setContactBiz] = useState('')

  return (
    <div className="bg-slate-50/50 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
            <Sparkles className="h-3.5 w-3.5" />
            Simple, Transparent INR Pricing
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900">
            Plans that scale with your business
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Every plan includes a 14-day free trial, GST-compliant invoicing, and isolated workspace security.
          </p>

          {/* Billing Toggle */}
          <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => setAnnual(false)}
              className={`rounded-lg px-3.5 py-1.5 transition-colors ${
                !annual ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              className={`rounded-lg px-3.5 py-1.5 transition-colors ${
                annual ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Annual (Save 20%)
            </button>
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {PLANS.map((plan) => {
            const price = annual ? plan.annual : plan.monthly
            return (
              <Card
                key={plan.name}
                className={`flex flex-col justify-between ${
                  plan.highlighted
                    ? 'border-2 border-emerald-500 shadow-lg relative'
                    : 'border-slate-200'
                }`}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{plan.name}</CardTitle>
                    {plan.highlighted && (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <div className="pt-3">
                    <span className="text-3xl font-bold text-slate-900">
                      ₹{price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs text-slate-500"> / month</span>
                  </div>
                  <p className="text-xs text-slate-600 pt-1">{plan.desc}</p>
                </CardHeader>

                <CardContent className="space-y-6">
                  <ul className="space-y-2.5 text-xs text-slate-700">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="w-full"
                    variant={plan.highlighted ? 'default' : 'outline'}
                    onClick={() => navigate('/register')}
                  >
                    Get Started with {plan.name}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Book a Demo / Contact */}
        <Card className="border-emerald-200 bg-white">
          <CardContent className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-slate-900">
                Need a custom walkthrough for your finance team or CA firm?
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Request a live demo of multi-business isolation, GST reporting, and Spring Security RBAC.
              </p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!contactEmail.trim()) return
                pushToast({
                  title: 'Demo request received',
                  description: `We will reach out to ${contactEmail} shortly.`,
                  variant: 'success',
                })
                setContactEmail('')
                setContactBiz('')
              }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end"
            >
              <div className="space-y-1">
                <Label>Business Name</Label>
                <Input
                  value={contactBiz}
                  onChange={(e) => setContactBiz(e.target.value)}
                  placeholder="Mehta Distributors"
                />
              </div>
              <div className="space-y-1">
                <Label>Work Email *</Label>
                <Input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="you@company.in"
                  required
                />
              </div>
              <Button type="submit">Request Demo</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
