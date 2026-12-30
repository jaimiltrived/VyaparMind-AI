import { useState } from 'react'
import {
  Bell,
  Building2,
  CreditCard,
  Link2,
  Palette,
  Plus,
  Shield,
  Sparkles,
  Trash2,
  User,
  Users,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Label, Select } from '@/components/ui/input'
import type { UserRole } from '@/types'

type SettingsTab =
  | 'profile'
  | 'business'
  | 'team'
  | 'roles'
  | 'notifications'
  | 'security'
  | 'ai'
  | 'integrations'
  | 'subscription'
  | 'appearance'

const TABS: { id: SettingsTab; label: string; icon: typeof User }[] = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'business', label: 'Business', icon: Building2 },
  { id: 'team', label: 'Team Members', icon: Users },
  { id: 'roles', label: 'Roles & Permissions', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'ai', label: 'AI Preferences', icon: Sparkles },
  { id: 'integrations', label: 'Integrations', icon: Link2 },
  { id: 'subscription', label: 'Subscription', icon: CreditCard },
  { id: 'appearance', label: 'Appearance', icon: Palette },
]

export function SettingsPage() {
  const {
    user,
    activeBusiness,
    teamMembers,
    updateUser,
    updateBusiness,
    inviteTeamMember,
    removeTeamMember,
    pushToast,
  } = useApp()

  const [activeTab, setActiveTab] = useState<SettingsTab>('profile')
  const [userName, setUserName] = useState(user.name)
  const [userPhone, setUserPhone] = useState(user.phone)
  const [bizName, setBizName] = useState(activeBusiness.name)
  const [bizGstin, setBizGstin] = useState(activeBusiness.gstin)
  const [bizAddress, setBizAddress] = useState(activeBusiness.address)

  const [inviteName, setInviteName] = useState('')
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<Exclude<UserRole, 'SUPER_ADMIN'>>('ACCOUNTANT')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500">
          Manage your profile, business account, team permissions, AI preferences, and billing.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Settings Menu */}
        <Card className="lg:col-span-3 h-fit">
          <CardContent className="p-2 space-y-1">
            {TABS.map((t) => {
              const Icon = t.icon
              const active = activeTab === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? 'text-emerald-600' : 'text-slate-400'}`} />
                  {t.label}
                </button>
              )
            })}
          </CardContent>
        </Card>

        {/* Right Settings Content */}
        <div className="lg:col-span-9">
          {activeTab === 'profile' && (
            <Card>
              <CardHeader>
                <CardTitle>Personal Profile</CardTitle>
                <CardDescription>Update your account name, email, and contact number</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 max-w-lg">
                <div className="space-y-1.5">
                  <Label>Full Name</Label>
                  <Input value={userName} onChange={(e) => setUserName(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Email Address</Label>
                  <Input value={user.email} disabled />
                </div>
                <div className="space-y-1.5">
                  <Label>Phone Number</Label>
                  <Input value={userPhone} onChange={(e) => setUserPhone(e.target.value)} />
                </div>
                <Button onClick={() => updateUser({ name: userName, phone: userPhone })}>
                  Save Profile
                </Button>
              </CardContent>
            </Card>
          )}

          {activeTab === 'business' && (
            <Card>
              <CardHeader>
                <CardTitle>Business Details</CardTitle>
                <CardDescription>Used on GST invoices and financial reports</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 max-w-lg">
                <div className="space-y-1.5">
                  <Label>Business Name</Label>
                  <Input value={bizName} onChange={(e) => setBizName(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>GSTIN</Label>
                  <Input value={bizGstin} onChange={(e) => setBizGstin(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Registered Address</Label>
                  <Input value={bizAddress} onChange={(e) => setBizAddress(e.target.value)} />
                </div>
                <Button
                  onClick={() =>
                    updateBusiness({ name: bizName, gstin: bizGstin, address: bizAddress })
                  }
                >
                  Update Business Info
                </Button>
              </CardContent>
            </Card>
          )}

          {activeTab === 'team' && (
            <Card>
              <CardHeader>
                <CardTitle>Team Members</CardTitle>
                <CardDescription>Invite and manage access for your business workspace</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (!inviteName || !inviteEmail) return
                    inviteTeamMember(inviteName, inviteEmail, inviteRole)
                    setInviteName('')
                    setInviteEmail('')
                  }}
                  className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end"
                >
                  <div className="space-y-1">
                    <Label>Name</Label>
                    <Input value={inviteName} onChange={(e) => setInviteName(e.target.value)} placeholder="Full name" />
                  </div>
                  <div className="space-y-1">
                    <Label>Email</Label>
                    <Input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="name@company.in" />
                  </div>
                  <div className="space-y-1">
                    <Label>Role</Label>
                    <Select value={inviteRole} onChange={(e) => setInviteRole(e.target.value as Exclude<UserRole, 'SUPER_ADMIN'>)}>
                      <option value="ADMIN">Admin</option>
                      <option value="ACCOUNTANT">Accountant</option>
                      <option value="EMPLOYEE">Employee</option>
                    </Select>
                  </div>
                  <Button type="submit">
                    <Plus className="h-4 w-4" />
                    Invite
                  </Button>
                </form>

                <div className="divide-y divide-slate-100 border rounded-xl">
                  {teamMembers.map((m) => (
                    <div key={m.id} className="flex items-center justify-between p-3 text-xs">
                      <div>
                        <p className="font-semibold text-slate-900">{m.name}</p>
                        <p className="text-slate-500">
                          {m.email} • {m.role}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={m.status} />
                        {m.role !== 'OWNER' && (
                          <button
                            type="button"
                            onClick={() => removeTeamMember(m.id)}
                            className="p-1 text-slate-400 hover:text-red-600"
                            aria-label="Remove member"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'roles' && (
            <Card>
              <CardHeader>
                <CardTitle>Roles & Permissions</CardTitle>
                <CardDescription>Access control levels across VyaparMind AI</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {[
                  { role: 'Owner', desc: 'Full billing, team, security, and financial ledger control.' },
                  { role: 'Admin', desc: 'Manage invoices, payments, customers, suppliers, and reports.' },
                  { role: 'Accountant', desc: 'Create/approve invoices, expenses, GST reports, and AI review.' },
                  { role: 'Employee', desc: 'Submit expenses and upload documents for review.' },
                ].map((r) => (
                  <div key={r.role} className="rounded-xl border border-slate-200 p-4">
                    <p className="font-semibold text-slate-900">{r.role}</p>
                    <p className="mt-1 text-slate-500">{r.desc}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {(activeTab === 'notifications' ||
            activeTab === 'security' ||
            activeTab === 'ai' ||
            activeTab === 'integrations' ||
            activeTab === 'subscription' ||
            activeTab === 'appearance') && (
            <Card>
              <CardHeader>
                <CardTitle className="capitalize">{activeTab} Settings</CardTitle>
                <CardDescription>Configure {activeTab} preferences for {activeBusiness.name}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-xs">
                {activeTab === 'appearance' ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                    <p className="font-semibold text-emerald-900">Light Theme Active (Emerald Accent)</p>
                    <p className="mt-1 text-emerald-800/80">
                      VyaparMind AI uses a clean light-mode workspace with high-contrast cards for
                      financial readability.
                    </p>
                  </div>
                ) : activeTab === 'subscription' ? (
                  <div className="rounded-xl border border-slate-200 p-4 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-slate-900">Growth Plan (₹1,999 / month)</p>
                      <p className="text-slate-500 mt-0.5">Includes AI Document Review, Cash Flow & 10 team seats</p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => pushToast({ title: 'Billing invoice downloaded', variant: 'success' })}>
                      Download Invoice
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5">
                      <div>
                        <p className="font-semibold text-slate-800">
                          {activeTab === 'ai'
                            ? 'Require human review before saving AI-extracted invoices'
                            : activeTab === 'integrations'
                              ? 'Enable Payment Gateway Webhook Sync (Razorpay / Cashfree)'
                              : activeTab === 'security'
                                ? 'Require Two-Factor Authentication for Owner & Admin'
                                : 'Send automated overdue payment reminders via email'}
                        </p>
                        <p className="text-slate-500 mt-0.5">Recommended for production workspaces</p>
                      </div>
                      <input type="checkbox" defaultChecked className="h-4 w-4 accent-emerald-600" />
                    </label>
                    <Button onClick={() => pushToast({ title: 'Preferences saved', variant: 'success' })}>
                      Save Preferences
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
