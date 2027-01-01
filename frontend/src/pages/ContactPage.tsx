import { useState } from 'react'
import { Mail, MapPin, Phone, Send, Sparkles } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Label, Textarea } from '@/components/ui/input'

export function ContactPage() {
  const { pushToast } = useApp()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [business, setBusiness] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim()) return
    pushToast({
      title: 'Message sent to VyaparMind AI',
      description: `Thank you, ${name}. Our team will respond to ${email} within 4 business hours.`,
      variant: 'success',
    })
    setName('')
    setEmail('')
    setBusiness('')
    setMessage('')
  }

  return (
    <div className="bg-slate-50/50 py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
            <Sparkles className="h-3.5 w-3.5" />
            Contact &amp; Demo Requests
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            Talk to our team
          </h1>
          <p className="text-sm text-slate-600">
            Questions about GST invoicing, RBAC roles, or enterprise onboarding? We are here to help.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            <Card>
              <CardContent className="p-6 space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">Email Support</p>
                    <p className="text-slate-600">support@vyaparmind.ai</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">Sales &amp; Onboarding</p>
                    <p className="text-slate-600">+91 22 4890 1200 (Mon–Sat, 9 AM – 7 PM IST)</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">Office</p>
                    <p className="text-slate-600">BKC &amp; Andheri East, Mumbai, Maharashtra 400093</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Send us a message</CardTitle>
              <CardDescription>Book a live walkthrough or ask a product question</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Your Name *</Label>
                    <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Aarav Mehta" required />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Work Email *</Label>
                    <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.in" required />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Business Name</Label>
                  <Input value={business} onChange={(e) => setBusiness(e.target.value)} placeholder="Mehta Distributors" />
                </div>
                <div className="space-y-1.5">
                  <Label>How can we help?</Label>
                  <Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us about your team size or workflow..." />
                </div>
                <Button type="submit">
                  <Send className="h-4 w-4" />
                  Send Message
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
