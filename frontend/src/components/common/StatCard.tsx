import type { LucideIcon } from 'lucide-react'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  value: string
  subtitle?: string
  trend?: {
    value: string
    positive?: boolean
  }
  icon: LucideIcon
  tone?: 'emerald' | 'green' | 'amber' | 'red' | 'slate'
  onClick?: () => void
}

const toneMap = {
  emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  green: 'bg-green-50 text-green-600 border-green-100',
  amber: 'bg-amber-50 text-amber-600 border-amber-100',
  red: 'bg-red-50 text-red-600 border-red-100',
  slate: 'bg-slate-100 text-slate-600 border-slate-200',
}

export function StatCard({
  title,
  value,
  subtitle,
  trend,
  icon: Icon,
  tone = 'emerald',
  onClick,
}: StatCardProps) {
  return (
    <Card
      onClick={onClick}
      className={cn(
        'transition-all duration-150',
        onClick && 'cursor-pointer hover:shadow-card-hover hover:border-emerald-200'
      )}
    >
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <p className="text-xs font-medium text-slate-500 truncate">{title}</p>
            <p className="text-2xl font-bold tracking-tight text-slate-900">{value}</p>
          </div>
          <div className={cn('rounded-xl border p-2.5 shrink-0', toneMap[tone])}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
        {(trend || subtitle) && (
          <div className="mt-3 flex items-center gap-2 text-xs">
            {trend && (
              <span
                className={cn(
                  'inline-flex items-center gap-0.5 font-medium',
                  trend.positive ? 'text-green-600' : 'text-red-600'
                )}
              >
                {trend.positive ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                {trend.value}
              </span>
            )}
            {subtitle && <span className="text-slate-500 truncate">{subtitle}</span>}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
