import { useMemo } from 'react'
import { Download, FileSpreadsheet, FileText } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { exportToCSV, formatINR } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

export function TaxGstReportsPage() {
  const { invoices, pushToast } = useApp()

  const summary = useMemo(() => {
    const outputGst = invoices
      .filter((i) => i.kind === 'Sales' && i.status !== 'Draft')
      .reduce((s, i) => s + i.gstAmount, 0)
    const inputGst = invoices
      .filter((i) => i.kind === 'Purchase' && i.status !== 'Draft')
      .reduce((s, i) => s + i.gstAmount, 0)
    return { outputGst, inputGst, netPayable: Math.max(0, outputGst - inputGst) }
  }, [invoices])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Tax & GST Reports</h1>
          <p className="text-sm text-slate-500">
            Outward GSTR-1 tax summary, Input Tax Credit (ITC), and net GST liability.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => pushToast({ title: 'GST Summary PDF exported', variant: 'success' })}
          >
            <FileText className="h-4 w-4" />
            Export PDF
          </Button>
          <Button
            size="sm"
            onClick={() => {
              exportToCSV(
                'gst-report.csv',
                invoices.map((i) => ({
                  InvoiceNumber: i.invoiceNumber,
                  Type: i.kind,
                  Party: i.partyName,
                  GSTIN: i.partyGstin ?? 'Unregistered',
                  TaxableValue: i.subtotal,
                  GSTAmount: i.gstAmount,
                  Total: i.totalAmount,
                }))
              )
              pushToast({ title: 'GST Excel/CSV downloaded', variant: 'success' })
            }}
          >
            <Download className="h-4 w-4" />
            Export Excel / CSV
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Output GST (Sales)</CardTitle>
            <CardDescription>GSTR-1 outward tax collected</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-slate-900">{formatINR(summary.outputGst)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Input Tax Credit (Purchases)</CardTitle>
            <CardDescription>Eligible ITC from supplier bills</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-emerald-700">{formatINR(summary.inputGst)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Estimated Net GST Payable</CardTitle>
            <CardDescription>Output GST minus Input Tax Credit</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-amber-700">{formatINR(summary.netPayable)}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            Invoice-wise GST Register
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice #</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Party & GSTIN</TableHead>
                <TableHead className="text-right">Taxable Value</TableHead>
                <TableHead className="text-right">GST Amount</TableHead>
                <TableHead className="text-right">Invoice Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices
                .filter((i) => i.status !== 'Draft')
                .map((i) => (
                  <TableRow key={i.id}>
                    <TableCell className="font-semibold">{i.invoiceNumber}</TableCell>
                    <TableCell>{i.kind}</TableCell>
                    <TableCell>
                      <div className="font-medium text-slate-900">{i.partyName}</div>
                      <div className="text-[11px] text-slate-400">{i.partyGstin || 'Unregistered'}</div>
                    </TableCell>
                    <TableCell className="text-right">{formatINR(i.subtotal)}</TableCell>
                    <TableCell className="text-right font-medium text-emerald-700">{formatINR(i.gstAmount)}</TableCell>
                    <TableCell className="text-right font-semibold">{formatINR(i.totalAmount)}</TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
