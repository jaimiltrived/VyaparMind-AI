import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { cn } from '@/lib/utils'

export function Toaster() {
  const { toasts, dismissToast } = useApp()
  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)]">
      {toasts.map((toast) => {
        const Icon =
          toast.variant === 'success'
            ? CheckCircle2
            : toast.variant === 'warning'
              ? AlertTriangle
              : toast.variant === 'error'
                ? XCircle
                : Info

        return (
          <div
            key={toast.id}
            className={cn(
              'flex items-start gap-2.5 rounded-xl border bg-white p-3.5 shadow-lg animate-in slide-in-from-bottom-2',
              toast.variant === 'success' && 'border-green-200',
              toast.variant === 'warning' && 'border-amber-200',
              toast.variant === 'error' && 'border-red-200',
              (!toast.variant || toast.variant === 'default') && 'border-slate-200'
            )}
          >
            <Icon
              className={cn(
                'h-4 w-4 mt-0.5 shrink-0',
                toast.variant === 'success' && 'text-green-600',
                toast.variant === 'warning' && 'text-amber-600',
                toast.variant === 'error' && 'text-red-600',
                (!toast.variant || toast.variant === 'default') && 'text-emerald-600'
              )}
            />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-900">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-slate-500">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-slate-600"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
