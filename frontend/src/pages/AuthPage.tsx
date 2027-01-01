import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { ROLE_HOME_PATH } from '@/auth/permissions'
import { OtpInput } from '@/components/common/OtpInput'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Label } from '@/components/ui/input'

type AuthMode = 'login' | 'register' | 'otp' | 'forgot' | 'reset'

export function AuthPage({ initialMode = 'login' }: { initialMode?: AuthMode }) {
  const { login, pushToast } = useApp()
  const navigate = useNavigate()

  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [otpPurpose, setOtpPurpose] = useState<'login' | 'register' | 'forgot'>('login')
  const [otpChannel, setOtpChannel] = useState<'email' | 'sms'>('email')
  const [otpValue, setOtpValue] = useState('')
  const [otpError, setOtpError] = useState('')
  const [resendTimer, setResendTimer] = useState(30)

  const [name, setName] = useState('')
  const [businessName, setBusinessName] = useState('')
  const [phone, setPhone] = useState('+91 98201 44510')
  const [email, setEmail] = useState('aarav@mehtadistributors.in')
  const [password, setPassword] = useState('••••••••••')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loginWithOtp, setLoginWithOtp] = useState(false)

  useEffect(() => {
    if (mode !== 'otp' || resendTimer <= 0) return
    const timer = setInterval(() => setResendTimer((t) => t - 1), 1000)
    return () => clearInterval(timer)
  }, [mode, resendTimer])

  const startOtpFlow = (purpose: 'login' | 'register' | 'forgot') => {
    setOtpPurpose(purpose)
    setOtpValue('')
    setOtpError('')
    setResendTimer(30)
    setMode('otp')
    pushToast({
      title: '6-digit OTP sent',
      description: `Verification code sent to ${otpChannel === 'email' ? email : phone} (Demo OTP: 123456)`,
      variant: 'success',
    })
  }

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault()
    if (otpValue.length < 6) {
      setOtpError('Please enter all 6 digits of your OTP.')
      return
    }
    if (otpValue !== '123456') {
      setOtpError('Invalid OTP code. For this demo, enter 123456.')
      return
    }
    setOtpError('')
    if (otpPurpose === 'forgot') {
      setMode('reset')
      pushToast({ title: 'OTP verified', description: 'Set your new password.', variant: 'success' })
    } else if (otpPurpose === 'register') {
      login(email, 'OWNER')
      navigate('/onboarding')
    } else {
      login(email, 'OWNER')
      navigate(ROLE_HOME_PATH.OWNER)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (mode === 'login') {
      if (loginWithOtp) {
        startOtpFlow('login')
      } else {
        login(email, 'OWNER')
        navigate(ROLE_HOME_PATH.OWNER)
      }
    } else if (mode === 'register') {
      startOtpFlow('register')
    } else if (mode === 'forgot') {
      startOtpFlow('forgot')
    } else if (mode === 'reset') {
      if (password !== confirmPassword) {
        pushToast({ title: 'Passwords do not match', variant: 'error' })
        return
      }
      setMode('login')
      pushToast({ title: 'Password updated successfully', variant: 'success' })
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 grid grid-cols-1 lg:grid-cols-12">
      {/* Left Brand / Value Panel (Desktop) */}
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-700 p-10 text-white">
        <div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-xs font-medium text-emerald-100 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to VyaparMind AI
          </button>

          <div className="mt-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <span className="block text-xl font-bold tracking-tight">VyaparMind AI</span>
              <span className="block text-xs text-emerald-100">Smart Business Finance OS</span>
            </div>
          </div>

          <h2 className="mt-10 text-3xl font-bold leading-tight">
            Secure, role-based financial control for your entire business.
          </h2>
          <p className="mt-3 text-sm text-emerald-100 leading-relaxed">
            GST invoicing, AI document extraction, cash-flow forecasting, and strict permission isolation across Owner, Admin, Accountant, and Employee workspaces.
          </p>
        </div>

        <div className="space-y-3 text-xs text-emerald-50">
          {[
            'OTP & 2FA verification for account protection',
            'Isolated business ledgers per GSTIN / workspace',
            'Spring Security + RBAC permission enforcement',
          ].map((point) => (
            <div key={point} className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" />
              <span>{point}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="lg:col-span-7 flex flex-col items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md space-y-5">
          <div className="flex items-center justify-between lg:hidden">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </button>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <Sparkles className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold text-slate-900">VyaparMind AI</span>
            </div>
          </div>

          <Card className="border-slate-200/90 shadow-md">
            <CardHeader>
              <div className="mb-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    if (mode === 'login') {
                      navigate('/')
                    } else {
                      setMode('login')
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  {mode === 'login' ? 'Back to Home' : 'Back to Sign In'}
                </button>
              </div>
              <CardTitle className="text-xl">
                {mode === 'login' && 'Sign in to your account'}
                {mode === 'register' && 'Create your business account'}
                {mode === 'otp' && 'Verify 6-digit OTP'}
                {mode === 'forgot' && 'Reset your password'}
                {mode === 'reset' && 'Create new password'}
              </CardTitle>
              <CardDescription>
                {mode === 'login' && 'Use password or one-time OTP to access your workspace'}
                {mode === 'register' && 'We will send a 6-digit OTP to verify your account'}
                {mode === 'otp' &&
                  `Enter the 6-digit code sent to ${otpChannel === 'email' ? email : phone}`}
                {mode === 'forgot' && 'We will send a 6-digit verification code to reset your password'}
                {mode === 'reset' && 'Choose a strong password for your VyaparMind AI account'}
              </CardDescription>
            </CardHeader>

            <CardContent>
              {mode === 'otp' ? (
                <form onSubmit={handleVerifyOtp} className="space-y-5">
                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setOtpChannel('email')}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                        otpChannel === 'email'
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Email OTP
                    </button>
                    <button
                      type="button"
                      onClick={() => setOtpChannel('sms')}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                        otpChannel === 'sms'
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                      Mobile SMS OTP
                    </button>
                  </div>

                  <OtpInput value={otpValue} onChange={setOtpValue} />

                  {otpError && (
                    <p className="text-center text-xs font-medium text-red-600">{otpError}</p>
                  )}

                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-center text-xs text-emerald-900">
                    Demo OTP code: <strong className="font-mono tracking-wider">123456</strong>
                  </div>

                  <Button type="submit" className="w-full">
                    <ShieldCheck className="h-4 w-4" />
                    Verify OTP &amp; Continue
                  </Button>

                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>
                      {resendTimer > 0
                        ? `Resend OTP in ${resendTimer}s`
                        : 'Did not receive the code?'}
                    </span>
                    <button
                      type="button"
                      disabled={resendTimer > 0}
                      onClick={() => startOtpFlow(otpPurpose)}
                      className="font-semibold text-emerald-700 disabled:text-slate-400 hover:underline"
                    >
                      Resend OTP
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {mode === 'register' && (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <Label>Full Name *</Label>
                          <Input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Aarav Mehta"
                            required
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label>Mobile Number *</Label>
                          <Input
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91 98201 44510"
                            required
                          />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label>Business Name *</Label>
                        <Input
                          value={businessName}
                          onChange={(e) => setBusinessName(e.target.value)}
                          placeholder="Mehta Electronics & Distributors"
                          required
                        />
                      </div>
                    </>
                  )}

                  {mode !== 'reset' && (
                    <div className="space-y-1.5">
                      <Label>Work Email *</Label>
                      <Input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  )}

                  {((mode === 'login' && !loginWithOtp) || mode === 'register' || mode === 'reset') && (
                    <div className="space-y-1.5">
                      <Label>{mode === 'reset' ? 'New Password' : 'Password'}</Label>
                      <div className="relative">
                        <Input
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="pr-10"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  )}

                  {mode === 'reset' && (
                    <div className="space-y-1.5">
                      <Label>Confirm Password</Label>
                      <Input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                      />
                    </div>
                  )}

                  {mode === 'login' && (
                    <>
                      <label className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs cursor-pointer">
                        <span className="flex items-center gap-2 font-medium text-slate-700">
                          <KeyRound className="h-3.5 w-3.5 text-emerald-600" />
                          Sign in with 6-digit OTP instead of password
                        </span>
                        <input
                          type="checkbox"
                          checked={loginWithOtp}
                          onChange={(e) => setLoginWithOtp(e.target.checked)}
                          className="h-4 w-4 accent-emerald-600"
                        />
                      </label>
                    </>
                  )}

                  <Button type="submit" className="w-full">
                    {mode === 'login' && (loginWithOtp ? 'Send Login OTP' : 'Sign In')}
                    {mode === 'register' && 'Create Account & Send OTP'}
                    {mode === 'forgot' && 'Send Reset OTP'}
                    {mode === 'reset' && 'Update Password'}
                  </Button>
                </form>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs">
                {mode === 'login' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-slate-500 hover:text-emerald-700"
                    >
                      Forgot password?
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('register')}
                      className="font-semibold text-emerald-700 hover:underline"
                    >
                      Create account
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="font-semibold text-emerald-700 hover:underline"
                  >
                    &larr; Back to sign in
                  </button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
