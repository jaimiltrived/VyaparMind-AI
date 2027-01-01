import { useNavigate } from 'react-router-dom'
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { formatDate, formatINR } from '@/lib/utils'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

export function ReceivablesPayablesPage({ mode }: { mode: 'receivables' | 'payables' }) {
  const { invoices } = useApp()
  const navigate = useNavigate()

  const list = invoices.filter(
    (i) =>
      i.kind === (mode === 'receivables' ? 'Sales' : 'Purchase') &&
      i.status !== 'Paid' &&
      i.status !== 'Draft'
  )
  const totalOutstanding = list.reduce((s, i) => s + (i.totalAmount - i.paidAmount), 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {mode === 'receivables' ? 'Receivables' : 'Payables'}
          </h1>
          <p className="text-sm text-slate-500">
            {mode === 'receivables'
              ? 'Track outstanding customer balances and overdue invoices.'
              : 'Track outstanding supplier bills and upcoming payment due dates.'}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-right">
          <p className="text-[11px] text-slate-500">Total Outstanding</p>
          <p className="text-lg font-bold text-amber-700">{formatINR(totalOutstanding)}</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            {mode === 'receivables' ? (
              <ArrowDownLeft className="h-4 w-4 text-emerald-600" />
            ) : (
              <ArrowUpRight className="h-4 w-4 text-red-600" />
            )}
            Open {mode === 'receivables' ? 'Customer' : 'Supplier'} Balances ({list.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice #</TableHead>
                <TableHead>Party</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Balance Due</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.map((inv) => (
                <TableRow
                  key={inv.id}
                  className="cursor-pointer"
                  onClick={() => navigate(`/app/accountant/invoices/${inv.id}`)}
                >
                  <TableCell className="font-semibold">{inv.invoiceNumber}</TableCell>
                  <TableCell>{inv.partyName}</TableCell>
                  <TableCell>{formatDate(inv.dueDate)}</TableCell>
                  <TableCell className="text-right">{formatINR(inv.totalAmount)}</TableCell>
                  <TableCell className="text-right font-bold text-amber-700">
                    {formatINR(inv.totalAmount - inv.paidAmount)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={inv.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
