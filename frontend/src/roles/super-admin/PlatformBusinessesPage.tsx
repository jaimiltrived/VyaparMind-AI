import { useState } from 'react'
import { Building2, Eye, Search, ShieldAlert } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { formatDate, formatINR } from '@/lib/utils'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Input, Label, Textarea } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { PlatformBusinessRecord } from '@/types'

export function PlatformBusinessesPage() {
  const { platformBusinesses, logAuditEvent, pushToast } = useApp()
  const [search, setSearch] = useState('')
  const [selectedBiz, setSelectedBiz] = useState<PlatformBusinessRecord | null>(null)
  const [supportReason, setSupportReason] = useState('')

  const filtered = platformBusinesses.filter(
    (b) =>
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.ownerEmail.toLowerCase().includes(search.toLowerCase())
  )

  const handleRequestSupportAccess = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedBiz || !supportReason.trim()) return
    logAuditEvent(
      `Authorized support access to ${selectedBiz.name} (Reason: ${supportReason.trim()})`,
      'Platform Support Access',
      'platform'
    )
    pushToast({
      title: 'Support access logged',
      description: `Audit entry recorded for ${selectedBiz.name}.`,
      variant: 'success',
    })
    setSelectedBiz(null)
    setSupportReason('')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Registered Businesses
        </h1>
        <p className="text-sm text-slate-500">
          Tenant metadata, subscription plans, and audited support access.
        </p>
      </div>

      <Card>
        <div className="border-b border-slate-100 p-4 flex items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search business or owner email..."
              className="pl-9"
            />
          </div>
          <span className="text-xs text-slate-500">Metadata only — financial ledgers hidden</span>
        </div>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Business</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead className="text-right">Users</TableHead>
                <TableHead className="text-right">MRR</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((b) => (
                <TableRow key={b.id}>
                  <TableCell className="font-semibold text-slate-900 flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-emerald-600" />
                    {b.name}
                  </TableCell>
                  <TableCell>
                    <div className="text-xs font-medium text-slate-800">{b.ownerName}</div>
                    <div className="text-[11px] text-slate-400">{b.ownerEmail}</div>
                  </TableCell>
                  <TableCell>{b.plan}</TableCell>
                  <TableCell className="text-right">{b.usersCount}</TableCell>
                  <TableCell className="text-right font-medium">{formatINR(b.mrr)}</TableCell>
                  <TableCell>{formatDate(b.joinedAt)}</TableCell>
                  <TableCell>
                    <StatusBadge
                      status={
                        b.status === 'Active'
                          ? 'Active'
                          : b.status === 'Trial'
                            ? 'Pending'
                            : 'Overdue'
                      }
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="outline" onClick={() => setSelectedBiz(b)}>
                      <Eye className="h-3.5 w-3.5" />
                      Inspect
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(selectedBiz)}
        onOpenChange={(o) => !o && setSelectedBiz(null)}
        title={selectedBiz?.name ?? 'Business Metadata'}
        description="Super Admin Controlled Support Access"
      >
        {selectedBiz && (
          <form onSubmit={handleRequestSupportAccess} className="space-y-4 text-xs">
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900 flex items-start gap-2">
              <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                You cannot casually browse customer financial records. Enter an authorized support
                ticket ID and reason to log an audited session.
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div>
                <p className="text-slate-500">Plan</p>
                <p className="font-semibold text-slate-900">{selectedBiz.plan}</p>
              </div>
              <div>
                <p className="text-slate-500">Seats</p>
                <p className="font-semibold text-slate-900">{selectedBiz.usersCount} users</p>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Authorization Reason / Ticket ID *</Label>
              <Textarea
                value={supportReason}
                onChange={(e) => setSupportReason(e.target.value)}
                placeholder="e.g. Ticket #SUP-4092 — customer requested GST export troubleshooting"
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setSelectedBiz(null)}>
                Cancel
              </Button>
              <Button type="submit">Log & Grant Support Access</Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  )
}
