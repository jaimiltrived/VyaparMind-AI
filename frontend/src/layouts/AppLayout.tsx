import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  BarChart3,
  Bell,
  Bot,
  Building2,
  CreditCard,
  FileScan,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Receipt,
  Search,
  Settings,
  Sparkles,
  TrendingUp,
  Truck,
  Users,
  X,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Toaster } from '@/components/common/Toaster'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/invoices', label: 'Invoices', icon: FileText },
  { to: '/payments', label: 'Payments', icon: CreditCard },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/suppliers', label: 'Suppliers', icon: Truck },
  { to: '/expenses', label: 'Expenses', icon: Receipt },
  { to: '/cashflow', label: 'Cash Flow', icon: TrendingUp },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/assistant', label: 'AI Assistant', icon: Bot },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function AppLayout() {
  const {
    user,
    businesses,
    activeBusiness,
    switchBusiness,
    notifications,
    documentReviews,
    logout,
  } = useApp()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [globalQuery, setGlobalQuery] = useState('')

  const unreadCount = notifications.filter((n) => !n.read).length
  const pendingDocsCount = documentReviews.filter((d) => d.status === 'Needs Review').length

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!globalQuery.trim()) return
    navigate(`/invoices?q=${encodeURIComponent(globalQuery.trim())}`)
    setGlobalQuery('')
  }

  const SidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200/80">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-slate-100">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-sm font-bold tracking-tight text-slate-900">
              VyaparMind <span className="text-emerald-600">AI</span>
            </span>
            <span className="block text-[10px] font-medium text-slate-400">
              Smart Finance OS
            </span>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Business Account Switcher */}
      <div className="p-3 border-b border-slate-100">
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-xs font-bold text-emerald-700">
              {activeBusiness.logoInitials}
            </div>
            <div className="min-w-0 flex-1">
              <select
                aria-label="Select business account"
                value={activeBusiness.id}
                onChange={(e) => {
                  if (e.target.value === '__new__') {
                    navigate('/onboarding')
                  } else {
                    switchBusiness(e.target.value)
                  }
                }}
                className="w-full truncate bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
              >
                {businesses.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
                <option value="__new__">+ Add New Business</option>
              </select>
              <p className="truncate text-[10px] text-slate-500">
                GSTIN: {activeBusiness.gstin || 'Not set'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main 10 Navigation Pages */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={cn(
                        'h-4 w-4 shrink-0',
                        isActive ? 'text-emerald-600' : 'text-slate-400'
                      )}
                    />
                    {item.label}
                  </span>
                  {item.to === '/assistant' && (
                    <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                      AI
                    </span>
                  )}
                </>
              )}
            </NavLink>
          )
        })}

        {/* Quick Utility Links */}
        <div className="pt-4 mt-4 border-t border-slate-100 space-y-1">
          <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Workflows
          </p>
          <NavLink
            to="/document-review"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors',
                isActive
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              )
            }
          >
            <span className="flex items-center gap-2">
              <FileScan className="h-3.5 w-3.5 text-slate-400" />
              AI Document Review
            </span>
            {pendingDocsCount > 0 && (
              <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                {pendingDocsCount}
              </span>
            )}
          </NavLink>
          <NavLink
            to="/notifications"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors',
                isActive
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              )
            }
          >
            <span className="flex items-center gap-2">
              <Bell className="h-3.5 w-3.5 text-slate-400" />
              Notifications
            </span>
            {unreadCount > 0 && (
              <span className="rounded-full bg-red-100 px-1.5 py-0.5 text-[10px] font-semibold text-red-700">
                {unreadCount}
              </span>
            )}
          </NavLink>
          <NavLink
            to="/onboarding"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors',
                isActive
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              )
            }
          >
            <Building2 className="h-3.5 w-3.5 text-slate-400" />
            Business Onboarding
          </NavLink>
        </div>
      </nav>

      {/* User Footer */}
      <div className="border-t border-slate-100 p-3">
        <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-semibold text-white">
              {user.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-900">{user.name}</p>
              <p className="truncate text-[10px] text-slate-500">{user.role}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              logout()
              navigate('/login')
            }}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[80vw] h-full">{SidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 backdrop-blur px-4 sm:px-6">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <form onSubmit={handleGlobalSearch} className="relative flex-1 hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder="Search invoices, customers, GSTIN..."
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </form>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate('/assistant')}
              className="hidden md:inline-flex border-emerald-200 text-emerald-700 hover:bg-emerald-50"
            >
              <Bot className="h-4 w-4" />
              Ask VyaparMind AI
            </Button>
            <Button size="sm" onClick={() => navigate('/invoices/new')}>
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">New Invoice</span>
            </Button>
            <button
              type="button"
              onClick={() => navigate('/notifications')}
              className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <Toaster />
    </div>
  )
}
