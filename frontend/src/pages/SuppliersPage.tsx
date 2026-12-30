import { useMemo, useState } from 'react'
import {
  CheckCircle2,
  FileText,
  Plus,
  Scale,
  Search,
  Sparkles,
  Star,
  Truck,
  Wallet,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { formatDate, formatINR, formatINRCompact } from '@/lib/utils'
import { StatCard } from '@/components/common/StatCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Input, Label } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { Supplier } from '@/types'

export function SuppliersPage() {
  const { suppliers, invoices, addSupplier } = useApp()
  const [search, setSearch] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [compareOpen, setCompareOpen] = useState(false)
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null)

  const [name, setName] = useState('')
  const [contactPerson, setContactPerson] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [gstin, setGstin] = useState('')
  const [address, setAddress] = useState('')

  const stats = useMemo(() => {
    const total = suppliers.length
    const active = suppliers.filter((s) => s.status === 'Active').length
    const outstanding = suppliers.reduce((sum, s) => sum + s.outstandingAmount, 0)
    const totalPurchases = suppliers.reduce((sum, s) => sum + s.totalPurchases, 0)
    return { total, active, outstanding, totalPurchases }
  }, [suppliers])

  const filtered = useMemo(() => {
    if (!search.trim()) return suppliers
    const q = search.toLowerCase()
    return suppliers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.gstin.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
    )
  }, [suppliers, search])

  const allQuotations = useMemo(
    () =>
      suppliers.flatMap((s) =>
        s.quotations.map((q) => ({
          ...q,
          supplierName: s.name,
          onTimeRate: s.onTimeDeliveryRate,
        }))
      ),
    [suppliers]
  )

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    addSupplier({
      name,
      contactPerson: contactPerson || name,
      phone,
      email,
      gstin,
      address,
      totalPurchases: 0,
      outstandingAmount: 0,
      status: 'Active',
      onTimeDeliveryRate: 95,
      quotations: [],
      documents: [],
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
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Suppliers</h1>
          <p className="text-sm text-slate-500">
            Manage vendor accounts, purchase invoices, due dates, and AI quotation comparisons.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setCompareOpen(true)}>
            <Scale className="h-4 w-4 text-emerald-600" />
            AI Compare Quotations
          </Button>
          <Button size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Supplier
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Suppliers" value={String(stats.total)} icon={Truck} tone="emerald" />
        <StatCard title="Active Suppliers" value={String(stats.active)} icon={CheckCircle2} tone="green" />
        <StatCard
          title="Outstanding Payables"
          value={formatINRCompact(stats.outstanding)}
          icon={Wallet}
          tone="amber"
        />
        <StatCard
          title="Total Purchases"
          value={formatINRCompact(stats.totalPurchases)}
          icon={FileText}
          tone="slate"
        />
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 p-4">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search supplier or GSTIN..."
              className="pl-9"
            />
          </div>
          <span className="text-xs text-slate-500">Click any supplier to view profile & documents</span>
        </div>

        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Truck}
                title="No suppliers found"
                description="Add your vendors to track purchase bills, payment due dates, and quotations."
                actionLabel="Add Supplier"
                onAction={() => setAddOpen(true)}
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Supplier</TableHead>
                  <TableHead>GSTIN</TableHead>
                  <TableHead className="text-right">Total Purchases</TableHead>
                  <TableHead className="text-right">Outstanding</TableHead>
                  <TableHead>Next Due Date</TableHead>
                  <TableHead>On-Time Rate</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((s) => (
                  <TableRow
                    key={s.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedSupplier(s)}
                  >
                    <TableCell>
                      <div className="font-semibold text-slate-900">{s.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {s.contactPerson} • {s.phone}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{s.gstin}</TableCell>
                    <TableCell className="text-right font-medium text-slate-900">
                      {formatINRCompact(s.totalPurchases)}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-amber-700">
                      {s.outstandingAmount > 0 ? formatINR(s.outstandingAmount) : '₹0'}
                    </TableCell>
                    <TableCell>{s.nextDueDate ? formatDate(s.nextDueDate) : '—'}</TableCell>
                    <TableCell>
                      <span className="font-medium text-emerald-700">{s.onTimeDeliveryRate}%</span>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={s.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Supplier Profile Dialog */}
      <Dialog
        open={Boolean(selectedSupplier)}
        onOpenChange={(open) => !open && setSelectedSupplier(null)}
        title={selectedSupplier?.name ?? 'Supplier Profile'}
        description={selectedSupplier ? `GSTIN: ${selectedSupplier.gstin}` : undefined}
        maxWidthClass="max-w-2xl"
      >
        {selectedSupplier && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div>
                <p className="font-semibold text-slate-500">Contact</p>
                <p className="mt-0.5 font-medium text-slate-900">{selectedSupplier.contactPerson}</p>
                <p className="text-slate-600">{selectedSupplier.phone}</p>
                <p className="text-slate-600">{selectedSupplier.email}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-500">Address</p>
                <p className="mt-0.5 text-slate-700">{selectedSupplier.address}</p>
              </div>
            </div>

            <div>
              <p className="font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Purchase Invoices
              </p>
              <div className="space-y-2">
                {invoices.filter((i) => i.partyId === selectedSupplier.id).length === 0 ? (
                  <p className="text-slate-500">No purchase invoices linked yet.</p>
                ) : (
                  invoices
                    .filter((i) => i.partyId === selectedSupplier.id)
                    .map((inv) => (
                      <div
                        key={inv.id}
                        className="flex items-center justify-between rounded-lg border border-slate-100 p-2.5"
                      >
                        <span>
                          <strong>{inv.invoiceNumber}</strong> • Due {formatDate(inv.dueDate)}
                        </span>
                        <span className="flex items-center gap-2">
                          <strong>{formatINR(inv.totalAmount)}</strong>
                          <StatusBadge status={inv.status} />
                        </span>
                      </div>
                    ))
                )}
              </div>
            </div>

            <div>
              <p className="font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Uploaded Documents
              </p>
              {selectedSupplier.documents.length === 0 ? (
                <p className="text-slate-500">No documents uploaded.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {selectedSupplier.documents.map((d) => (
                    <span
                      key={d}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700"
                    >
                      <FileText className="h-3.5 w-3.5 text-emerald-600" />
                      {d}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Dialog>

      {/* AI Quotation Comparison Modal */}
      <Dialog
        open={compareOpen}
        onOpenChange={setCompareOpen}
        title="AI Supplier Quotation Comparison"
        description="Compares quoted price, delivery lead time, and quality rating."
        maxWidthClass="max-w-3xl"
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900">
            <p className="font-semibold flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              AI Recommendation: Apex Semiconductor & Components
            </p>
            <p className="mt-1 text-emerald-800/90">
              For <strong>Smart LED Driver 24W (1000 units)</strong>, Apex offers the best balance
              at <strong>₹1,45,000</strong> with <strong>4-day delivery</strong> and{' '}
              <strong>4.8/5 quality</strong> (vs Bharat Packaging at ₹1,38,000 but 8-day lead time).
            </p>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Supplier</TableHead>
                <TableHead>Item</TableHead>
                <TableHead className="text-right">Quoted Price</TableHead>
                <TableHead className="text-right">Delivery</TableHead>
                <TableHead className="text-right">Quality</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allQuotations.map((q) => (
                <TableRow key={q.id}>
                  <TableCell className="font-medium text-slate-900">{q.supplierName}</TableCell>
                  <TableCell className="text-xs">{q.item}</TableCell>
                  <TableCell className="text-right font-semibold">{formatINR(q.quotedPrice)}</TableCell>
                  <TableCell className="text-right">{q.deliveryDays} days</TableCell>
                  <TableCell className="text-right">
                    <span className="inline-flex items-center gap-1 font-medium text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {q.qualityRating}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Dialog>

      {/* Add Supplier Modal */}
      <Dialog open={addOpen} onOpenChange={setAddOpen} title="Add Supplier">
        <form onSubmit={handleAdd} className="space-y-3.5">
          <div className="space-y-1.5">
            <Label>Supplier Business Name *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Contact Person</Label>
              <Input value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>GSTIN</Label>
              <Input value={gstin} onChange={(e) => setGstin(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Address</Label>
            <Input value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Supplier</Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
