import { useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  FileScan,
  FileUp,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { StatusBadge } from '@/components/common/StatusBadge'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

export function DocumentReviewPage() {
  const { documentReviews, updateDocumentReview, addDocumentReview } = useApp()
  const [selectedId, setSelectedId] = useState<string>(documentReviews[0]?.id ?? '')

  const activeDoc =
    documentReviews.find((d) => d.id === selectedId) ?? documentReviews[0]

  const handleUpload = (file: File | null) => {
    if (!file) return
    const ext = file.name.split('.').pop()?.toUpperCase()
    const fileType = ext === 'JPG' || ext === 'JPEG' ? 'JPG' : ext === 'PNG' ? 'PNG' : 'PDF'
    addDocumentReview({
      fileName: file.name,
      fileType,
      uploadedAt: new Date().toLocaleString('en-IN'),
      status: 'Needs Review',
      overallConfidence: 94,
      fields: [
        { key: 'invoiceNumber', label: 'Invoice Number', value: 'PINV-311', confidence: 96 },
        { key: 'vendorName', label: 'Supplier Name', value: 'Voltaic Power Systems', confidence: 95 },
        { key: 'invoiceDate', label: 'Invoice Date', value: '2026-12-30', confidence: 92 },
        { key: 'totalAmount', label: 'Total Amount (INR)', value: '62400', confidence: 93 },
      ],
      lineItems: [
        { description: 'Industrial Power Unit 48V', quantity: 8, unitPrice: 6610, gstRate: 18 },
      ],
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">AI Document Review</h1>
          <p className="text-sm text-slate-500">
            Verify extracted invoice fields, confidence scores, and duplicate warnings before saving.
          </p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-700">
          <FileUp className="h-4 w-4" />
          Upload PDF / JPG / PNG
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            className="hidden"
            onChange={(e) => handleUpload(e.target.files?.[0] ?? null)}
          />
        </label>
      </div>

      {documentReviews.length === 0 ? (
        <EmptyState
          icon={FileScan}
          title="No documents queued for review"
          description="Upload a PDF, JPG, or PNG invoice to test AI extraction and confidence scoring."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Document Queue */}
          <Card className="lg:col-span-4 h-fit">
            <CardHeader>
              <CardTitle className="text-sm">Extraction Queue ({documentReviews.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {documentReviews.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setSelectedId(doc.id)}
                  className={`w-full rounded-xl border p-3 text-left transition-colors ${
                    activeDoc?.id === doc.id
                      ? 'border-emerald-300 bg-emerald-50/70'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-semibold text-slate-900">{doc.fileName}</p>
                    <StatusBadge status={doc.status} />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {doc.fileType} • Confidence: <strong>{doc.overallConfidence}%</strong>
                  </p>
                </button>
              ))}
            </CardContent>
          </Card>

          {/* Active Document Review */}
          {activeDoc && (
            <Card className="lg:col-span-8">
              <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle>{activeDoc.fileName}</CardTitle>
                    <StatusBadge status={activeDoc.status} />
                  </div>
                  <CardDescription>
                    Uploaded {activeDoc.uploadedAt} • Overall AI Confidence:{' '}
                    <strong className="text-emerald-700">{activeDoc.overallConfidence}%</strong>
                  </CardDescription>
                </div>
                {activeDoc.status === 'Needs Review' && (
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-red-200 text-red-700 hover:bg-red-50"
                      onClick={() => updateDocumentReview(activeDoc.id, 'Rejected')}
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => updateDocumentReview(activeDoc.id, 'Approved')}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Approve & Save
                    </Button>
                  </div>
                )}
              </CardHeader>

              <CardContent className="p-5 space-y-5">
                {activeDoc.duplicateWarning && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                    <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Duplicate Warning</p>
                      <p className="mt-0.5">{activeDoc.duplicateWarning}</p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {activeDoc.fields.map((field) => (
                    <div key={field.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700">{field.label}</span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            field.confidence >= 90
                              ? 'bg-green-50 text-green-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          <Sparkles className="h-2.5 w-2.5" />
                          {field.confidence}%
                        </span>
                      </div>
                      <Input defaultValue={field.value} />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
