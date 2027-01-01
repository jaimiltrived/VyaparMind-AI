import { Activity, Building2, IndianRupee, ShieldAlert, Sparkles, Users } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { StatCard } from '@/components/common/StatCard'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatINR } from '@/lib/utils'

const PLATFORM_SERIES = [
  { month: 'Aug', mrr: 620000, aiRequests: 54000 },
  { month: 'Sep', mrr: 685000, aiRequests: 61000 },
  { month: 'Oct', mrr: 740000, aiRequests: 72000 },
  { month: 'Nov', mrr: 790000, aiRequests: 78000 },
  { month: 'Dec', mrr: 850000, aiRequests: 85000 },
]

export function SuperAdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Platform Dashboard
            </h1>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
              Illustrative platform data only
            </span>
          </div>
          <p className="text-sm text-slate-500">
            SaaS-wide tenant health, subscription MRR, AI token usage, and service uptime.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Registered Businesses" value="1,250" trend={{ value: '+8.2%', positive: true }} subtitle="this month" icon={Building2} tone="emerald" />
        <StatCard title="Active Users" value="4,820" trend={{ value: '+11.4%', positive: true }} icon={Users} tone="green" />
        <StatCard title="Monthly Revenue" value="₹8.5L" trend={{ value: '+7.6%', positive: true }} icon={IndianRupee} tone="emerald" />
        <StatCard title="AI Requests" value="85K" subtitle="99.94% success" icon={Sparkles} tone="slate" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>SaaS Monthly Recurring Revenue (MRR)</CardTitle>
            <CardDescription>Platform subscription growth (INR)</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={PLATFORM_SERIES}>
                <defs>
                  <linearGradient id="saMrr" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${Math.round(v / 100000)}L`} />
                <Tooltip formatter={(v: number) => formatINR(v)} />
                <Area type="monotone" dataKey="mrr" name="Platform MRR" stroke="#059669" strokeWidth={2.5} fill="url(#saMrr)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="h-4 w-4 text-emerald-600" />
              System Health
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            {[
              { name: 'Spring Boot Core API', status: 'Healthy • 99.98% uptime' },
              { name: 'PostgreSQL Tenant Cluster', status: 'Healthy • 14ms p95' },
              { name: 'AI Extraction & RAG Workers', status: 'Healthy • 420ms avg' },
              { name: 'Webhook & Reminder Queue', status: 'Healthy • 0 backlog' },
            ].map((s) => (
              <div key={s.name} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                <p className="font-semibold text-slate-900">{s.name}</p>
                <p className="mt-0.5 text-emerald-700 font-medium">{s.status}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900">
        <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
        <span>
          <strong>Privacy & Isolation Policy:</strong> Super Admins view tenant metadata, plan status, and system metrics only. Direct support access to a tenant workspace requires explicit reason logging and is recorded in Security & Audit Logs.
        </span>
      </div>
    </div>
  )
}
