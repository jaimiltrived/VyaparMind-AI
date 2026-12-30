import { useState } from 'react'
import { Plus, Shield, Trash2, Users } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { ROLE_LABELS } from '@/auth/permissions'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Label, Select } from '@/components/ui/input'
import type { UserRole } from '@/types'

export function TeamManagementPage({ showRolesMatrix = false }: { showRolesMatrix?: boolean }) {
  const { role: currentRole, teamMembers, inviteTeamMember, removeTeamMember, updateMemberRole } =
    useApp()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [memberRole, setMemberRole] = useState<Exclude<UserRole, 'SUPER_ADMIN'>>('EMPLOYEE')

  const isOwner = currentRole === 'OWNER'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {showRolesMatrix ? 'Roles & Permissions' : 'Team Management'}
        </h1>
        <p className="text-sm text-slate-500">
          {isOwner
            ? 'Invite team members, assign roles, and configure business access.'
            : 'Invite operational team members. Owner accounts and ownership roles cannot be modified by Admin.'}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="h-4 w-4 text-emerald-600" />
            Invite Team Member
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!name || !email) return
              inviteTeamMember(name, email, memberRole)
              setName('')
              setEmail('')
            }}
            className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div className="space-y-1">
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" required />
            </div>
            <div className="space-y-1">
              <Label>Email</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="user@company.in" required />
            </div>
            <div className="space-y-1">
              <Label>Role</Label>
              <Select
                value={memberRole}
                onChange={(e) => setMemberRole(e.target.value as Exclude<UserRole, 'SUPER_ADMIN'>)}
              >
                {isOwner && <option value="ADMIN">Admin</option>}
                <option value="ACCOUNTANT">Accountant</option>
                <option value="EMPLOYEE">Employee</option>
              </Select>
            </div>
            <Button type="submit">
              <Plus className="h-4 w-4" />
              Send Invite
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Active & Invited Members ({teamMembers.length})</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-slate-100 p-0">
          {teamMembers.map((m) => {
            const canModify = m.role !== 'OWNER' && (isOwner || m.role !== 'ADMIN')
            return (
              <div key={m.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 text-xs">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{m.name}</p>
                  <p className="text-slate-500">
                    {m.email} • Last active: {m.lastActive}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  {canModify && isOwner ? (
                    <Select
                      value={m.role}
                      onChange={(e) =>
                        updateMemberRole(m.id, e.target.value as Exclude<UserRole, 'SUPER_ADMIN'>)
                      }
                      className="w-36 h-8 text-xs"
                    >
                      <option value="ADMIN">Admin</option>
                      <option value="ACCOUNTANT">Accountant</option>
                      <option value="EMPLOYEE">Employee</option>
                    </Select>
                  ) : (
                    <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700">
                      {ROLE_LABELS[m.role]}
                    </span>
                  )}
                  <StatusBadge status={m.status} />
                  {canModify && (
                    <button
                      type="button"
                      onClick={() => removeTeamMember(m.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label="Remove member"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>

      {showRolesMatrix && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Shield className="h-4 w-4 text-emerald-600" />
              Role Permission Matrix
            </CardTitle>
            <CardDescription>Spring Security + RBAC enforced on backend APIs</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {[
              { role: 'Owner', scope: 'Full business control, subscription, roles, approvals, audit logs.' },
              { role: 'Admin', scope: 'Operations, team invites, invoices/customers/suppliers. No billing or ownership.' },
              { role: 'Accountant', scope: 'Sales/purchase invoices, reconciliation, GST reports, cash flow.' },
              { role: 'Employee', scope: 'Assigned tasks, assigned customers, expense submissions, permitted docs.' },
            ].map((item) => (
              <div key={item.role} className="rounded-xl border border-slate-200 p-4">
                <p className="font-semibold text-slate-900">{item.role}</p>
                <p className="mt-1 text-slate-500">{item.scope}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
