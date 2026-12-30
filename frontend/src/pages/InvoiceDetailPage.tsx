import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  History,
  Paperclip,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { formatDate, formatINR } from '@/lib/utils'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Input, Label, Select } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { PaymentMethod } from '@/types'

export function InvoiceDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { invoices, payments, activeBusiness, recordPayment, updateInvoiceStatus, pushToast } =
    useApp()

  const invoice = invoices.find((i) => i.id === id)
  const [payOpen, setPayOpen] = useState(false)
  const [payAmount, setPayAmount] = useState('')
  const [payMethod, setPayMethod] = useState<PaymentMethod>('UPI')

  if (!invoice) {
    return (
      <div className="space-y-4">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
          Back to Invoices
        </Button>
        <Card>
          <CardContent className="p-8 text-center text-sm text-slate-600">
            Invoice not found in {activeBusiness.name}.
          </CardContent>
        </Card>
      </div>
    )
  }

  const invoicePayments = payments.filter((p) => p.invoiceId === invoice.id)
  const balanceDue = Math.max(0, invoice.totalAmount - invoice.paidAmount)

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault()
    const amount = Number(payAmount)
    if (!amount || amount <= 0) return
    recordPayment({
      direction: invoice.kind === 'Sales' ? 'Incoming' : 'Outgoing',
      partyId: invoice.partyId,
      partyName: invoice.partyName,
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      amount,
      method: payMethod,
      date: new Date().toISOString().slice(0, 10),
      status: 'Completed',
      referenceNote: `Recorded from ${invoice.invoiceNumber}`,
    })
    setPayOpen(false)
    setPayAmount('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold text-slate-900">{invoice.invoiceNumber}</h1>
              <StatusBadge status={invoice.status} />
            </div>
            <p className="text-xs text-slate-500">
              {invoice.kind} Invoice • Issued {formatDate(invoice.invoiceDate)} • Due{' '}
              {formatDate(invoice.dueDate)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {balanceDue > 0 && (
            <Button
              size="sm"
              onClick={() => {
                setPayAmount(String(balanceDue))
                setPayOpen(true)
              }}
            >
              <CreditCard className="h-4 w-4" />
              Record Payment
            </Button>
          )}
          {invoice.status !== 'Paid' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => updateInvoiceStatus(invoice.id, 'Paid')}
            >
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              Mark as Paid
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              pushToast({ title: `Downloaded ${invoice.invoiceNumber}.pdf`, variant: 'success' })
            }
          >
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Invoice Sheet */}
        <Card className="lg:col-span-2">
          <CardContent className="p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-b border-slate-100 pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  From
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">{activeBusiness.name}</p>
                <p className="text-xs text-slate-600">{activeBusiness.address}</p>
                <p className="mt-1 text-xs font-medium text-slate-700">
                  GSTIN: {activeBusiness.gstin}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {invoice.kind === 'Sales' ? 'Bill To (Customer)' : 'Supplier'}
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">{invoice.partyName}</p>
                <p className="mt-1 text-xs font-medium text-slate-700">
                  GSTIN: {invoice.partyGstin || 'Unregistered'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Invoice Date: {formatDate(invoice.invoiceDate)} | Due: {formatDate(invoice.dueDate)}
                </p>
              </div>
            </div>

            {/* Line Items */}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item / Service</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Unit Price</TableHead>
                  <TableHead className="text-right">GST</TableHead>
                  <TableHead className="text-right">Line Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoice.items.map((item) => {
                  const base = item.quantity * item.unitPrice
                  const tax = Math.round((base * item.gstRate) / 100)
                  return (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="font-medium text-slate-900">{item.description}</div>
                        {item.hsnSac && (
                          <div className="text-[11px] text-slate-400">HSN/SAC: {item.hsnSac}</div>
                        )}
                      </TableCell>
                      <TableCell className="text-right">{item.quantity}</TableCell>
                      <TableCell className="text-right">{formatINR(item.unitPrice)}</TableCell>
                      <TableCell className="text-right">{item.gstRate}%</TableCell>
                      <TableCell className="text-right font-semibold text-slate-900">
                        {formatINR(base + tax)}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>

            {/* Totals */}
            <div className="flex flex-col sm:flex-row justify-between gap-6 border-t border-slate-100 pt-5">
              <div className="space-y-2 text-xs text-slate-600 max-w-sm">
                {invoice.notes && (
                  <div>
                    <span className="font-semibold text-slate-800">Notes: </span>
                    {invoice.notes}
                  </div>
                )}
                {invoice.terms && (
                  <div>
                    <span className="font-semibold text-slate-800">Terms: </span>
                    {invoice.terms}
                  </div>
                )}
              </div>
              <div className="w-full sm:w-64 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatINR(invoice.subtotal)}</span>
                </div>
                {invoice.discount > 0 && (
                  <div className="flex justify-between text-green-700">
                    <span>Discount</span>
                    <span>-{formatINR(invoice.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>GST Total</span>
                  <span>{formatINR(invoice.gstAmount)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
                  <span>Grand Total</span>
                  <span>{formatINR(invoice.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-xs text-emerald-700">
                  <span>Paid</span>
                  <span>{formatINR(invoice.paidAmount)}</span>
                </div>
                <div className="flex justify-between text-xs font-semibold text-amber-700">
                  <span>Balance Due</span>
                  <span>{formatINR(balanceDue)}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Side Column: Document, Payments, Audit */}
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Paperclip className="h-4 w-4 text-emerald-600" />
                Uploaded Document
              </CardTitle>
            </CardHeader>
            <CardContent>
              {invoice.documentName ? (
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span className="truncate text-xs font-medium text-slate-800">
                      {invoice.documentName}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      pushToast({ title: `Opened ${invoice.documentName}`, variant: 'success' })
                    }
                  >
                    <Download className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ) : (
                <p className="text-xs text-slate-500">No source file attached to this invoice.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <CreditCard className="h-4 w-4 text-emerald-600" />
                Payment History
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {invoicePayments.length === 0 ? (
                <p className="text-xs text-slate-500">No payments recorded against this invoice yet.</p>
              ) : (
                invoicePayments.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 p-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{p.transactionId}</p>
                      <p className="text-slate-500">
                        {p.method} • {formatDate(p.date)}
                      </p>
                    </div>
                    <span className="font-bold text-green-700">{formatINR(p.amount)}</span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <History className="h-4 w-4 text-emerald-600" />
                Activity & Audit History
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {invoice.auditLog.map((entry) => (
                <div key={entry.id} className="border-l-2 border-emerald-200 pl-3 text-xs">
                  <p className="font-medium text-slate-800">{entry.action}</p>
                  <p className="text-[11px] text-slate-400">
                    {entry.actor} • {entry.timestamp}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog
        open={payOpen}
        onOpenChange={setPayOpen}
        title={`Record Payment for ${invoice.invoiceNumber}`}
        description="Note: Recording a payment updates your ledger; bank transfer happens separately."
      >
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="pay-amount">Amount (INR)</Label>
            <Input
              id="pay-amount"
              type="number"
              min={1}
              max={balanceDue}
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pay-method">Payment Method</Label>
            <Select
              id="pay-method"
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
            >
              <option value="UPI">UPI</option>
              <option value="NEFT/RTGS">NEFT/RTGS</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Card">Card</option>
              <option value="Cash">Cash</option>
              <option value="Cheque">Cheque</option>
            </Select>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setPayOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Payment</Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
