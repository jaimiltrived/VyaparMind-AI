import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowDownLeft,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  IndianRupee,
  Receipt,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { formatINR, formatINRCompact } from '@/lib/utils'
import { StatCard } from '@/components/common/StatCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function AccountantDashboardPage() {
  const { invoices, expenses, payments, reconcilePayment } = useApp()
  const navigate = useNavigate()

  const stats = useMemo(() => {
    const revenue = invoices
      .filter((i) => i.kind === 'Sales')
      .reduce((s, i) => s + i.totalAmount, 0)
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0)
    const pendingCount = invoices.filter((i) => i.status === 'Pending' || i.status === 'Overdue').length
    const receivables = invoices
      .filter((i) => i.kind === 'Sales' && i.status !== 'Paid' && i.status !== 'Draft')
      .reduce((s, i) => s + (i.totalAmount - i.paidAmount), 0)
    return { revenue, totalExpenses, pendingCount, receivables }
  }, [invoices, expenses])

  const unreconciledPayments = payments.filter((p) => !p.reconciled)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Financial Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            Accountant workspace for invoice verification, payment reconciliation, and GST reporting.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate('/app/accountant/tax-reports')}>
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            Tax & GST Reports
          </Button>
          <Button size="sm" onClick={() => navigate('/app/accountant/payments')}>
            Reconcile Payments
          </Button>
        </div>
      </div>

      {/* Accountant KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Revenue" value={formatINRCompact(stats.revenue)} icon={IndianRupee} tone="emerald" />
        <StatCard title="Expenses" value={formatINRCompact(stats.totalExpenses)} icon={Receipt} tone="slate" />
        <StatCard title="Pending Invoices" value={String(stats.pendingCount)} icon={Clock} tone="amber" onClick={() => navigate('/app/accountant/sales-invoices')} />
        <StatCard title="Receivables" value={formatINRCompact(stats.receivables)} icon={ArrowDownLeft} tone="red" onClick={() => navigate('/app/accountant/receivables')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Reconciliation Queue */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Reconciliation Queue</CardTitle>
            <CardDescription>Verify bank/UPI entries against ledger invoices</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {unreconciledPayments.length === 0 ? (
              <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50/60 p-4 text-xs text-green-800">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                All recorded payments are reconciled.
              </div>
            ) : (
              unreconciledPayments.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {p.transactionId} • {p.partyName}
                    </p>
                    <p className="text-slate-500">
                      {p.method} • {formatINR(p.amount)}
                    </p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => reconcilePayment(p.id)}>
                    Reconcile
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Invoice Verification */}
        <Card>
          <CardHeader>
            <CardTitle>Invoices Pending Verification</CardTitle>
            <CardDescription>Review GST amounts and payment statuses</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {invoices
              .filter((i) => i.status !== 'Paid')
              .slice(0, 4)
              .map((inv) => (
                <div
                  key={inv.id}
                  onClick={() => navigate(`/app/accountant/invoices/${inv.id}`)}
                  className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs cursor-pointer hover:bg-slate-50"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {inv.invoiceNumber} • {inv.partyName}
                    </p>
                    <p className="text-slate-500">
                      GST: {formatINR(inv.gstAmount)} • Total: {formatINR(inv.totalAmount)}
                    </p>
                  </div>
                  <StatusBadge status={inv.status} />
                </div>
              ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
