import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertOctagon, FileQuestion, Lock, RefreshCw, UploadCloud } from 'lucide-react'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs } from '@/components/ui/tabs'

type StateMode = '404' | '403' | '500' | 'empty' | 'upload_failed' | 'loading'

export function ErrorStatesPage({ defaultMode = '404' }: { defaultMode?: StateMode }) {
  const [mode, setMode] = useState<StateMode>(defaultMode)
  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Error & Empty States
          </h1>
          <p className="text-sm text-slate-500">
            Standardized 404, 403, 500, empty data, failed upload, and loading states.
          </p>
        </div>
        <Tabs
          value={mode}
          onChange={setMode}
          items={[
            { value: '404', label: '404' },
            { value: '403', label: '403' },
            { value: '500', label: '500' },
            { value: 'empty', label: 'No Data' },
            { value: 'upload_failed', label: 'Upload Failed' },
            { value: 'loading', label: 'Loading' },
          ]}
        />
      </div>

      <Card>
        <CardContent className="p-10">
          {mode === '404' && (
            <EmptyState
              icon={FileQuestion}
              title="404 — Page not found"
              description="The page or record you are looking for does not exist in this workspace."
              actionLabel="Go to Dashboard"
              onAction={() => navigate('/dashboard')}
            />
          )}
          {mode === '403' && (
            <EmptyState
              icon={Lock}
              title="403 — Access restricted"
              description="Your current role does not have permission to view this financial section."
              actionLabel="Return to Dashboard"
              onAction={() => navigate('/dashboard')}
            />
          )}
          {mode === '500' && (
            <EmptyState
              icon={AlertOctagon}
              title="500 — Something went wrong"
              description="We encountered an unexpected server error. Your financial data remains safe."
              actionLabel="Retry Request"
              onAction={() => navigate(0)}
            />
          )}
          {mode === 'empty' && (
            <EmptyState
              icon={FileQuestion}
              title="No records yet"
              description="Start by creating your first invoice or importing a supplier bill."
              actionLabel="Create Invoice"
              onAction={() => navigate('/invoices/new')}
            />
          )}
          {mode === 'upload_failed' && (
            <EmptyState
              icon={UploadCloud}
              title="Document upload failed"
              description="The file could not be processed. Ensure it is a valid PDF, JPG, or PNG under 10 MB."
              actionLabel="Try Again"
              onAction={() => navigate('/document-review')}
            />
          )}
          {mode === 'loading' && (
            <div className="space-y-4 max-w-xl mx-auto">
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-700">
                <RefreshCw className="h-4 w-4 animate-spin" />
                Loading workspace financial records...
              </div>
              <div className="h-8 w-1/2 rounded-lg bg-slate-200 animate-pulse" />
              <div className="h-24 w-full rounded-xl bg-slate-100 animate-pulse" />
              <div className="h-24 w-full rounded-xl bg-slate-100 animate-pulse" />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
