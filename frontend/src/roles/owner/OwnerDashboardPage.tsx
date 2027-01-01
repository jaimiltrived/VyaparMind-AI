import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  CreditCard,
  IndianRupee,
  Receipt,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApp } from '@/context/AppContext'
import { MONTHLY_REVENUE_EXPENSE_SERIES } from '@/services/mockData'
import { formatINR, formatINRCompact } from '@/lib/utils'
import { StatCard } from '@/components/common/StatCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function OwnerDashboardPage() {
  const { activeBusiness, invoices, expenses, suppliers, auditLogs, teamMembers } = useApp()
  const navigate = useNavigate()

  const metrics = useMemo(() => {
    const sales = invoices.filter((i) => i.kind === 'Sales')
    const revenue = sales.reduce((s, i) => s + i.totalAmount, 0)
    const exp = expenses.reduce((s, e) => s + e.amount, 0)
    const profit = revenue - exp
    const receivables = sales
      .filter((i) => i.status !== 'Paid' && i.status !== 'Draft')
      .reduce((s, i) => s + (i.totalAmount - i.paidAmount), 0)
    const payables = suppliers.reduce((s, sup) => s + sup.outstandingAmount, 0)
    return { revenue, exp, profit, receivables, payables }
  }, [invoices, expenses, suppliers])

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-emerald-200/70 bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white shadow-sm">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium">
            <Sparkles className="h-3.5 w-3.5" />
            Business Owner Control • {activeBusiness.name}
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight">Executive Overview</h1>
          <p className="text-sm text-emerald-50/90">
            Full visibility across revenue, net profit, team activity, and AI growth recommendations.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => navigate('/app/owner/team')}
            className="bg-white text-emerald-700 hover:bg-emerald-50"
          >
            <Users className="h-4 w-4" />
            Manage Team ({teamMembers.length})
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate('/app/owner/subscription')}
            className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
          >
            <CreditCard className="h-4 w-4" />
            Subscription
          </Button>
        </div>
      </div>

      {/* Owner KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard title="Total Revenue" value={formatINRCompact(metrics.revenue)} trend={{ value: '+13.0%', positive: true }} subtitle="Business growth" icon={IndianRupee} tone="emerald" />
        <StatCard title="Total Expenses" value={formatINRCompact(metrics.exp)} icon={Receipt} tone="slate" />
        <StatCard title="Net Profit" value={formatINRCompact(metrics.profit)} trend={{ value: '+18.4%', positive: metrics.profit >= 0 }} icon={TrendingUp} tone="green" />
        <StatCard title="Receivables" value={formatINRCompact(metrics.receivables)} icon={ArrowDownLeft} tone="amber" onClick={() => navigate('/app/owner/invoices')} />
        <StatCard title="Payables" value={formatINRCompact(metrics.payables)} icon={ArrowUpRight} tone="red" onClick={() => navigate('/app/owner/suppliers')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Revenue vs Expenses & Growth</CardTitle>
              <CardDescription>6-month financial performance</CardDescription>
            </div>
            <Button size="sm" variant="outline" onClick={() => navigate('/app/owner/analytics')}>
              All Reports
            </Button>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_REVENUE_EXPENSE_SERIES}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                <Tooltip formatter={(v: number) => formatINR(v)} />
                <Bar dataKey="revenue" name="Revenue" fill="#059669" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#cbd5e1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock className="h-4 w-4 text-emerald-600" />
              Team Activity
            </CardTitle>
            <CardDescription>Latest actions across your organization</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {auditLogs.slice(0, 4).map((log) => (
              <div key={log.id} className="border-l-2 border-emerald-200 pl-3 text-xs">
                <p className="font-medium text-slate-900">{log.action}</p>
                <p className="text-[11px] text-slate-500">
                  {log.actor} ({log.role}) • {log.timestamp}
                </p>
              </div>
            ))}
            <Button size="sm" variant="outline" className="w-full" onClick={() => navigate('/app/owner/audit-logs')}>
              View Full Audit Logs
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* AI Business Recommendations & Pending Approvals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-emerald-200 bg-emerald-50/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-emerald-900">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              AI Business Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs text-emerald-900">
            <p className="rounded-lg bg-white p-3 border border-emerald-100">
              <strong>1. Accelerate Collections:</strong> Shree Ganesh Retail Mart owes ₹1,18,500 (17 days overdue). Triggering an automated reminder recovers ~35% of pending receivables.
            </p>
            <p className="rounded-lg bg-white p-3 border border-emerald-100">
              <strong>2. Review Expense Spike:</strong> Transportation spend rose 38% MoM. Review flagged freight bills before approving monthly payout.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Pending Approvals</CardTitle>
              <CardDescription>Expenses & draft invoices awaiting owner sign-off</CardDescription>
            </div>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent className="space-y-2.5">
            {expenses.filter((e) => e.status === 'Pending Review').map((e) => (
              <div key={e.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs">
                <div>
                  <p className="font-semibold text-slate-900">{e.title}</p>
                  <p className="text-slate-500">{e.category} • {formatINR(e.amount)}</p>
                </div>
                <StatusBadge status={e.status} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
