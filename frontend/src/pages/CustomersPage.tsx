import { useMemo, useState } from 'react'
import {
  AlertCircle,
  Plus,
  Search,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { formatDate, formatINR, formatINRCompact } from '@/lib/utils'
import { StatCard } from '@/components/common/StatCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { DataTablePagination } from '@/components/common/DataTablePagination'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Input, Label } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { Customer } from '@/types'

export function CustomersPage() {
  const { customers, invoices, payments, addCustomer } = useApp()
  const [search, setSearch] = useState('')
  const [behaviourFilter, setBehaviourFilter] = useState('All')
  const [page, setPage] = useState(1)
  const [addOpen, setAddOpen] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)

  const [name, setName] = useState('')
  const [contactPerson, setContactPerson] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [gstin, setGstin] = useState('')
  const [address, setAddress] = useState('')

  const pageSize = 6

  const stats = useMemo(() => {
    const total = customers.length
    const active = customers.filter((c) => c.status === 'Active').length
    const withOutstanding = customers.filter((c) => c.outstandingAmount > 0).length
    const latePayers = customers.filter((c) => c.paymentBehaviour === 'Frequent Late Payer').length
    return { total, active, withOutstanding, latePayers }
  }, [customers])

  const filtered = useMemo(() => {
    return customers.filter((c) => {
      if (behaviourFilter !== 'All' && c.paymentBehaviour !== behaviourFilter) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        return (
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.gstin.toLowerCase().includes(q) ||
          c.phone.includes(q)
        )
      }
      return true
    })
  }, [customers, behaviourFilter, search])

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  const handleAddCustomer = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    addCustomer({
      name,
      contactPerson: contactPerson || name,
      phone,
      email,
      gstin,
      billingAddress: address,
      totalPurchases: 0,
      outstandingAmount: 0,
      lastTransaction: new Date().toISOString().slice(0, 10),
      status: 'Active',
      paymentBehaviour: 'On-Time',
      avgPaymentDays: 0,
      aiSummary: 'New customer added. Payment behaviour insights will appear after first invoice.',
    })
    setAddOpen(false)
    setName('')
    setContactPerson('')
    setPhone('')
    setEmail('')
    setGstin('')
    setAddress('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Customers</h1>
          <p className="text-sm text-slate-500">
            Maintain customer profiles, GST details, balances, and AI payment-behaviour insights.
          </p>
        </div>
        <Button size="sm" onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Customer
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Customers" value={String(stats.total)} icon={Users} tone="emerald" />
        <StatCard title="Active Customers" value={String(stats.active)} icon={UserCheck} tone="green" />
        <StatCard
          title="With Outstanding"
          value={String(stats.withOutstanding)}
          icon={Wallet}
          tone="amber"
        />
        <StatCard
          title="AI Late-Payer Flags"
          value={String(stats.latePayers)}
          icon={AlertCircle}
          tone="red"
        />
      </div>

      {/* AI Behaviour Callout */}
      <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900">
        <Sparkles className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold">AI Collection Intelligence</p>
          <p className="mt-0.5 text-emerald-800/90">
            VyaparMind AI tracks average settlement days per customer to predict potential
            collection delays and rank your highest-value accounts.
          </p>
        </div>
      </div>

      {/* Directory Table */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 p-4">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Search name, phone, email, GSTIN..."
              className="pl-9"
            />
          </div>
          <div className="flex items-center gap-2">
            {(['All', 'On-Time', 'Occasional Delay', 'Frequent Late Payer'] as const).map((b) => (
              <Button
                key={b}
                size="sm"
                variant={behaviourFilter === b ? 'default' : 'outline'}
                onClick={() => {
                  setBehaviourFilter(b)
                  setPage(1)
                }}
              >
                {b}
              </Button>
            ))}
          </div>
        </div>

        <CardContent className="p-0">
          {paged.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={UserPlus}
                title="No customers found"
                description="Add a customer to start issuing GST invoices and tracking receivables."
                actionLabel="Add Customer"
                onAction={() => setAddOpen(true)}
              />
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>GSTIN</TableHead>
                    <TableHead className="text-right">Total Purchases</TableHead>
                    <TableHead className="text-right">Outstanding</TableHead>
                    <TableHead>Payment Behaviour</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paged.map((c) => (
                    <TableRow
                      key={c.id}
                      className="cursor-pointer"
                      onClick={() => setSelectedCustomer(c)}
                    >
                      <TableCell>
                        <div className="font-semibold text-slate-900">{c.name}</div>
                        <div className="text-[11px] text-slate-500">
                          Last txn: {formatDate(c.lastTransaction)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-xs text-slate-800">{c.phone}</div>
                        <div className="text-[11px] text-slate-500">{c.email}</div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{c.gstin}</TableCell>
                      <TableCell className="text-right font-medium text-slate-900">
                        {formatINRCompact(c.totalPurchases)}
                      </TableCell>
                      <TableCell className="text-right font-semibold text-amber-700">
                        {c.outstandingAmount > 0 ? formatINR(c.outstandingAmount) : '₹0'}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={c.paymentBehaviour} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={c.status} />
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

      {/* Customer Profile Modal */}
      <Dialog
        open={Boolean(selectedCustomer)}
        onOpenChange={(open) => !open && setSelectedCustomer(null)}
        title={selectedCustomer?.name ?? 'Customer Profile'}
        description={selectedCustomer ? `GSTIN: ${selectedCustomer.gstin}` : undefined}
        maxWidthClass="max-w-2xl"
      >
        {selectedCustomer && (
          <div className="space-y-5 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs">
              <div>
                <p className="font-semibold text-slate-500">Contact Person</p>
                <p className="mt-0.5 font-medium text-slate-900">{selectedCustomer.contactPerson}</p>
                <p className="text-slate-600">{selectedCustomer.phone}</p>
                <p className="text-slate-600">{selectedCustomer.email}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-500">Billing Address</p>
                <p className="mt-0.5 text-slate-700">{selectedCustomer.billingAddress}</p>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs">
              <p className="font-semibold text-emerald-800 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                AI Payment Behaviour Summary (Avg. {selectedCustomer.avgPaymentDays} days)
              </p>
              <p className="mt-1 text-emerald-900/90">{selectedCustomer.aiSummary}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200 p-3.5">
                <p className="text-xs text-slate-500">Lifetime Purchases</p>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {formatINR(selectedCustomer.totalPurchases)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 p-3.5">
                <p className="text-xs text-slate-500">Outstanding Balance</p>
                <p className="mt-1 text-lg font-bold text-amber-700">
                  {formatINR(selectedCustomer.outstandingAmount)}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Recent Invoices & Payments
              </h4>
              <div className="space-y-2 max-h-44 overflow-y-auto">
                {invoices
                  .filter((i) => i.partyId === selectedCustomer.id)
                  .map((inv) => (
                    <div
                      key={inv.id}
                      className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-xs"
                    >
                      <span>
                        <strong>{inv.invoiceNumber}</strong> • {formatDate(inv.invoiceDate)}
                      </span>
                      <span className="flex items-center gap-2">
                        <strong>{formatINR(inv.totalAmount)}</strong>
                        <StatusBadge status={inv.status} />
                      </span>
                    </div>
                  ))}
                {payments
                  .filter((p) => p.partyId === selectedCustomer.id)
                  .map((pay) => (
                    <div
                      key={pay.id}
                      className="flex items-center justify-between rounded-lg border border-green-100 bg-green-50/40 px-3 py-2 text-xs"
                    >
                      <span>
                        Payment <strong>{pay.transactionId}</strong> ({pay.method})
                      </span>
                      <strong className="text-green-700">+{formatINR(pay.amount)}</strong>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </Dialog>

      {/* Add Customer Modal */}
      <Dialog open={addOpen} onOpenChange={setAddOpen} title="Add Customer">
        <form onSubmit={handleAddCustomer} className="space-y-3.5">
          <div className="space-y-1.5">
            <Label>Business / Customer Name *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Contact Person</Label>
              <Input value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 ..." />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>GSTIN</Label>
              <Input value={gstin} onChange={(e) => setGstin(e.target.value)} placeholder="27AAA..." />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Billing Address</Label>
            <Input value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Customer</Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
