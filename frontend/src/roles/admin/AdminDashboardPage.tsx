import { useNavigate } from 'react-router-dom'
import { CheckCircle2, FileText, History, Receipt, ShieldAlert, Truck, Users } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { formatINRCompact } from '@/lib/utils'
import { StatCard } from '@/components/common/StatCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function AdminDashboardPage() {
  const { activeBusiness, invoices, customers, suppliers, expenses, teamMembers, auditLogs } = useApp()
  const navigate = useNavigate()

  const operationalLogs = auditLogs.filter((l) => l.scope !== 'business')

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Operations Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            Daily business operations for {activeBusiness.name}. Ownership & billing remain restricted to the Owner.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate('/app/admin/team')}>
            <Users className="h-4 w-4 text-emerald-600" />
            Team ({teamMembers.length})
          </Button>
          <Button size="sm" onClick={() => navigate('/app/admin/invoices/new')}>
            Create Invoice
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active Invoices" value={String(invoices.length)} icon={FileText} tone="emerald" onClick={() => navigate('/app/admin/invoices')} />
        <StatCard title="Customers" value={String(customers.length)} icon={Users} tone="green" onClick={() => navigate('/app/admin/customers')} />
        <StatCard title="Suppliers" value={String(suppliers.length)} icon={Truck} tone="slate" onClick={() => navigate('/app/admin/suppliers')} />
        <StatCard title="Monthly Expenses" value={formatINRCompact(expenses.reduce((s, e) => s + e.amount, 0))} icon={Receipt} tone="amber" onClick={() => navigate('/app/admin/expenses')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Operational Queue
            </CardTitle>
            <CardDescription>Overdue invoices and pending expense reviews</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {invoices
              .filter((i) => i.status === 'Overdue' || i.status === 'Pending')
              .slice(0, 4)
              .map((inv) => (
                <div
                  key={inv.id}
                  onClick={() => navigate(`/app/admin/invoices/${inv.id}`)}
                  className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs cursor-pointer hover:bg-slate-50"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      {inv.invoiceNumber} • {inv.partyName}
                    </p>
                    <p className="text-slate-500">{inv.kind} Invoice</p>
                  </div>
                  <StatusBadge status={inv.status} />
                </div>
              ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <History className="h-4 w-4 text-emerald-600" />
                Operational Activity
              </CardTitle>
              <CardDescription>Recent team actions</CardDescription>
            </div>
            <Button size="sm" variant="outline" onClick={() => navigate('/app/admin/activity-logs')}>
              View All
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {operationalLogs.slice(0, 4).map((l) => (
              <div key={l.id} className="border-l-2 border-emerald-200 pl-3 text-xs">
                <p className="font-medium text-slate-900">{l.action}</p>
                <p className="text-[11px] text-slate-500">
                  {l.actor} • {l.timestamp}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
        <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0" />
        <span>
          <strong>Admin Scope:</strong> Subscription billing, ownership transfer, and Owner account removal are disabled for the Admin role.
        </span>
      </div>
    </div>
  )
}
