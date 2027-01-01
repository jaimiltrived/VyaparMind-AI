import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  Plus,
  Receipt,
  Search,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { useApp } from '@/context/AppContext'
import { exportToCSV, formatDate, formatINR, formatINRCompact } from '@/lib/utils'
import { StatCard } from '@/components/common/StatCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Input, Label, Select, Textarea } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { ExpenseCategory, PaymentMethod } from '@/types'

const CATEGORIES: ExpenseCategory[] = [
  'Rent',
  'Salaries',
  'Electricity',
  'Transportation',
  'Inventory',
  'Marketing',
  'Software',
  'Maintenance',
  'Other',
]

const PIE_COLORS = ['#059669', '#10b981', '#34d399', '#6ee7b7', '#f59e0b', '#64748b']

export function ExpensesPage() {
  const { expenses, addExpense, approveExpense, pushToast } = useApp()
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('All')
  const [addOpen, setAddOpen] = useState(false)

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<ExpenseCategory>('Transportation')
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState<PaymentMethod>('UPI')
  const [date, setDate] = useState('2026-12-30')
  const [vendor, setVendor] = useState('')
  const [notes, setNotes] = useState('')
  const [receiptFile, setReceiptFile] = useState<File | null>(null)

  const stats = useMemo(() => {
    const total = expenses.reduce((s, e) => s + e.amount, 0)
    const pending = expenses.filter((e) => e.status === 'Pending Review').length
    const byCategory: Record<string, number> = {}
    expenses.forEach((e) => {
      byCategory[e.category] = (byCategory[e.category] ?? 0) + e.amount
    })
    const sortedCats = Object.entries(byCategory).sort((a, b) => b[1] - a[1])
    const highestCat = sortedCats[0]?.[0] ?? '—'
    const chartData = sortedCats.map(([name, value]) => ({ name, value }))
    return { total, pending, highestCat, chartData }
  }, [expenses])

  const flagged = useMemo(() => expenses.filter((e) => e.aiFlag), [expenses])

  const filtered = useMemo(() => {
    return expenses.filter((e) => {
      if (categoryFilter !== 'All' && e.category !== categoryFilter) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        return (
          e.title.toLowerCase().includes(q) ||
          (e.vendor ?? '').toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [expenses, categoryFilter, search])

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    const num = Number(amount)
    if (!title.trim() || !num) return
    addExpense({
      title,
      category,
      amount: num,
      paymentMethod: method,
      date,
      vendor,
      notes,
      receiptName: receiptFile?.name,
      status: 'Approved',
    })
    setAddOpen(false)
    setTitle('')
    setAmount('')
    setVendor('')
    setNotes('')
    setReceiptFile(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Expenses</h1>
          <p className="text-sm text-slate-500">
            Track business spending by category, upload receipts, and review AI anomaly flags.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              exportToCSV(
                'expenses.csv',
                filtered.map((e) => ({
                  Title: e.title,
                  Category: e.category,
                  Vendor: e.vendor ?? '',
                  Amount: e.amount,
                  Method: e.paymentMethod,
                  Date: e.date,
                  Status: e.status,
                }))
              )
              pushToast({ title: 'Expense report downloaded', variant: 'success' })
            }}
          >
            <Download className="h-4 w-4" />
            Download Report
          </Button>
          <Button size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Expense
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Expenses"
          value={formatINRCompact(stats.total)}
          icon={Receipt}
          tone="slate"
        />
        <StatCard
          title="Monthly Expenses (Dec)"
          value={formatINRCompact(stats.total)}
          trend={{ value: '+11.1%', positive: false }}
          subtitle="vs Nov"
          icon={TrendingUp}
          tone="emerald"
        />
        <StatCard
          title="Pending Review"
          value={String(stats.pending)}
          icon={Clock}
          tone="amber"
        />
        <StatCard
          title="Highest Category"
          value={stats.highestCat}
          icon={Sparkles}
          tone="emerald"
        />
      </div>

      {/* Distribution Chart & AI Review Flags */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Expense Distribution</CardTitle>
            <CardDescription>Breakdown by category</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.chartData.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">No expense data yet.</p>
            ) : (
              <>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.chartData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={45}
                        outerRadius={75}
                        paddingAngle={3}
                      >
                        {stats.chartData.map((_, idx) => (
                          <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v: number) => formatINR(v)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-2 space-y-1.5">
                  {stats.chartData.slice(0, 4).map((d, idx) => (
                    <div key={d.name} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 text-slate-700">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                        />
                        {d.name}
                      </span>
                      <span className="font-semibold text-slate-900">{formatINR(d.value)}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              AI Spend Intelligence (Items for Review)
            </CardTitle>
            <CardDescription>
              Flagged entries are presented for human review—not confirmed fraud.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {flagged.length === 0 ? (
              <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50/60 p-4 text-xs text-green-800">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                No unusual spending or duplicate entries currently flagged.
              </div>
            ) : (
              flagged.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/60 p-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                        {item.aiFlag?.type}
                      </span>
                      <span className="text-xs font-semibold text-slate-900">
                        {item.title} ({formatINR(item.amount)})
                      </span>
                    </div>
                    <p className="text-xs text-amber-900/90">{item.aiFlag?.message}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="shrink-0 bg-white"
                    onClick={() => approveExpense(item.id)}
                  >
                    Mark Reviewed
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Expense Table */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 p-4">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search expense or vendor..."
              className="pl-9"
            />
          </div>
          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-44"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>

        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Receipt}
                title="No expenses found"
                description="Add an expense entry with category and receipt to track spending."
                actionLabel="Add Expense"
                onAction={() => setAddOpen(true)}
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Expense</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((exp) => (
                  <TableRow key={exp.id}>
                    <TableCell>
                      <div className="font-semibold text-slate-900">{exp.title}</div>
                      {exp.vendor && <div className="text-[11px] text-slate-500">{exp.vendor}</div>}
                    </TableCell>
                    <TableCell>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                        {exp.category}
                      </span>
                    </TableCell>
                    <TableCell>{exp.paymentMethod}</TableCell>
                    <TableCell>{formatDate(exp.date)}</TableCell>
                    <TableCell className="text-right font-semibold text-slate-900">
                      {formatINR(exp.amount)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={exp.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add Expense Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen} title="Add Expense">
        <form onSubmit={handleAdd} className="space-y-3.5">
          <div className="space-y-1.5">
            <Label>Title / Description *</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Warehouse Electricity Bill"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Amount (INR) *</Label>
              <Input
                type="number"
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Payment Method</Label>
              <Select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
                <option value="UPI">UPI</option>
                <option value="NEFT/RTGS">NEFT/RTGS</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Card">Card</option>
                <option value="Cash">Cash</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Expense Date</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Vendor</Label>
            <Input value={vendor} onChange={(e) => setVendor(e.target.value)} placeholder="Optional" />
          </div>
          <div className="space-y-1.5">
            <Label>Upload Receipt (PDF / Image)</Label>
            <Input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => setReceiptFile(e.target.files?.[0] ?? null)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Notes</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Expense</Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
