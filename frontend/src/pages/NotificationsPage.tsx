import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Bell, CheckCheck, CreditCard, FileScan, Sparkles } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs } from '@/components/ui/tabs'

export function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp()
  const navigate = useNavigate()
  const [filter, setFilter] = useState<'all' | 'unread'>('all')

  const list =
    filter === 'unread' ? notifications.filter((n) => !n.read) : notifications

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Notifications</h1>
          <p className="text-sm text-slate-500">
            Overdue invoice alerts, payment confirmations, document status, and AI warnings.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={markAllNotificationsRead}>
          <CheckCheck className="h-4 w-4 text-emerald-600" />
          Mark All Read
        </Button>
      </div>

      <Tabs
        value={filter}
        onChange={setFilter}
        items={[
          { value: 'all', label: 'All Alerts', count: notifications.length },
          {
            value: 'unread',
            label: 'Unread',
            count: notifications.filter((n) => !n.read).length,
          },
        ]}
      />

      <Card>
        <CardContent className="p-0 divide-y divide-slate-100">
          {list.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Bell}
                title="You're all caught up"
                description="No unread notifications in this business workspace."
              />
            </div>
          ) : (
            list.map((n) => {
              const Icon =
                n.type === 'overdue'
                  ? AlertTriangle
                  : n.type === 'payment'
                    ? CreditCard
                    : n.type === 'ai_warning'
                      ? Sparkles
                      : FileScan

              const tone =
                n.type === 'overdue'
                  ? 'bg-red-50 text-red-600'
                  : n.type === 'payment'
                    ? 'bg-green-50 text-green-600'
                    : n.type === 'ai_warning'
                      ? 'bg-amber-50 text-amber-600'
                      : 'bg-emerald-50 text-emerald-600'

              return (
                <div
                  key={n.id}
                  onClick={() => {
                    markNotificationRead(n.id)
                    if (n.actionPath) navigate(n.actionPath)
                  }}
                  className={`flex items-start justify-between gap-4 p-4 cursor-pointer transition-colors hover:bg-slate-50 ${
                    !n.read ? 'bg-emerald-50/25' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`rounded-xl p-2.5 shrink-0 ${tone}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                        {!n.read && (
                          <span className="h-2 w-2 rounded-full bg-emerald-600" />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">{n.description}</p>
                      <p className="mt-1 text-[11px] text-slate-400">{n.timestamp}</p>
                    </div>
                  </div>
                  {n.actionPath && (
                    <Button size="sm" variant="ghost" className="shrink-0">
                      View &rarr;
                    </Button>
                  )}
                </div>
              )
            })
          )}
        </CardContent>
      </Card>
    </div>
  )
}
