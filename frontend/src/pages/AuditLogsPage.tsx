import { History } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { ROLE_LABELS } from '@/auth/permissions'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

export function AuditLogsPage({ title = 'Audit Logs' }: { title?: string }) {
  const { auditLogs, role } = useApp()

  const visibleLogs =
    role === 'ADMIN'
      ? auditLogs.filter((l) => l.scope !== 'business')
      : role === 'ACCOUNTANT'
        ? auditLogs.filter((l) => l.scope === 'financial')
        : auditLogs

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        <p className="text-sm text-slate-500">
          Immutable activity trail scoped to your role permissions.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <History className="h-4 w-4 text-emerald-600" />
            Activity History ({visibleLogs.length})
          </CardTitle>
          <CardDescription>Showing events authorized for {ROLE_LABELS[role]}</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Module</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="text-xs text-slate-500 whitespace-nowrap">
                    {log.timestamp}
                  </TableCell>
                  <TableCell className="font-medium text-slate-900">{log.actor}</TableCell>
                  <TableCell className="text-xs">{ROLE_LABELS[log.role]}</TableCell>
                  <TableCell>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {log.module}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs text-slate-700">{log.action}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
