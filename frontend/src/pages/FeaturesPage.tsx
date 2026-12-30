import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  FileScan,
  Lock,
  Scale,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

const AI_PILLARS = [
  {
    icon: Bot,
    badge: 'Grounded Copilot',
    title: 'Natural-Language Financial Q&A',
    desc: 'Ask "Which customers have overdue payments?" or "Can I afford ₹2L of inventory?" Spring Boot computes verified ledger totals while the LLM explains the numbers with clickable invoice references.',
    highlights: ['Zero hallucinated totals', 'RAG document search', 'Supporting invoice links'],
  },
  {
    icon: FileScan,
    badge: 'Smart OCR',
    title: 'AI Document Review & Duplicate Alerts',
    desc: 'Upload PDF, JPG, or PNG supplier bills. VyaparMind AI extracts line items, GSTIN, and totals with per-field confidence scores and flags potential duplicates before saving.',
    highlights: ['Per-field confidence %', 'Duplicate invoice detection', 'Human-in-the-loop approval'],
  },
  {
    icon: TrendingUp,
    badge: 'Forecasting',
    title: 'Scenario Cash-Flow Simulator',
    desc: 'Forecast 7-day, 30-day, 3-month, or 6-month cash positions with best-case and worst-case ranges. Simulate late customer payments or large inventory purchases before committing.',
    highlights: ['Shortage alerts', 'Collection-rate sliders', 'Best & worst-case bands'],
  },
  {
    icon: AlertTriangle,
    badge: 'Spend Intelligence',
    title: 'Expense Anomaly & MoM Spike Detection',
    desc: 'Automatically surfaces unusual category spikes and possible duplicate card charges as items for review—never false accusations.',
    highlights: ['MoM variance explanation', 'Duplicate charge review', 'Receipt attachment'],
  },
  {
    icon: Scale,
    badge: 'Procurement AI',
    title: 'Supplier Quotation Comparison',
    desc: 'Compare multiple supplier quotes side-by-side on unit price, delivery lead time, and quality rating so your team picks the best vendor.',
    highlights: ['Price vs speed scoring', 'On-time delivery tracking', 'Vendor document vault'],
  },
  {
    icon: Lock,
    badge: 'Enterprise Security',
    title: 'Strict Business Isolation & 5-Role RBAC',
    desc: 'Every record is isolated by business account. Owner, Admin, Accountant, Employee, and Super Admin each see only the pages and actions they are authorized to access.',
    highlights: ['Spring Security + RBAC', 'Audited Super Admin support', 'Immutable activity logs'],
  },
]

export function FeaturesPage() {
  const navigate = useNavigate()

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-b from-emerald-50/60 to-white py-16 border-b border-slate-100">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 text-center space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            <Sparkles className="h-3.5 w-3.5" />
            VyaparMind AI Capabilities
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900">
            Built for accuracy, speed, and financial control.
          </h1>
          <p className="text-base text-slate-600 max-w-2xl mx-auto">
            Explore how VyaparMind AI combines deterministic accounting workflows with explainable AI across every role in your business.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Button size="lg" onClick={() => navigate('/register')}>
              Start Free Trial
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate('/pricing')}>
              View Pricing
            </Button>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {AI_PILLARS.map((item) => {
            const Icon = item.icon
            return (
              <Card key={item.title} className="hover:shadow-card-hover transition-shadow">
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                      {item.badge}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-slate-900">{item.title}</h2>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                  <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-1.5">
                    {item.highlights.map((h) => (
                      <span
                        key={h}
                        className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>
    </div>
  )
}
