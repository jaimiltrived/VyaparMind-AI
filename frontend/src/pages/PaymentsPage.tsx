import { useMemo, useState } from 'react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  CreditCard,
  Download,
  Info,
  Plus,
  Search,
  Wallet,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useApp } from '@/context/AppContext'
import { exportToCSV, formatDate, formatINR, formatINRCompact } from '@/lib/utils'
import { StatCard } from '@/components/common/StatCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { DataTablePagination } from '@/components/common/DataTablePagination'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Input, Label, Select } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs } from '@/components/ui/tabs'
import type { PaymentDirection, PaymentMethod } from '@/types'

const PAYMENT_TRENDS = [
  { month: 'Aug', received: 320000, paid: 210000 },
  { month: 'Sep', received: 355000, paid: 230000 },
  { month: 'Oct', received: 440000, paid: 260000 },
  { month: 'Nov', received: 410000, paid: 245000 },
  { month: 'Dec', received: 495000, paid: 280000 },
]

export function PaymentsPage() {
  const { payments, invoices, customers, suppliers, recordPayment, pushToast } = useApp()
  const [directionFilter, setDirectionFilter] = useState<'All' | PaymentDirection>('All')
  const [statusFilter, setStatusFilter] = useState<string>('All')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)

  // Form state
  const [direction, setDirection] = useState<PaymentDirection>('Incoming')
  const [selectedInvoiceId, setSelectedInvoiceId] = useState('')
  const [partyId, setPartyId] = useState(customers[0]?.id ?? '')
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState<PaymentMethod>('UPI')
  const [date, setDate] = useState('2026-12-30')
  const [note, setNote] = useState('')

  const pageSize = 6

  const stats = useMemo(() => {
    const totalReceived = payments
      .filter((p) => p.direction === 'Incoming' && p.status === 'Completed')
      .reduce((s, p) => s + p.amount, 0)
    const totalPaid = payments
      .filter((p) => p.direction === 'Outgoing' && p.status === 'Completed')
      .reduce((s, p) => s + p.amount, 0)
    const pendingCollections = invoices
      .filter((i) => i.kind === 'Sales' && i.status !== 'Paid' && i.status !== 'Draft')
      .reduce((s, i) => s + (i.totalAmount - i.paidAmount), 0)
    const outstandingPayables = suppliers.reduce((s, sup) => s + sup.outstandingAmount, 0)
    return { totalReceived, totalPaid, pendingCollections, outstandingPayables }
  }, [payments, invoices, suppliers])

  const methodBreakdown = useMemo(() => {
    const counts: Record<string, number> = {}
    payments.forEach((p) => {
      counts[p.method] = (counts[p.method] ?? 0) + p.amount
    })
    return Object.entries(counts)
  }, [payments])

  const filtered = useMemo(() => {
    return payments.filter((p) => {
      if (directionFilter !== 'All' && p.direction !== directionFilter) return false
      if (statusFilter !== 'All' && p.status !== statusFilter) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        return (
          p.transactionId.toLowerCase().includes(q) ||
          p.partyName.toLowerCase().includes(q) ||
          (p.invoiceNumber ?? '').toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [payments, directionFilter, statusFilter, search])

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  const eligibleInvoices = invoices.filter(
    (i) =>
      i.kind === (direction === 'Incoming' ? 'Sales' : 'Purchase') &&
      i.status !== 'Paid' &&
      i.status !== 'Draft'
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const numAmount = Number(amount)
    if (!numAmount || numAmount <= 0) return

    const inv = invoices.find((i) => i.id === selectedInvoiceId)
    const partyList = direction === 'Incoming' ? customers : suppliers
    const party = partyList.find((p) => p.id === (inv?.partyId ?? partyId)) ?? partyList[0]

    recordPayment({
      direction,
      partyId: party?.id ?? 'unknown',
      partyName: inv?.partyName ?? party?.name ?? 'Walk-in Party',
      invoiceId: inv?.id,
      invoiceNumber: inv?.invoiceNumber,
      amount: numAmount,
      method,
      date,
      status: 'Completed',
      referenceNote: note,
    })
    setModalOpen(false)
    setAmount('')
    setNote('')
    setSelectedInvoiceId('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Payments</h1>
          <p className="text-sm text-slate-500">
            Track incoming customer collections, supplier payouts, and partial invoice allocations.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              exportToCSV(
                'payments.csv',
                filtered.map((p) => ({
                  TransactionID: p.transactionId,
                  Direction: p.direction,
                  Party: p.partyName,
                  Invoice: p.invoiceNumber ?? '-',
                  Amount: p.amount,
                  Method: p.method,
                  Date: p.date,
                  Status: p.status,
                }))
              )
              pushToast({ title: 'Payments exported to CSV', variant: 'success' })
            }}
          >
            <Download className="h-4 w-4" />
            Export
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setDirection('Incoming')
              setModalOpen(true)
            }}
          >
            <Plus className="h-4 w-4" />
            Record Payment
          </Button>
        </div>
      </div>

      {/* Ledger vs Gateway Notice */}
      <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-900">
        <Info className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
        <span>
          <strong>Ledger Recording:</strong> Recording a payment updates invoice balances and cash
          reports. Live bank/UPI payment gateway transfers are separate and can be connected in{' '}
          <strong className="font-semibold">Settings &rarr; Integrations</strong>.
        </span>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Received"
          value={formatINRCompact(stats.totalReceived)}
          icon={ArrowDownLeft}
          tone="green"
        />
        <StatCard
          title="Total Paid"
          value={formatINRCompact(stats.totalPaid)}
          icon={ArrowUpRight}
          tone="slate"
        />
        <StatCard
          title="Pending Collections"
          value={formatINRCompact(stats.pendingCollections)}
          icon={Clock}
          tone="amber"
        />
        <StatCard
          title="Outstanding Payments"
          value={formatINRCompact(stats.outstandingPayables)}
          icon={Wallet}
          tone="red"
        />
      </div>

      {/* Payment Trends & Methods */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Payment Trends</CardTitle>
            <CardDescription>Monthly incoming collections vs outgoing supplier payouts</CardDescription>
          </CardHeader>
          <CardContent className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={PAYMENT_TRENDS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip formatter={(v: number) => formatINR(v)} />
                <Bar dataKey="received" name="Received" fill="#16a34a" radius={[5, 5, 0, 0]} />
                <Bar dataKey="paid" name="Paid" fill="#94a3b8" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment Methods</CardTitle>
            <CardDescription>Distribution across recorded modes</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {methodBreakdown.length === 0 ? (
              <p className="text-xs text-slate-500">No payments recorded yet.</p>
            ) : (
              methodBreakdown.map(([m, amt]) => (
                <div
                  key={m}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs"
                >
                  <span className="flex items-center gap-2 font-medium text-slate-700">
                    <CreditCard className="h-3.5 w-3.5 text-emerald-600" />
                    {m}
                  </span>
                  <span className="font-bold text-slate-900">{formatINR(amt)}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Payment Table */}
      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 p-4">
          <Tabs
            value={directionFilter}
            onChange={(val) => {
              setDirectionFilter(val)
              setPage(1)
            }}
            items={[
              { value: 'All', label: 'All Transactions', count: payments.length },
              {
                value: 'Incoming',
                label: 'Incoming',
                count: payments.filter((p) => p.direction === 'Incoming').length,
              },
              {
                value: 'Outgoing',
                label: 'Outgoing',
                count: payments.filter((p) => p.direction === 'Outgoing').length,
              },
            ]}
          />
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-56">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                placeholder="Search PAY ID, party..."
                className="pl-9"
              />
            </div>
            <Select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setPage(1)
              }}
              className="w-36"
            >
              <option value="All">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </Select>
          </div>
        </div>

        <CardContent className="p-0">
          {paged.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={CreditCard}
                title="No payments found"
                description="Record incoming customer payments or outgoing supplier payouts to track cash."
                actionLabel="Record Payment"
                onAction={() => setModalOpen(true)}
              />
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Party</TableHead>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Receipt</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paged.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-semibold text-slate-900">
                        {p.transactionId}
                        <span className="ml-2 text-[10px] font-medium text-slate-500">
                          {p.direction}
                        </span>
                      </TableCell>
                      <TableCell className="font-medium text-slate-800">{p.partyName}</TableCell>
                      <TableCell>{p.invoiceNumber || '—'}</TableCell>
                      <TableCell>{p.method}</TableCell>
                      <TableCell>{formatDate(p.date)}</TableCell>
                      <TableCell
                        className={`text-right font-semibold ${
                          p.direction === 'Incoming' ? 'text-green-700' : 'text-slate-900'
                        }`}
                      >
                        {p.direction === 'Incoming' ? '+' : '-'}
                        {formatINR(p.amount)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={p.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            pushToast({
                              title: `Downloaded receipt ${p.transactionId}.pdf`,
                              variant: 'success',
                            })
                          }
                        >
                          <Download className="h-3.5 w-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <DataTablePagination
                page={page}
                pageSize={pageSize}
                total={filtered.length}
                onPageChange={setPage}
              />
            </>
          )}
        </CardContent>
      </Card>

      {/* Record Payment Modal */}
      <Dialog
        open={modalOpen}
        onOpenChange={setModalOpen}
        title="Record Payment"
        description="Supports partial payments and allocation against open invoices."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Payment Direction</Label>
              <Select
                value={direction}
                onChange={(e) => {
                  const dir = e.target.value as PaymentDirection
                  setDirection(dir)
                  setSelectedInvoiceId('')
                  setPartyId(
                    dir === 'Incoming' ? customers[0]?.id ?? '' : suppliers[0]?.id ?? ''
                  )
                }}
              >
                <option value="Incoming">Incoming (Customer)</option>
                <option value="Outgoing">Outgoing (Supplier)</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Date</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Allocate to Invoice (Optional)</Label>
            <Select
              value={selectedInvoiceId}
              onChange={(e) => {
                const invId = e.target.value
                setSelectedInvoiceId(invId)
                const inv = eligibleInvoices.find((i) => i.id === invId)
                if (inv) {
                  setPartyId(inv.partyId)
                  setAmount(String(inv.totalAmount - inv.paidAmount))
                }
              }}
            >
              <option value="">Unallocated / General Payment</option>
              {eligibleInvoices.map((inv) => (
                <option key={inv.id} value={inv.id}>
                  {inv.invoiceNumber} — {inv.partyName} (Bal:{' '}
                  {formatINR(inv.totalAmount - inv.paidAmount)})
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Amount (INR)</Label>
              <Input
                type="number"
                min={1}
                placeholder="25000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Method</Label>
              <Select
                value={method}
                onChange={(e) => setMethod(e.target.value as PaymentMethod)}
              >
                <option value="UPI">UPI</option>
                <option value="NEFT/RTGS">NEFT/RTGS</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Card">Card</option>
                <option value="Cash">Cash</option>
                <option value="Cheque">Cheque</option>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Reference Note</Label>
            <Input
              placeholder="UTR / UPI Ref / Cheque #"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Payment</Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
