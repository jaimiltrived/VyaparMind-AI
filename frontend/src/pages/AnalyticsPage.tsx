import { useMemo, useState } from 'react'
import { Download, FileSpreadsheet, FileText, Sparkles } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useApp } from '@/context/AppContext'
import { MONTHLY_REVENUE_EXPENSE_SERIES } from '@/services/mockData'
import { exportToCSV, formatINR, formatINRCompact } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select } from '@/components/ui/input'

export function AnalyticsPage() {
  const { invoices, expenses, customers, suppliers, payments, pushToast } = useApp()
  const [dateRange, setDateRange] = useState('6m')
  const [customerFilter, setCustomerFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

  const filteredInvoices = useMemo(() => {
    return invoices.filter((i) => {
      if (customerFilter !== 'All' && i.partyId !== customerFilter) return false
      if (statusFilter !== 'All' && i.status !== statusFilter) return false
      return true
    })
  }, [invoices, customerFilter, statusFilter])

  const profitability = useMemo(() => {
    const rev = filteredInvoices
      .filter((i) => i.kind === 'Sales')
      .reduce((s, i) => s + i.totalAmount, 0)
    const exp = expenses.reduce((s, e) => s + e.amount, 0)
    const net = rev - exp
    const margin = rev > 0 ? Math.round((net / rev) * 100) : 0
    return { rev, exp, net, margin }
  }, [filteredInvoices, expenses])

  const profitSeries = useMemo(
    () =>
      MONTHLY_REVENUE_EXPENSE_SERIES.map((m) => ({
        month: m.month,
        profit: m.revenue - m.expenses,
        revenue: m.revenue,
      })),
    []
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Analytics & Reports</h1>
          <p className="text-sm text-slate-500">
            Sales, expense, customer, supplier, invoice, payment, and profitability intelligence.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => pushToast({ title: 'PDF Report generated', variant: 'success' })}
          >
            <FileText className="h-4 w-4" />
            PDF Report
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => pushToast({ title: 'Excel (.xlsx) export ready', variant: 'success' })}
          >
            <FileSpreadsheet className="h-4 w-4" />
            Excel Report
          </Button>
          <Button
            size="sm"
            onClick={() => {
              exportToCSV(
                'vyaparmind-analytics.csv',
                MONTHLY_REVENUE_EXPENSE_SERIES.map((m) => ({
                  Month: m.month,
                  Revenue: m.revenue,
                  Expenses: m.expenses,
                  Profit: m.revenue - m.expenses,
                }))
              )
              pushToast({ title: 'CSV data downloaded', variant: 'success' })
            }}
          >
            <Download className="h-4 w-4" />
            CSV Data
          </Button>
        </div>
      </div>

      {/* Filters Bar */}
      <Card>
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <Select value={dateRange} onChange={(e) => setDateRange(e.target.value)} className="w-40">
            <option value="30d">Last 30 days</option>
            <option value="3m">Last 3 months</option>
            <option value="6m">Last 6 months</option>
            <option value="1y">FY 2026–27</option>
          </Select>
          <Select
            value={customerFilter}
            onChange={(e) => setCustomerFilter(e.target.value)}
            className="w-52"
          >
            <option value="All">All Customers</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-40"
          >
            <option value="All">All Invoice Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Overdue">Overdue</option>
          </Select>
        </CardContent>
      </Card>

      {/* Profitability Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Sales Revenue (Filtered)</CardTitle>
            <CardDescription>Total invoiced sales value</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-slate-900">{formatINR(profitability.rev)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Operating Expenses</CardTitle>
            <CardDescription>Recorded business expenses</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-slate-900">{formatINR(profitability.exp)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Estimated Net Profit ({profitability.margin}%)</CardTitle>
            <CardDescription>Assumes accrual basis (Revenue − Recorded Expenses)</CardDescription>
          </CardHeader>
          <CardContent>
            <p
              className={`text-2xl font-bold ${
                profitability.net >= 0 ? 'text-emerald-700' : 'text-red-600'
              }`}
            >
              {formatINR(profitability.net)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Sales & Profitability Trend</CardTitle>
            <CardDescription>6-month revenue vs net profit trajectory</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={profitSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip formatter={(v: number) => formatINR(v)} />
                <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#059669" strokeWidth={2.5} />
                <Line type="monotone" dataKey="profit" name="Net Profit" stroke="#16a34a" strokeWidth={2} strokeDasharray="4 4" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Customer & Supplier Volume</CardTitle>
            <CardDescription>Top accounts by total transaction value</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={customers.slice(0, 5).map((c) => ({
                  name: c.name.split(' ')[0],
                  purchases: c.totalPurchases,
                }))}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip formatter={(v: number) => formatINR(v)} />
                <Bar dataKey="purchases" name="Customer Purchases" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Collection & Supplier Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Payment Collection Performance</CardTitle>
          </CardHeader>
          <CardContent className="text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Completed Transactions</span>
              <span className="font-semibold">{payments.filter((p) => p.status === 'Completed').length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Avg. Customer Settlement</span>
              <span className="font-semibold text-emerald-700">17 days</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Supplier Purchase Volume</CardTitle>
          </CardHeader>
          <CardContent className="text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Active Suppliers</span>
              <span className="font-semibold">{suppliers.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Total Vendor Spend</span>
              <span className="font-semibold">
                {formatINRCompact(suppliers.reduce((s, x) => s + x.totalPurchases, 0))}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-200 bg-emerald-50/50">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-1.5 text-emerald-800">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              AI Analytics Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-emerald-900/90">
            Top 2 customers generate 56% of total sales. Reducing overdue cycle by 7 days unlocks
            ~₹1.8L in working capital.
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
