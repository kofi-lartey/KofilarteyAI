import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, CircleX, KeyRound, Loader2, ShieldCheck } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { validatePassword } from '../auth/password'
import AuthLayout from '../components/auth/AuthLayout'
import PasswordInput from '../components/auth/PasswordInput'
import PrimaryButton from '../components/auth/PrimaryButton'
import StatusAlert from '../components/auth/StatusAlert'

function strength(password) {
  let score = 0
  if (password.length >= 8) score++
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score++
  if (password.length >= 12) score++
  return score
}

export default function ResetPassword() {
  const { resetPassword: resetPasswordUser, validateResetToken } = useAuth()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [tokenState, setTokenState] = useState({ checking: Boolean(token), valid: false, error: '' })

  useEffect(() => {
    let active = true
    if (!token) {
      setTokenState({ checking: false, valid: false, error: 'This reset link is invalid or missing.' })
      return
    }
    ;(async () => {
      const result = await validateResetToken(token)
      if (!active) return
      setTokenState({ checking: false, valid: result.ok, error: result.error || '' })
    })()
    return () => {
      active = false
    }
  }, [token, validateResetToken])

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    const nextErrors = {}
    if (!validatePassword(password)) nextErrors.password = 'Password must be at least 8 characters.'
    if (confirm !== password) nextErrors.confirm = 'Passwords do not match.'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setLoading(true)
    const result = await resetPasswordUser({ token, password })
    setLoading(false)

    if (result.ok) {
      setSuccess(true)
    } else {
      setFormError(result.error)
      setTokenState((current) => ({ ...current, valid: false, error: result.error }))
    }
  }

  const headerAction = (
    <Link to="/login" className="inline-flex items-center gap-1.5 font-label text-[13px] text-primary hover:text-primary-container transition-colors">
      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
      Back to sign in
    </Link>
  )

  const score = strength(password)
  const strengthLabel = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'][score]
  const strengthTone = ['bg-outline-variant/60', 'bg-error/70', 'bg-amber-400', 'bg-primary/70', 'bg-green-500'][score]

  if (tokenState.checking) {
    return (
      <AuthLayout headerAction={headerAction} eyebrow="Secure account" title="Protect your workspace." subtitle="We’re confirming your reset link before you choose a new password.">
        <div className="flex flex-col items-center gap-5 py-8 text-center auth-enter">
          <div className="w-14 h-14 rounded-2xl bg-primary-tint text-primary inline-flex items-center justify-center ring-8 ring-primary/[0.05]">
            <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-headline text-headline-md text-on-surface">Checking your reset link</h1>
            <p className="font-body text-body-md text-on-surface-variant mt-2">Just a moment…</p>
          </div>
        </div>
      </AuthLayout>
    )
  }

  if (!tokenState.valid) {
    return (
      <AuthLayout headerAction={headerAction} eyebrow="Secure account" title="Protect your workspace." subtitle="Reset links expire for your security. You can request a fresh one in seconds.">
        <div className="flex flex-col items-center gap-6 py-4 text-center auth-enter">
          <div className="w-14 h-14 rounded-2xl bg-error-container/60 text-error inline-flex items-center justify-center ring-8 ring-error/[0.04]">
            <CircleX className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-label text-[11px] uppercase tracking-[0.14em] text-error/80">Link unavailable</p>
            <h1 className="font-display text-[32px] leading-[38px] tracking-tight text-on-surface text-balance">
              This reset link can’t be used
            </h1>
            <p className="font-body text-[15px] leading-7 text-on-surface-variant text-pretty">{tokenState.error}</p>
          </div>
          <div className="flex w-full flex-col gap-3">
            <PrimaryButton as={Link} to="/forgot-password">
              Request a new reset link
            </PrimaryButton>
            <Link to="/login" className="font-label text-label-sm text-primary hover:text-primary-container underline decoration-primary/30 underline-offset-4 transition-colors">
              Back to sign in
            </Link>
          </div>
        </div>
      </AuthLayout>
    )
  }

  if (success) {
    return (
      <AuthLayout headerAction={headerAction} eyebrow="Secure account" title="Protect your workspace." subtitle="Your password has been updated. You can sign in with your new credentials.">
        <div className="flex flex-col items-center gap-6 py-4 text-center auth-enter">
          <div className="w-14 h-14 rounded-2xl bg-green-50 text-green-600 inline-flex items-center justify-center ring-8 ring-green-500/[0.06]">
            <Check className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-label text-[11px] uppercase tracking-[0.14em] text-green-700/80">All set</p>
            <h1 className="font-display text-[32px] leading-[38px] tracking-tight text-on-surface text-balance">
              Password updated
            </h1>
            <p className="font-body text-[15px] leading-7 text-on-surface-variant text-pretty">
              Your account is secure. Sign in with your new password to continue.
            </p>
          </div>
          <PrimaryButton as={Link} to="/login">
            Continue to sign in
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </PrimaryButton>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout headerAction={headerAction} eyebrow="Secure account" title="Protect your workspace." subtitle="Choose a strong password to keep your store and earnings safe.">
      <div className="flex flex-col gap-2 auth-enter">
        <div className="w-12 h-12 rounded-2xl bg-primary-tint text-primary inline-flex items-center justify-center mb-1">
          <KeyRound className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="font-label text-[11px] uppercase tracking-[0.14em] text-primary/80">New password</p>
        <h1 className="font-display text-[34px] leading-[40px] tracking-tight text-on-surface text-balance">
          Create a new password
        </h1>
        <p className="font-body text-[15px] leading-7 text-on-surface-variant text-pretty">
          Make it strong and memorable. You’ll use this to sign in next time.
        </p>
      </div>

      <form className="flex flex-col gap-5 auth-enter-delay-1" onSubmit={handleSubmit} noValidate>
        <div className="flex flex-col gap-3">
          <PasswordInput
            id="password"
            label="New password"
            value={password}
            onChange={(v) => { setPassword(v); if (errors.password) setErrors((e) => ({ ...e, password: '' })); }}
            placeholder="At least 8 characters"
            error={errors.password}
            autoComplete="new-password"
          />
          {password ? (
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5 flex-1" aria-hidden="true">
                {[0,1,2,3].map((i) => (
                  <span key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i < score ? strengthTone[score] : 'bg-outline-variant/30'}`} />
                ))}
              </div>
              <span className="font-label text-label-sm text-on-surface-variant w-14 text-right">{strengthLabel}</span>
            </div>
          ) : (
            <p className="font-body text-label-sm text-on-surface-variant flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />Use at least 8 characters.</p>
          )}
        </div>

        <PasswordInput
          id="confirm"
          label="Confirm new password"
          value={confirm}
          onChange={(v) => { setConfirm(v); if (errors.confirm) setErrors((e) => ({ ...e, confirm: '' })); }}
          placeholder="Repeat your password"
          error={errors.confirm}
          autoComplete="new-password"
          hint={confirm && confirm === password && !errors.confirm ? 'Passwords match.' : undefined}
        />

        {formError && <StatusAlert type="error">{formError}</StatusAlert>}

        <PrimaryButton loading={loading}>
          {loading ? 'Updating password...' : 'Update password'}
        </PrimaryButton>
      </form>

      <p className="font-body text-body-sm text-on-surface-variant text-center auth-enter-delay-2">
        Link expired?{' '}
        <Link to="/forgot-password" className="font-label text-primary hover:text-primary-container underline decoration-primary/30 underline-offset-4 transition-colors">
          Request a new one
        </Link>
      </p>
    </AuthLayout>
  )
}
