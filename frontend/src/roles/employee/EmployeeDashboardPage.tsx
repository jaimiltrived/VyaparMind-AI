import { useNavigate } from 'react-router-dom'
import { CheckCircle2, CheckSquare, Clock, FileText, Receipt, Users } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { formatDate, formatINR } from '@/lib/utils'
import { StatCard } from '@/components/common/StatCard'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function EmployeeDashboardPage() {
  const { user, tasks, customers, invoices, expenses, updateTaskStatus } = useApp()
  const navigate = useNavigate()

  const pendingTasks = tasks.filter((t) => t.status !== 'Completed')
  const completedTasks = tasks.filter((t) => t.status === 'Completed')
  const assignedCustomers = customers.filter((c) => c.assignedToUserId === user.id || !c.assignedToUserId)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Dashboard</h1>
          <p className="text-sm text-slate-500">
            Assigned tasks, permitted customer accounts, and expense submissions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate('/app/employee/expenses')}>
            <Receipt className="h-4 w-4 text-emerald-600" />
            Submit Expense
          </Button>
          <Button size="sm" onClick={() => navigate('/app/employee/tasks')}>
            View My Tasks
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="My Pending Tasks" value={String(pendingTasks.length)} icon={Clock} tone="amber" onClick={() => navigate('/app/employee/tasks')} />
        <StatCard title="Completed Tasks" value={String(completedTasks.length)} icon={CheckCircle2} tone="green" />
        <StatCard title="Assigned Customers" value={String(assignedCustomers.length)} icon={Users} tone="emerald" onClick={() => navigate('/app/employee/customers')} />
        <StatCard title="My Expense Entries" value={String(expenses.length)} icon={Receipt} tone="slate" onClick={() => navigate('/app/employee/expenses')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-emerald-600" />
              My Pending Tasks
            </CardTitle>
            <CardDescription>Mark tasks complete as you finish them</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {pendingTasks.length === 0 ? (
              <p className="text-xs text-slate-500">All assigned tasks are completed.</p>
            ) : (
              pendingTasks.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{t.title}</p>
                    <p className="text-slate-500">
                      Due {formatDate(t.dueDate)} • Priority: {t.priority}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateTaskStatus(t.id, 'Completed')}
                  >
                    Complete
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-emerald-600" />
              Recently Created Invoices
            </CardTitle>
            <CardDescription>Permitted invoice records</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {invoices.slice(0, 4).map((inv) => (
              <div
                key={inv.id}
                onClick={() => navigate(`/app/employee/invoices/${inv.id}`)}
                className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs cursor-pointer hover:bg-slate-50"
              >
                <div>
                  <p className="font-semibold text-slate-900">
                    {inv.invoiceNumber} • {inv.partyName}
                  </p>
                  <p className="text-slate-500">{formatINR(inv.totalAmount)}</p>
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
