import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FilePlus2,
  FileText,
  FileUp,
  IndianRupee,
  Search,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { exportToCSV, formatDate, formatINR, formatINRCompact } from '@/lib/utils'
import { StatCard } from '@/components/common/StatCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { EmptyState } from '@/components/common/EmptyState'
import { DataTablePagination } from '@/components/common/DataTablePagination'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Input, Select } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs } from '@/components/ui/tabs'

export function InvoicesPage() {
  const { role, invoices, addDocumentReview, pushToast } = useApp()
  const navigate = useNavigate()
  const rolePrefix =
    role === 'OWNER'
      ? '/app/owner'
      : role === 'ADMIN'
        ? '/app/admin'
        : role === 'ACCOUNTANT'
          ? '/app/accountant'
          : '/app/employee'
  const [searchParams] = useSearchParams()

  const [search, setSearch] = useState(searchParams.get('q') ?? '')
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') ?? 'All')
  const [kindFilter, setKindFilter] = useState<'All' | 'Sales' | 'Purchase'>('All')
  const [page, setPage] = useState(1)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isExtracting, setIsExtracting] = useState(false)

  const pageSize = 6

  const summary = useMemo(() => {
    const total = invoices.length
    const paid = invoices.filter((i) => i.status === 'Paid').length
    const pending = invoices.filter((i) => i.status === 'Pending').length
    const overdue = invoices.filter((i) => i.status === 'Overdue').length
    const totalValue = invoices.reduce((s, i) => s + i.totalAmount, 0)
    return { total, paid, pending, overdue, totalValue }
  }, [invoices])

  const filtered = useMemo(() => {
    return invoices.filter((inv) => {
      if (kindFilter !== 'All' && inv.kind !== kindFilter) return false
      if (statusFilter !== 'All' && inv.status !== statusFilter) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        return (
          inv.invoiceNumber.toLowerCase().includes(q) ||
          inv.partyName.toLowerCase().includes(q) ||
          (inv.partyGstin ?? '').toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [invoices, kindFilter, statusFilter, search])

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  const handleAIExtract = () => {
    if (!selectedFile) return
    setIsExtracting(true)
    setTimeout(() => {
      const ext = selectedFile.name.split('.').pop()?.toUpperCase()
      const fileType = ext === 'JPG' || ext === 'JPEG' ? 'JPG' : ext === 'PNG' ? 'PNG' : 'PDF'
      addDocumentReview({
        fileName: selectedFile.name,
        fileType,
        uploadedAt: new Date().toLocaleString('en-IN'),
        status: 'Needs Review',
        overallConfidence: 93,
        fields: [
          { key: 'invoiceNumber', label: 'Invoice Number', value: 'INV-EXT-309', confidence: 95 },
          { key: 'vendorName', label: 'Party Name', value: 'Apex Semiconductor & Components', confidence: 94 },
          { key: 'invoiceDate', label: 'Invoice Date', value: '2026-12-30', confidence: 91 },
          { key: 'totalAmount', label: 'Total Amount (INR)', value: '48200', confidence: 92 },
        ],
        lineItems: [
          { description: 'Extracted Line Item (verify)', quantity: 10, unitPrice: 4085, gstRate: 18 },
        ],
      })
      setIsExtracting(false)
      setUploadOpen(false)
      setSelectedFile(null)
      navigate(`${rolePrefix}/documents`)
    }, 650)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Invoices</h1>
          <p className="text-sm text-slate-500">
            Manage sales and purchase invoices, GST totals, and AI document extraction.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setUploadOpen(true)}>
            <FileUp className="h-4 w-4 text-emerald-600" />
            AI Invoice Upload
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              exportToCSV(
                'invoices.csv',
                filtered.map((i) => ({
                  InvoiceNumber: i.invoiceNumber,
                  Type: i.kind,
                  Party: i.partyName,
                  InvoiceDate: i.invoiceDate,
                  DueDate: i.dueDate,
                  Amount: i.totalAmount,
                  Status: i.status,
                }))
              )
              pushToast({ title: 'Invoices exported to CSV', variant: 'success' })
            }}
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button size="sm" onClick={() => navigate(`${rolePrefix}/invoices/new`)}>
            <FilePlus2 className="h-4 w-4" />
            Create Invoice
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard title="Total Invoices" value={String(summary.total)} icon={FileText} tone="emerald" />
        <StatCard title="Paid Invoices" value={String(summary.paid)} icon={CheckCircle2} tone="green" />
        <StatCard title="Pending Invoices" value={String(summary.pending)} icon={Clock} tone="amber" />
        <StatCard title="Overdue Invoices" value={String(summary.overdue)} icon={AlertTriangle} tone="red" />
        <StatCard
          title="Total Invoice Value"
          value={formatINRCompact(summary.totalValue)}
          icon={IndianRupee}
          tone="slate"
        />
      </div>

      {/* Filters & Table */}
      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 p-4">
          <Tabs
            value={kindFilter}
            onChange={(val) => {
              setKindFilter(val)
              setPage(1)
            }}
            items={[
              { value: 'All', label: 'All', count: invoices.length },
              {
                value: 'Sales',
                label: 'Sales',
                count: invoices.filter((i) => i.kind === 'Sales').length,
              },
              {
                value: 'Purchase',
                label: 'Purchase',
                count: invoices.filter((i) => i.kind === 'Purchase').length,
              },
            ]}
          />

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-60">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                placeholder="Search invoice # or party..."
                className="pl-9"
              />
            </div>
            <Select
              aria-label="Filter by invoice status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setPage(1)
              }}
              className="w-36"
            >
              <option value="All">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Overdue">Overdue</option>
              <option value="Draft">Draft</option>
            </Select>
          </div>
        </div>

        <CardContent className="p-0">
          {paged.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={FileText}
                title="No matching invoices"
                description="Try clearing your search filters or create a new sales or purchase invoice."
                actionLabel="Create Invoice"
                onAction={() => navigate(`${rolePrefix}/invoices/new`)}
              />
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Customer / Supplier</TableHead>
                    <TableHead>Invoice Date</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paged.map((inv) => (
                    <TableRow
                      key={inv.id}
                      className="cursor-pointer"
                      onClick={() => navigate(`${rolePrefix}/invoices/${inv.id}`)}
                    >
                      <TableCell className="font-semibold text-slate-900">
                        {inv.invoiceNumber}
                        <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                          {inv.kind}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-slate-900">{inv.partyName}</div>
                        {inv.partyGstin && (
                          <div className="text-[11px] text-slate-400">GSTIN: {inv.partyGstin}</div>
                        )}
                      </TableCell>
                      <TableCell>{formatDate(inv.invoiceDate)}</TableCell>
                      <TableCell>{formatDate(inv.dueDate)}</TableCell>
                      <TableCell className="text-right font-semibold text-slate-900">
                        {formatINR(inv.totalAmount)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={inv.status} />
                      </TableCell>
                      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => navigate(`${rolePrefix}/invoices/${inv.id}`)}
                            title="View invoice"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              pushToast({
                                title: `Downloaded ${inv.invoiceNumber}.pdf`,
                                variant: 'success',
                              })
                            }
                            title="Download PDF"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </Button>
                        </div>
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

      {/* AI Invoice Upload Dialog */}
      <Dialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        title="AI Invoice Upload"
        description="Upload PDF, JPG, or PNG invoices. VyaparMind AI extracts fields for your review before saving."
      >
        <div className="space-y-4">
          <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-emerald-200 bg-emerald-50/40 p-8 text-center cursor-pointer hover:bg-emerald-50/70 transition-colors">
            <FileUp className="h-8 w-8 text-emerald-600" />
            <p className="mt-2 text-sm font-semibold text-slate-800">
              {selectedFile ? selectedFile.name : 'Click to select PDF, JPG, or PNG'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Extracted fields will open in AI Document Review with confidence scores
            </p>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="hidden"
              onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
            />
          </label>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setUploadOpen(false)}>
              Cancel
            </Button>
            <Button disabled={!selectedFile || isExtracting} onClick={handleAIExtract}>
              {isExtracting ? 'Extracting fields...' : 'Extract & Review'}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
