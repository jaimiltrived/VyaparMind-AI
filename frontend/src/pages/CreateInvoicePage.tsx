import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Download, Plus, Save, Send, Trash2 } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { formatINR } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Label, Select, Textarea } from '@/components/ui/input'
import type { InvoiceKind, InvoiceLineItem } from '@/types'

export function CreateInvoicePage() {
  const { role, customers, suppliers, invoices, addInvoice, pushToast } = useApp()
  const navigate = useNavigate()
  const rolePrefix =
    role === 'OWNER'
      ? '/app/owner'
      : role === 'ADMIN'
        ? '/app/admin'
        : role === 'ACCOUNTANT'
          ? '/app/accountant'
          : '/app/employee'

  const [kind, setKind] = useState<InvoiceKind>('Sales')
  const [partyId, setPartyId] = useState<string>(customers[0]?.id ?? '')
  const [invoiceNumber, setInvoiceNumber] = useState(`INV-${107 + invoices.length}`)
  const [invoiceDate, setInvoiceDate] = useState('2026-12-30')
  const [dueDate, setDueDate] = useState('2027-01-14')
  const [discount, setDiscount] = useState(0)
  const [notes, setNotes] = useState('Thank you for your business.')
  const [terms, setTerms] = useState('Payment due within 15 days of invoice date.')
  const [items, setItems] = useState<InvoiceLineItem[]>([
    { id: '1', description: 'Smart LED Panel 36W', hsnSac: '8539', quantity: 5, unitPrice: 4500, gstRate: 18 },
  ])

  const parties = kind === 'Sales' ? customers : suppliers

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, it) => sum + it.quantity * it.unitPrice, 0)
    const taxableBase = Math.max(0, subtotal - discount)
    const gstAmount = items.reduce((sum, it) => {
      const ratio = subtotal > 0 ? (it.quantity * it.unitPrice) / subtotal : 0
      const itemTaxable = taxableBase * ratio
      return sum + Math.round((itemTaxable * it.gstRate) / 100)
    }, 0)
    const totalAmount = taxableBase + gstAmount
    return { subtotal, gstAmount, totalAmount }
  }, [items, discount])

  const addLineItem = () => {
    setItems((prev) => [
      ...prev,
      { id: String(Date.now()), description: '', hsnSac: '', quantity: 1, unitPrice: 0, gstRate: 18 },
    ])
  }

  const updateItem = (id: string, field: keyof InvoiceLineItem, value: string | number) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, [field]: value } : it)))
  }

  const removeItem = (id: string) => {
    if (items.length <= 1) return
    setItems((prev) => prev.filter((it) => it.id !== id))
  }

  const handleSave = (status: 'Draft' | 'Pending') => {
    const selectedParty = parties.find((p) => p.id === partyId) ?? parties[0]
    if (!selectedParty) {
      pushToast({ title: 'Please add a customer or supplier first', variant: 'warning' })
      return
    }
    const created = addInvoice({
      invoiceNumber,
      kind,
      partyId: selectedParty.id,
      partyName: selectedParty.name,
      partyGstin: selectedParty.gstin,
      invoiceDate,
      dueDate,
      items,
      discount,
      subtotal: totals.subtotal,
      gstAmount: totals.gstAmount,
      totalAmount: totals.totalAmount,
      paidAmount: 0,
      status,
      notes,
      terms,
    })
    navigate(`${rolePrefix}/invoices/${created.id}`)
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
            <h1 className="text-xl font-bold text-slate-900">Create Invoice</h1>
            <p className="text-xs text-slate-500">Auto-calculated GST, line items, and PDF export</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => pushToast({ title: `Preview PDF generated for ${invoiceNumber}`, variant: 'success' })}
          >
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleSave('Draft')}>
            <Save className="h-4 w-4" />
            Save Draft
          </Button>
          <Button size="sm" onClick={() => handleSave('Pending')}>
            <Send className="h-4 w-4" />
            Create Invoice
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Invoice Details & Line Items</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label>Invoice Type</Label>
                <Select
                  value={kind}
                  onChange={(e) => {
                    const nextKind = e.target.value as InvoiceKind
                    setKind(nextKind)
                    const nextList = nextKind === 'Sales' ? customers : suppliers
                    setPartyId(nextList[0]?.id ?? '')
                  }}
                >
                  <option value="Sales">Sales Invoice</option>
                  <option value="Purchase">Purchase Invoice</option>
                </Select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>{kind === 'Sales' ? 'Customer' : 'Supplier'}</Label>
                <Select value={partyId} onChange={(e) => setPartyId(e.target.value)}>
                  {parties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.gstin})
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Invoice Number</Label>
                <Input value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Invoice Date</Label>
                <Input type="date" value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Due Date</Label>
                <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
            </div>

            {/* Line Items */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Products / Services
                </Label>
                <Button type="button" size="sm" variant="outline" onClick={addLineItem}>
                  <Plus className="h-3.5 w-3.5" />
                  Add Item
                </Button>
              </div>

              <div className="space-y-2.5">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-12 gap-2 items-end rounded-xl border border-slate-200 bg-slate-50/50 p-3"
                  >
                    <div className="col-span-12 sm:col-span-4 space-y-1">
                      <Label>Description</Label>
                      <Input
                        value={item.description}
                        onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                        placeholder="Product or service name"
                      />
                    </div>
                    <div className="col-span-4 sm:col-span-2 space-y-1">
                      <Label>Qty</Label>
                      <Input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) => updateItem(item.id, 'quantity', Number(e.target.value))}
                      />
                    </div>
                    <div className="col-span-4 sm:col-span-3 space-y-1">
                      <Label>Unit Price (₹)</Label>
                      <Input
                        type="number"
                        min={0}
                        value={item.unitPrice}
                        onChange={(e) => updateItem(item.id, 'unitPrice', Number(e.target.value))}
                      />
                    </div>
                    <div className="col-span-3 sm:col-span-2 space-y-1">
                      <Label>GST %</Label>
                      <Select
                        value={item.gstRate}
                        onChange={(e) => updateItem(item.id, 'gstRate', Number(e.target.value))}
                      >
                        <option value={0}>0%</option>
                        <option value={5}>5%</option>
                        <option value={12}>12%</option>
                        <option value={18}>18%</option>
                        <option value={28}>28%</option>
                      </Select>
                    </div>
                    <div className="col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        aria-label="Remove line item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Notes</Label>
                <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Terms & Conditions</Label>
                <Textarea value={terms} onChange={(e) => setTerms(e.target.value)} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Summary Card */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Tax & Total Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Discount (INR)</Label>
              <Input
                type="number"
                min={0}
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value))}
              />
            </div>
            <div className="space-y-2 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatINR(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Discount</span>
                <span>-{formatINR(discount)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>GST (Calculated)</span>
                <span>{formatINR(totals.gstAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
                <span>Grand Total</span>
                <span className="text-emerald-700">{formatINR(totals.totalAmount)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
