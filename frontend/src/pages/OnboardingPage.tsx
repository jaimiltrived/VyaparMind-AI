import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, CheckCircle2, Sparkles } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Label, Select } from '@/components/ui/input'
import type { UserRole } from '@/types'

export function OnboardingPage() {
  const { createBusiness, inviteTeamMember } = useApp()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [name, setName] = useState('')
  const [industry, setIndustry] = useState('Retail & Distribution')
  const [gstin, setGstin] = useState('')
  const [address, setAddress] = useState('')
  const [fiscalYear, setFiscalYear] = useState('April')
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<Exclude<UserRole, 'SUPER_ADMIN'>>('ACCOUNTANT')

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    createBusiness({
      name,
      industry,
      gstin: gstin || 'Pending GSTIN',
      address: address || 'India',
      fiscalYearStart: fiscalYear,
      onboardingCompleted: true,
    })
    if (inviteEmail.trim()) {
      inviteTeamMember(inviteEmail.split('@')[0], inviteEmail, inviteRole)
    }
    navigate('/dashboard')
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-4">
      <div className="text-center space-y-1.5">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <Sparkles className="h-3.5 w-3.5" />
          Business Onboarding
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Set up your business workspace</h1>
        <p className="text-sm text-slate-500">
          Every business account has strictly isolated invoices, customers, suppliers, and reports.
        </p>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-3 gap-2 text-xs font-medium">
        {[
          { n: 1, label: 'Business & GST' },
          { n: 2, label: 'Preferences' },
          { n: 3, label: 'Invite Team' },
        ].map((s) => (
          <div
            key={s.n}
            className={`flex items-center gap-2 rounded-xl border p-3 ${
              step >= s.n
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                : 'border-slate-200 bg-white text-slate-400'
            }`}
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                step >= s.n ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'
              }`}
            >
              {step > s.n ? <CheckCircle2 className="h-3.5 w-3.5" /> : s.n}
            </span>
            {s.label}
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-emerald-600" />
            {step === 1 && 'Step 1: Business & GST Information'}
            {step === 2 && 'Step 2: Accounting Preferences'}
            {step === 3 && 'Step 3: Invite Team Member (Optional)'}
          </CardTitle>
          <CardDescription>
            Creates a brand-new, empty workspace ready for your real financial data.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleFinish} className="space-y-4">
            {step === 1 && (
              <>
                <div className="space-y-1.5">
                  <Label>Registered Business Name *</Label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Sharma Hardware & Electricals"
                    required
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>GSTIN</Label>
                    <Input
                      value={gstin}
                      onChange={(e) => setGstin(e.target.value)}
                      placeholder="27AAACS1234F1Z5"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Industry</Label>
                    <Input value={industry} onChange={(e) => setIndustry(e.target.value)} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Business Address</Label>
                  <Input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street, City, State, PIN"
                  />
                </div>
                <div className="flex justify-end">
                  <Button type="button" disabled={!name.trim()} onClick={() => setStep(2)}>
                    Continue
                  </Button>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Currency</Label>
                    <Input value="INR (₹)" disabled />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Financial Year Start</Label>
                    <Select value={fiscalYear} onChange={(e) => setFiscalYear(e.target.value)}>
                      <option value="April">April (India FY)</option>
                      <option value="January">January (Calendar)</option>
                    </Select>
                  </div>
                </div>
                <div className="flex justify-between">
                  <Button type="button" variant="outline" onClick={() => setStep(1)}>
                    Back
                  </Button>
                  <Button type="button" onClick={() => setStep(3)}>
                    Continue
                  </Button>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 space-y-1.5">
                    <Label>Team Member Email</Label>
                    <Input
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="accountant@company.in"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Role</Label>
                    <Select
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value as Exclude<UserRole, 'SUPER_ADMIN'>)}
                    >
                      <option value="ADMIN">Admin</option>
                      <option value="ACCOUNTANT">Accountant</option>
                      <option value="EMPLOYEE">Employee</option>
                    </Select>
                  </div>
                </div>
                <div className="flex justify-between pt-2">
                  <Button type="button" variant="outline" onClick={() => setStep(2)}>
                    Back
                  </Button>
                  <Button type="submit">Create Workspace & Launch</Button>
                </div>
              </>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
