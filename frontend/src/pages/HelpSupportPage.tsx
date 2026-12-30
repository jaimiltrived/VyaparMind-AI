import { useState } from 'react'
import { HelpCircle, LifeBuoy, Send } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { ROLE_LABELS } from '@/auth/permissions'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Label, Textarea } from '@/components/ui/input'

export function HelpSupportPage() {
  const { role, pushToast } = useApp()
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Help & Support</h1>
        <p className="text-sm text-slate-500">
          Role-tailored guidance and support for {ROLE_LABELS[role]}.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <HelpCircle className="h-4 w-4 text-emerald-600" />
              Role Documentation
            </CardTitle>
            <CardDescription>Quick guides for {ROLE_LABELS[role]} workflows</CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-slate-600 space-y-2">
            <p>• Creating & verifying GST-compliant invoices</p>
            <p>• Recording partial payments & allocations</p>
            <p>• Understanding AI document confidence scores</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <LifeBuoy className="h-4 w-4 text-emerald-600" />
              Submit Support Ticket
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!subject.trim()) return
                pushToast({
                  title: 'Support ticket submitted',
                  description: 'Our team will respond within 4 business hours.',
                  variant: 'success',
                })
                setSubject('')
                setMessage('')
              }}
              className="space-y-3"
            >
              <div className="space-y-1">
                <Label>Subject</Label>
                <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Describe your issue" required />
              </div>
              <div className="space-y-1">
                <Label>Details</Label>
                <Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Steps or invoice ID..." />
              </div>
              <Button type="submit" size="sm">
                <Send className="h-3.5 w-3.5" />
                Send Ticket
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
