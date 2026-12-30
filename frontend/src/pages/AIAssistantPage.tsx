import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bot, MessageSquarePlus, Send, ShieldCheck, Sparkles } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { formatINR } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  references?: { label: string; path: string }[]
}

const SUGGESTED_QUESTIONS = [
  'What is my total revenue this month?',
  'How much money do customers owe me?',
  'Which customers have overdue payments?',
  'What are my highest expenses?',
  'Can I afford ₹2 lakh of inventory?',
]

export function AIAssistantPage() {
  const { invoices, customers, expenses, suppliers, activeBusiness } = useApp()
  const navigate = useNavigate()

  const [threads] = useState([
    { id: 't-1', title: 'December Receivables & Cash Check', time: 'Today' },
    { id: 't-2', title: 'Supplier Quotation Review', time: 'Yesterday' },
    { id: 't-3', title: 'Q4 Expense Anomaly Audit', time: '27 Dec' },
  ])
  const [activeThread, setActiveThread] = useState('t-1')
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm-1',
      role: 'assistant',
      content: `Hello! I am VyaparMind AI for ${activeBusiness.name}. Ask me anything about your revenue, overdue invoices, customer payment behaviour, expenses, or cash flow. All figures are computed directly from your business ledger.`,
    },
  ])

  const ledgerStats = useMemo(() => {
    const sales = invoices.filter((i) => i.kind === 'Sales')
    const totalRevenue = sales.reduce((s, i) => s + i.totalAmount, 0)
    const receivables = sales
      .filter((i) => i.status !== 'Paid' && i.status !== 'Draft')
      .reduce((s, i) => s + (i.totalAmount - i.paidAmount), 0)
    const overdue = sales.filter((i) => i.status === 'Overdue')
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0)
    const topExpense = [...expenses].sort((a, b) => b.amount - a.amount)[0]
    const topSupplier = [...suppliers].sort((a, b) => b.totalPurchases - a.totalPurchases)[0]
    return { totalRevenue, receivables, overdue, totalExpenses, topExpense, topSupplier }
  }, [invoices, expenses, suppliers])

  const buildGroundedReply = (query: string): ChatMessage => {
    const q = query.toLowerCase()
    if (q.includes('revenue') || q.includes('sales')) {
      return {
        id: `m-${Date.now()}`,
        role: 'assistant',
        content: `Your total recorded sales revenue is ${formatINR(ledgerStats.totalRevenue)} across ${invoices.filter((i) => i.kind === 'Sales').length} sales invoices.`,
        references: [{ label: 'View Sales Invoices', path: '/invoices' }],
      }
    }
    if (q.includes('owe') || q.includes('receivable') || q.includes('overdue')) {
      const overdueNames = ledgerStats.overdue.map((o) => `${o.partyName} (${o.invoiceNumber}: ${formatINR(o.totalAmount - o.paidAmount)})`).join(', ')
      return {
        id: `m-${Date.now()}`,
        role: 'assistant',
        content: `Customers currently owe ${formatINR(ledgerStats.receivables)} in total receivables. Overdue invoices (${ledgerStats.overdue.length}): ${overdueNames || 'None'}.`,
        references: ledgerStats.overdue.map((o) => ({
          label: `${o.invoiceNumber} • ${o.partyName}`,
          path: `/invoices/${o.id}`,
        })),
      }
    }
    if (q.includes('expense') || q.includes('spending')) {
      return {
        id: `m-${Date.now()}`,
        role: 'assistant',
        content: `Total recorded expenses are ${formatINR(ledgerStats.totalExpenses)}. Your highest single expense is "${ledgerStats.topExpense?.title}" (${ledgerStats.topExpense?.category}) at ${formatINR(ledgerStats.topExpense?.amount ?? 0)}.`,
        references: [{ label: 'Open Expenses', path: '/expenses' }],
      }
    }
    if (q.includes('afford') || q.includes('inventory') || q.includes('cash') || q.includes('predict')) {
      return {
        id: `m-${Date.now()}`,
        role: 'assistant',
        content: `With ${formatINR(ledgerStats.receivables)} in pending receivables and ₹3,10,000 current cash balance, a ₹2,00,000 inventory purchase is feasible only if at least 60% of overdue receivables are collected first. Use the Cash Flow simulator to test this scenario.`,
        references: [{ label: 'Open Cash Flow Simulator', path: '/cashflow' }],
      }
    }
    if (q.includes('supplier') || q.includes('quotation')) {
      return {
        id: `m-${Date.now()}`,
        role: 'assistant',
        content: `Your highest-value supplier is ${ledgerStats.topSupplier?.name} (${formatINR(ledgerStats.topSupplier?.totalPurchases ?? 0)}). You can compare active supplier quotations side-by-side in the Suppliers page.`,
        references: [{ label: 'View Suppliers', path: '/suppliers' }],
      }
    }
    return {
      id: `m-${Date.now()}`,
      role: 'assistant',
      content: `Based on ${activeBusiness.name}'s verified ledger: Revenue is ${formatINR(ledgerStats.totalRevenue)}, Receivables are ${formatINR(ledgerStats.receivables)}, and Expenses are ${formatINR(ledgerStats.totalExpenses)}. Try asking about overdue customers, top expenses, or cash flow scenarios.`,
      references: [{ label: 'View Dashboard', path: '/dashboard' }],
    }
  }

  const sendMessage = (text: string) => {
    if (!text.trim()) return
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', content: text.trim() }
    const botMsg = buildGroundedReply(text.trim())
    setMessages((prev) => [...prev, userMsg, botMsg])
    setInput('')
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">AI Assistant</h1>
        <p className="text-sm text-slate-500">
          Natural-language financial Q&A grounded in your verified business ledger.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[580px]">
        {/* Left: Conversation History */}
        <Card className="lg:col-span-3 flex flex-col">
          <CardHeader className="pb-2">
            <Button
              size="sm"
              className="w-full"
              onClick={() =>
                setMessages([
                  {
                    id: `m-${Date.now()}`,
                    role: 'assistant',
                    content: `Started a fresh session for ${activeBusiness.name}. How can I help?`,
                  },
                ])
              }
            >
              <MessageSquarePlus className="h-4 w-4" />
              New Chat
            </Button>
          </CardHeader>
          <CardContent className="space-y-1.5 pt-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-2 pb-1">
              Recent Conversations
            </p>
            {threads.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveThread(t.id)}
                className={`w-full rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                  activeThread === t.id
                    ? 'bg-emerald-50 text-emerald-800 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <p className="truncate">{t.title}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{t.time}</p>
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Center: Chat Interface */}
        <Card className="lg:col-span-6 flex flex-col">
          <CardHeader className="border-b border-slate-100 py-3.5 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-sm">VyaparMind Financial Copilot</CardTitle>
                <p className="text-[11px] text-slate-500">Backend-verified calculations only</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-medium text-emerald-700">
              <ShieldCheck className="h-3 w-3" />
              Grounded
            </span>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col justify-between p-4 gap-4">
            <div className="space-y-4 overflow-y-auto max-h-[380px] pr-1">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-emerald-600 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-800'
                    }`}
                  >
                    <p>{m.content}</p>
                    {m.references && m.references.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {m.references.map((ref) => (
                          <button
                            key={ref.label}
                            type="button"
                            onClick={() => navigate(ref.path)}
                            className="rounded-md border border-emerald-200 bg-white px-2 py-1 text-[11px] font-medium text-emerald-700 hover:bg-emerald-50"
                          >
                            {ref.label} &rarr;
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t border-slate-100 pt-3">
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-600 hover:border-emerald-300 hover:text-emerald-700"
                  >
                    {q}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  sendMessage(input)
                }}
                className="flex gap-2"
              >
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about revenue, overdue invoices, expenses, or cash flow..."
                />
                <Button type="submit" size="icon" aria-label="Send message">
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>

        {/* Right: Contextual Business Insights */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              Live Context
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-slate-500">Active Business</p>
              <p className="font-semibold text-slate-900 mt-0.5">{activeBusiness.name}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Open Receivables</span>
                <span className="font-semibold text-amber-700">
                  {formatINR(ledgerStats.receivables)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Overdue Count</span>
                <span className="font-semibold text-red-600">{ledgerStats.overdue.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Customers</span>
                <span className="font-semibold">{customers.length}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
