import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { ArrowRight, Menu, Sparkles, X } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { ROLE_HOME_PATH } from '@/auth/permissions'
import { Button } from '@/components/ui/button'
import { Toaster } from '@/components/common/Toaster'
import { cn } from '@/lib/utils'

const PUBLIC_LINKS = [
  { to: '/', label: 'Overview', end: true },
  { to: '/features', label: 'Features', end: false },
  { to: '/pricing', label: 'Pricing', end: false },
  { to: '/about', label: 'About', end: false },
  { to: '/security', label: 'Security', end: false },
  { to: '/contact', label: 'Contact', end: false },
]

export function PublicLayout() {
  const { isAuthenticated, role } = useApp()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight text-slate-900">
                VyaparMind <span className="text-emerald-600">AI</span>
              </span>
            </div>
          </button>

          {/* Desktop Links */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Public navigation">
            {PUBLIC_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop CTAs */}
          <div className="hidden md:flex items-center gap-2.5">
            <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
              Sign In
            </Button>
            <Button size="sm" onClick={() => navigate('/register')}>
              Register
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-2">
            {PUBLIC_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'block rounded-lg px-3 py-2 text-sm font-medium',
                    isActive ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600'
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
            <div className="pt-2 flex flex-col gap-2 border-t border-slate-100">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setMobileOpen(false)
                  navigate('/login')
                }}
              >
                Sign In
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setMobileOpen(false)
                  navigate('/register')
                }}
              >
                Register
              </Button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                  <Sparkles className="h-4 w-4" />
                </div>
                <span className="text-sm font-bold text-slate-900">VyaparMind AI</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                AI-powered invoicing, GST compliance, cash flow forecasting, and role-based financial operations for Indian businesses.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">
                Product
              </h4>
              <ul className="space-y-2 text-xs text-slate-600">
                <li>
                  <button type="button" onClick={() => navigate('/')} className="hover:text-emerald-700">
                    Overview
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/features')} className="hover:text-emerald-700">
                    AI & Platform Features
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/pricing')} className="hover:text-emerald-700">
                    Pricing Plans
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/about')} className="hover:text-emerald-700">
                    About Us
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/security')} className="hover:text-emerald-700">
                    Security &amp; RBAC
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/contact')} className="hover:text-emerald-700">
                    Contact
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">
                Roles
              </h4>
              <ul className="space-y-2 text-xs text-slate-600">
                <li>Business Owner</li>
                <li>Operations Admin</li>
                <li>Chartered Accountant</li>
                <li>Employee Workspace</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">
                Get Started
              </h4>
              <ul className="space-y-2 text-xs text-slate-600">
                <li>
                  <button type="button" onClick={() => navigate('/login')} className="hover:text-emerald-700">
                    Sign In (Role Preview)
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/register')} className="hover:text-emerald-700">
                    Create Account
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/onboarding')} className="hover:text-emerald-700">
                    Business Onboarding
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-slate-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p>&copy; 2026 VyaparMind AI. Built for Indian MSMEs &amp; Finance Teams.</p>
            <p>Light Theme • Emerald Design System • RBAC Secured</p>
          </div>
        </div>
      </footer>

      <Toaster />
    </div>
  )
}
