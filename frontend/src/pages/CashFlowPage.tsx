import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Sliders,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useApp } from '@/context/AppContext'
import { formatINR, formatINRCompact } from '@/lib/utils'
import { StatCard } from '@/components/common/StatCard'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Label } from '@/components/ui/input'
import { Tabs } from '@/components/ui/tabs'

type ForecastPeriod = '7d' | '30d' | '3m' | '6m' | 'custom'

export function CashFlowPage() {
  const { invoices, suppliers, expenses } = useApp()
  const [period, setPeriod] = useState<ForecastPeriod>('30d')
  const [customDays, setCustomDays] = useState(45)

  // Scenario simulation controls
  const [collectionRatePct, setCollectionRatePct] = useState(85)
  const [inventoryPurchase, setInventoryPurchase] = useState(0)
  const [delayTopCustomer, setDelayTopCustomer] = useState(false)

  const currentBalance = 310000

  const expectedIncoming = useMemo(() => {
    const receivables = invoices
      .filter((i) => i.kind === 'Sales' && i.status !== 'Paid' && i.status !== 'Draft')
      .reduce((s, i) => s + (i.totalAmount - i.paidAmount), 0)
    const base = Math.max(receivables, 500000)
    const adjusted = Math.round((base * collectionRatePct) / 100) - (delayTopCustomer ? 118500 : 0)
    return Math.max(0, adjusted)
  }, [invoices, collectionRatePct, delayTopCustomer])

  const expectedExpenses = useMemo(() => {
    const monthly = expenses.reduce((s, e) => s + e.amount, 0)
    return Math.max(monthly, 140000) + inventoryPurchase
  }, [expenses, inventoryPurchase])

  const supplierPayables = useMemo(() => {
    const pending = suppliers.reduce((s, sup) => s + sup.outstandingAmount, 0)
    return Math.max(pending, 50000)
  }, [suppliers])

  const projectedBalance = currentBalance + expectedIncoming - expectedExpenses - supplierPayables

  const forecastSeries = useMemo(() => {
    const steps = period === '7d' ? 4 : period === '30d' ? 4 : period === '3m' ? 3 : period === '6m' ? 6 : 4
    const labelPrefix = period === '7d' ? 'Day ' : period === '30d' ? 'Week ' : 'Month '
    return Array.from({ length: steps }, (_, i) => {
      const progress = (i + 1) / steps
      const expected = Math.round(currentBalance + (projectedBalance - currentBalance) * progress)
      return {
        label: `${labelPrefix}${i + 1}`,
        expected,
        bestCase: Math.round(expected * 1.15),
        worstCase: Math.round(expected * 0.82),
      }
    })
  }, [period, projectedBalance])

  const shortageRisk = projectedBalance < 100000

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Cash Flow</h1>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
              Illustrative forecast, not live data
            </span>
          </div>
          <p className="text-sm text-slate-500">
            Monitor current liquidity, projected balances, shortage alerts, and what-if scenarios.
          </p>
        </div>

        <Tabs
          value={period}
          onChange={setPeriod}
          items={[
            { value: '7d', label: '7 Days' },
            { value: '30d', label: '30 Days' },
            { value: '3m', label: '3 Months' },
            { value: '6m', label: '6 Months' },
            { value: 'custom', label: 'Custom' },
          ]}
        />
      </div>

      {period === 'custom' && (
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
          <Label>Custom Horizon (days):</Label>
          <Input
            type="number"
            min={7}
            max={365}
            value={customDays}
            onChange={(e) => setCustomDays(Number(e.target.value))}
            className="w-24 h-8"
          />
        </div>
      )}

      {/* 4 Core Cash Flow KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Current Cash Balance"
          value={formatINRCompact(currentBalance)}
          icon={Wallet}
          tone="slate"
        />
        <StatCard
          title="Expected Incoming"
          value={`+${formatINRCompact(expectedIncoming)}`}
          subtitle={`${collectionRatePct}% collection scenario`}
          icon={ArrowDownLeft}
          tone="green"
        />
        <StatCard
          title="Expected Outgoing"
          value={`-${formatINRCompact(expectedExpenses + supplierPayables)}`}
          subtitle="Expenses + supplier payouts"
          icon={ArrowUpRight}
          tone="red"
        />
        <StatCard
          title="Projected Cash Balance"
          value={formatINRCompact(projectedBalance)}
          subtitle={shortageRisk ? 'Below ₹1L safety buffer' : 'Healthy liquidity'}
          icon={TrendingUp}
          tone={shortageRisk ? 'amber' : 'emerald'}
        />
      </div>

      {/* Shortage Alert or AI Recommendation */}
      {shortageRisk ? (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-900">
          <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
          <div>
            <p className="font-semibold text-red-900">Cash Shortage Alert Triggered</p>
            <p className="mt-0.5">
              Under the current simulation, projected cash falls to{' '}
              <strong>{formatINR(projectedBalance)}</strong>. Delay non-essential inventory
              purchases or accelerate overdue collections (INV-104, INV-102).
            </p>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900">
          <Sparkles className="h-5 w-5 text-emerald-600 shrink-0" />
          <div>
            <p className="font-semibold">AI Cash Flow Recommendation</p>
            <p className="mt-0.5">
              Your projected cash position appears positive ({formatINR(projectedBalance)}). Review
              payment collection dates before committing to a large inventory purchase.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Forecast Chart with Best / Expected / Worst Case */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Cash Flow Forecast & Confidence Range</CardTitle>
            <CardDescription>
              Best-case, expected, and worst-case trajectories ({period === 'custom' ? `${customDays} days` : period})
            </CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastSeries}>
                <defs>
                  <linearGradient id="cfExp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip formatter={(v: number) => formatINR(v)} />
                <Area
                  type="monotone"
                  dataKey="bestCase"
                  name="Best Case"
                  stroke="#10b981"
                  strokeDasharray="4 4"
                  fill="none"
                />
                <Area
                  type="monotone"
                  dataKey="expected"
                  name="Expected Balance"
                  stroke="#059669"
                  strokeWidth={2.5}
                  fill="url(#cfExp)"
                />
                <Area
                  type="monotone"
                  dataKey="worstCase"
                  name="Worst Case"
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                  fill="none"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Scenario Simulation Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-emerald-600" />
              Scenario Simulation
            </CardTitle>
            <CardDescription>Test what-if changes before making decisions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 text-xs">
            <div className="space-y-2">
              <div className="flex justify-between font-medium">
                <span>Receivables Collection Rate</span>
                <span className="text-emerald-700">{collectionRatePct}%</span>
              </div>
              <input
                type="range"
                min={40}
                max={100}
                value={collectionRatePct}
                onChange={(e) => setCollectionRatePct(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between font-medium">
                <span>Planned Inventory Purchase</span>
                <span className="text-slate-900">{formatINR(inventoryPurchase)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={300000}
                step={25000}
                value={inventoryPurchase}
                onChange={(e) => setInventoryPurchase(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 cursor-pointer">
              <div>
                <p className="font-semibold text-slate-800">Simulate Top Customer Delay</p>
                <p className="text-[11px] text-slate-500">
                  Defer ₹1,18,500 collection beyond period
                </p>
              </div>
              <input
                type="checkbox"
                checked={delayTopCustomer}
                onChange={(e) => setDelayTopCustomer(e.target.checked)}
                className="h-4 w-4 accent-emerald-600"
              />
            </label>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Expected Incoming</span>
                <span className="font-semibold text-green-700">+{formatINR(expectedIncoming)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Expected Expenses</span>
                <span className="font-semibold text-red-700">-{formatINR(expectedExpenses)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Supplier Payments</span>
                <span className="font-semibold text-red-700">-{formatINR(supplierPayables)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
                <span>Simulated Balance</span>
                <span>{formatINR(projectedBalance)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
