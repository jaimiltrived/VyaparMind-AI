import { CheckCircle2, Clock } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { formatDate } from '@/lib/utils'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function TasksPage() {
  const { tasks, updateTaskStatus } = useApp()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Tasks</h1>
        <p className="text-sm text-slate-500">
          Track assigned tasks, customer follow-ups, and deadlines.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Assigned Work ({tasks.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {task.status === 'Completed' ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                  ) : (
                    <Clock className="h-4 w-4 text-amber-600" />
                  )}
                  <p className="text-sm font-semibold text-slate-900">{task.title}</p>
                </div>
                <p className="text-xs text-slate-500">
                  {task.customerName ? `Customer: ${task.customerName} • ` : ''}
                  Due {formatDate(task.dueDate)} • Priority: {task.priority}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge
                  status={task.status === 'Completed' ? 'Completed' : 'Pending'}
                />
                {task.status !== 'Completed' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateTaskStatus(task.id, 'Completed')}
                  >
                    Mark Completed
                  </Button>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
