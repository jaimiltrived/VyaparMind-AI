import { useRef } from 'react'
import { cn } from '@/lib/utils'

interface OtpInputProps {
  value: string
  onChange: (value: string) => void
  length?: number
  disabled?: boolean
}

export function OtpInput({ value, onChange, length = 6, disabled = false }: OtpInputProps) {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([])
  const digits = Array.from({ length }, (_, i) => value[i] ?? '')

  const focusIndex = (idx: number) => {
    inputsRef.current[Math.max(0, Math.min(length - 1, idx))]?.focus()
  }

  const handleChange = (idx: number, raw: string) => {
    const clean = raw.replace(/\D/g, '')
    if (!clean) {
      const next = digits.slice()
      next[idx] = ''
      onChange(next.join(''))
      return
    }

    if (clean.length > 1) {
      // Handle paste or fast typing
      const next = clean.slice(0, length).split('')
      const merged = Array.from({ length }, (_, i) => next[i] ?? digits[i] ?? '').join('')
      onChange(merged)
      focusIndex(Math.min(length - 1, clean.length))
      return
    }

    const next = digits.slice()
    next[idx] = clean
    onChange(next.join(''))
    if (idx < length - 1) {
      focusIndex(idx + 1)
    }
  }

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      focusIndex(idx - 1)
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      focusIndex(idx - 1)
    } else if (e.key === 'ArrowRight' && idx < length - 1) {
      focusIndex(idx + 1)
    }
  }

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-2.5" role="group" aria-label="One-time password">
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputsRef.current[idx] = el
          }}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          disabled={disabled}
          value={digit}
          onChange={(e) => handleChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          aria-label={`OTP digit ${idx + 1}`}
          className={cn(
            'h-12 w-10 sm:w-11 rounded-xl border text-center text-lg font-bold transition-all',
            'focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600',
            digit ? 'border-emerald-500 bg-emerald-50/40 text-slate-900' : 'border-slate-200 bg-white text-slate-900'
          )}
        />
      ))}
    </div>
  )
}
