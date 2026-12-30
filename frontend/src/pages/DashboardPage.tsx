import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Bot,
  Calendar,
  CreditCard,
  FilePlus2,
  FileUp,
  IndianRupee,
  Receipt,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useApp } from '@/context/AppContext'
import { MONTHLY_REVENUE_EXPENSE_SERIES } from '@/services/mockData'
import { formatDate, formatINR, formatINRCompact } from '@/lib/utils'
import { StatCard } from '@/components/common/StatCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select } from '@/components/ui/input'

const FORECAST_SERIES = [
  { period: 'Week 1', projected: 325000, baseline: 310000 },
  { period: 'Week 2', projected: 368000, baseline: 335000 },
  { period: 'Week 3', projected: 342000, baseline: 320000 },
  { period: 'Week 4', projected: 418000, baseline: 370000 },
]

export function DashboardPage() {
  const { activeBusiness, user, invoices, expenses, customers, suppliers, navigate: _n } = {
    ...useApp(),
    navigate: null,
  }
  const navigate = useNavigate()
  const [dateRange, setDateRange] = useState('30d')

  const metrics = useMemo(() => {
    const salesInvoices = invoices.filter((i) => i.kind === 'Sales')
    const totalRevenue = salesInvoices.reduce((acc, i) => acc + i.totalAmount, 0)
    const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0)
    const receivables = salesInvoices
      .filter((i) => i.status !== 'Paid' && i.status !== 'Draft')
      .reduce((acc, i) => acc + (i.totalAmount - i.paidAmount), 0)
    const payables = suppliers.reduce((acc, s) => acc + s.outstandingAmount, 0)
    const overdueCount = salesInvoices.filter((i) => i.status === 'Overdue').length
    const netCashFlow = totalRevenue - totalExpenses
    return { totalRevenue, totalExpenses, receivables, payables, netCashFlow, overdueCount }
  }, [invoices, expenses, suppliers])

  const topCustomers = useMemo(
    () => [...customers].sort((a, b) => b.totalPurchases - a.totalPurchases).slice(0, 4),
    [customers]
  )

  const recentInvoices = useMemo(() => invoices.slice(0, 5), [invoices])

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-emerald-200/70 bg-gradient-to-r from-emerald-600 via-emerald-600 to-teal-600 p-6 text-white shadow-sm">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium text-emerald-50">
            <Sparkles className="h-3.5 w-3.5" />
            {activeBusiness.name}
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            Good afternoon, {user.name.split(' ')[0]}
          </h1>
          <p className="text-sm text-emerald-50/90">
            Monthly revenue is up <strong className="font-semibold text-white">+13.0%</strong> vs last
            month. {metrics.overdueCount > 0 ? `${metrics.overdueCount} invoices need follow-up.` : 'All invoices are on track.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1.5 text-xs">
            <Calendar className="h-3.5 w-3.5 text-emerald-100" />
            <Select
              aria-label="Select date range"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="h-6 border-0 bg-transparent p-0 text-xs font-medium text-white focus:ring-0 [&>option]:text-slate-900"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">This quarter</option>
              <option value="1y">FY 2026–27</option>
            </Select>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => navigate('/invoices/new')}
            className="bg-white text-emerald-700 hover:bg-emerald-50"
          >
            <FilePlus2 className="h-4 w-4" />
            Create Invoice
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate('/payments')}
            className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
          >
            <CreditCard className="h-4 w-4" />
            Record Payment
          </Button>
        </div>
      </div>

      {/* 5 Core KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard
          title="Total Revenue"
          value={formatINRCompact(metrics.totalRevenue)}
          trend={{ value: '+13.0%', positive: true }}
          subtitle="vs last month"
          icon={IndianRupee}
          tone="emerald"
          onClick={() => navigate('/analytics')}
        />
        <StatCard
          title="Total Expenses"
          value={formatINRCompact(metrics.totalExpenses)}
          trend={{ value: '+4.2%', positive: false }}
          subtitle="across 6 categories"
          icon={Receipt}
          tone="slate"
          onClick={() => navigate('/expenses')}
        />
        <StatCard
          title="Receivables"
          value={formatINRCompact(metrics.receivables)}
          subtitle={`${metrics.overdueCount} overdue invoices`}
          icon={ArrowDownLeft}
          tone="amber"
          onClick={() => navigate('/invoices?status=Overdue')}
        />
        <StatCard
          title="Payables"
          value={formatINRCompact(metrics.payables)}
          subtitle="Due to suppliers"
          icon={ArrowUpRight}
          tone="red"
          onClick={() => navigate('/suppliers')}
        />
        <StatCard
          title="Net Cash Flow"
          value={formatINRCompact(metrics.netCashFlow)}
          trend={{ value: '+18.4%', positive: metrics.netCashFlow >= 0 }}
          subtitle="Inflow minus outflow"
          icon={Wallet}
          tone="green"
          onClick={() => navigate('/cashflow')}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Revenue vs Expenses</CardTitle>
              <CardDescription>Monthly comparison for the last 6 months (INR)</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate('/analytics')}>
              View Reports
            </Button>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_REVENUE_EXPENSE_SERIES} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  formatter={(value: number) => formatINR(value)}
                  contentStyle={{ borderRadius: 10, borderColor: '#e2e8f0', fontSize: 12 }}
                />
                <Bar dataKey="revenue" name="Revenue" fill="#059669" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#cbd5e1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Cash Flow Forecast</CardTitle>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                30-day AI view
              </span>
            </div>
            <CardDescription>Illustrative projection, not live bank feed</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={FORECAST_SERIES}>
                  <defs>
                    <linearGradient id="dashCf" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(v: number) => formatINR(v)} />
                  <Area
                    type="monotone"
                    dataKey="projected"
                    name="Projected Balance"
                    stroke="#059669"
                    strokeWidth={2}
                    fill="url(#dashCf)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-3 text-xs text-emerald-900">
              <p className="font-semibold flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
                Projected Month-End: {formatINR(418000)}
              </p>
              <p className="mt-1 text-emerald-800/80">
                Collecting INV-104 ({formatINR(118500)}) improves liquidity buffer by 28%.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions & AI Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common daily workflows</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2.5">
            <Button variant="outline" className="justify-start h-auto py-3" onClick={() => navigate('/invoices/new')}>
              <FilePlus2 className="h-4 w-4 text-emerald-600" />
              <span className="text-xs">New Invoice</span>
            </Button>
            <Button variant="outline" className="justify-start h-auto py-3" onClick={() => navigate('/document-review')}>
              <FileUp className="h-4 w-4 text-emerald-600" />
              <span className="text-xs">Upload Invoice</span>
            </Button>
            <Button variant="outline" className="justify-start h-auto py-3" onClick={() => navigate('/payments')}>
              <CreditCard className="h-4 w-4 text-emerald-600" />
              <span className="text-xs">Record Payment</span>
            </Button>
            <Button variant="outline" className="justify-start h-auto py-3" onClick={() => navigate('/assistant')}>
              <Bot className="h-4 w-4 text-emerald-600" />
              <span className="text-xs">Open AI Chat</span>
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-600" />
                AI Business Insights
              </CardTitle>
              <CardDescription>Actionable recommendations from your business ledger</CardDescription>
            </div>
            <Button size="sm" variant="ghost" onClick={() => navigate('/assistant')}>
              Ask AI
            </Button>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-800">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                Overdue Collection Priority
              </div>
              <p className="mt-1.5 text-xs text-amber-900/80">
                <strong>Shree Ganesh Retail Mart</strong> has ₹1,18,500 overdue by 17 days (INV-104).
                Automated payment reminder is ready.
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => navigate('/invoices?status=Overdue')}
                className="mt-2.5 h-7 text-xs border-amber-300 bg-white text-amber-800 hover:bg-amber-50"
              >
                View Overdue Invoices
              </Button>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                <Sparkles className="h-4 w-4 text-emerald-600" />
                Expense Anomaly Flag
              </div>
              <p className="mt-1.5 text-xs text-emerald-900/80">
                Transportation spend rose 38% MoM, and a ₹12,000 Software charge may be a duplicate
                entry for review.
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => navigate('/expenses')}
                className="mt-2.5 h-7 text-xs border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-50"
              >
                Review Flagged Expenses
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Invoices & Top Customers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Invoices</CardTitle>
              <CardDescription>Latest sales and purchase invoices</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate('/invoices')}>
              View All
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {recentInvoices.length === 0 ? (
                <p className="p-6 text-center text-xs text-slate-500">
                  No invoices yet for this business workspace.
                </p>
              ) : (
                recentInvoices.map((inv) => (
                  <div
                    key={inv.id}
                    onClick={() => navigate(`/invoices/${inv.id}`)}
                    className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">
                        {inv.invoiceNumber}{' '}
                        <span className="font-normal text-slate-500">• {inv.partyName}</span>
                      </p>
                      <p className="text-xs text-slate-500">
                        Due {formatDate(inv.dueDate)} • {inv.kind}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-semibold text-slate-900">
                        {formatINR(inv.totalAmount)}
                      </span>
                      <StatusBadge status={inv.status} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Top Customers</CardTitle>
              <CardDescription>Ranked by business value</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate('/customers')}>
              Directory
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {topCustomers.length === 0 ? (
              <p className="text-xs text-slate-500">No customers added yet.</p>
            ) : (
              topCustomers.map((c, idx) => (
                <div
                  key={c.id}
                  onClick={() => navigate('/customers')}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3 cursor-pointer hover:border-emerald-200 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-xs font-bold text-emerald-700">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900">{c.name}</p>
                      <p className="text-[11px] text-slate-500">{c.paymentBehaviour}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-slate-900">{formatINRCompact(c.totalPurchases)}</p>
                    {c.outstandingAmount > 0 && (
                      <p className="text-[10px] text-amber-600">
                        Due {formatINRCompact(c.outstandingAmount)}
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
