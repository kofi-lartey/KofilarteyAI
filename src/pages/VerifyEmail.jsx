import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, KeyRound, Mail } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { validateEmail } from '../auth/password'
import AuthLayout from '../components/auth/AuthLayout'
import PrimaryButton from '../components/auth/PrimaryButton'
import SecondaryButton from '../components/auth/SecondaryButton'
import StatusAlert from '../components/auth/StatusAlert'
import TextInput from '../components/auth/TextInput'

export default function VerifyEmail() {
  const { verifyEmail, resendVerification } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const emailParam = searchParams.get('email') || ''
  const [email, setEmail] = useState(emailParam)
  const [code, setCode] = useState('')
  const [status, setStatus] = useState('idle')
  const [message, setMessage] = useState('')
  const [resendError, setResendError] = useState('')
  const [resendSuccess, setResendSuccess] = useState('')
  const [cooldown, setCooldown] = useState(0)
  const [resending, setResending] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (cooldown <= 0) return
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => window.clearTimeout(t)
  }, [cooldown])

  async function handleVerify(event) {
    event.preventDefault()
    setMessage('')
    setStatus('idle')

    if (!validateEmail(email)) {
      setStatus('error')
      setMessage('Enter a valid email address.')
      return
    }
    if (!/^\d{6}$/.test(code.trim())) {
      setStatus('error')
      setMessage('Enter the 6-digit code from your email.')
      return
    }

    setSubmitting(true)
    const result = await verifyEmail({ email, code: code.trim() })
    setSubmitting(false)

    if (result.ok) {
      setStatus('success')
      setMessage(result.alreadyVerified ? 'This email is already verified.' : '')
    } else {
      setStatus('error')
      setMessage(result.error || 'Verification failed.')
    }
  }

  async function handleResend() {
    if (cooldown > 0 || resending) return
    setResendError('')
    setResendSuccess('')

    if (!validateEmail(email)) {
      setResendError('Enter a valid email address.')
      return
    }

    setResending(true)
    const result = await resendVerification(email)
    setResending(false)
    if (result.ok) {
      setResendSuccess('A new verification code was sent.')
      setCooldown(30)
    } else {
      setResendError(result.error || 'Could not resend verification code.')
    }
  }

  const headerAction = (
    <Link to="/login" className="inline-flex items-center gap-1.5 font-label text-[13px] text-primary hover:text-primary-container transition-colors">
      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
      Back to sign in
    </Link>
  )

  if (status === 'success') {
    return (
      <AuthLayout headerAction={headerAction} eyebrow="Verify your email" title="One quick step to launch." subtitle="Your account is confirmed. Continue to setup.">
        <div className="flex flex-col items-center gap-5 py-4 text-center auth-enter">
          <div className="w-14 h-14 rounded-2xl bg-green-50 text-green-600 inline-flex items-center justify-center ring-8 ring-green-500/[0.06]">
            <Check className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-label text-[11px] uppercase tracking-[0.14em] text-green-700/80">Verified</p>
            <h1 className="font-display text-[32px] leading-[38px] tracking-tight text-on-surface text-balance">
              Email verified
            </h1>
            <p className="font-body text-[15px] leading-7 text-on-surface-variant text-pretty">
              {message || 'Your email is confirmed. Continue to set up your store.'}
            </p>
          </div>
          <PrimaryButton as={Link} to="/onboarding/about-you">
            Continue to setup
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </PrimaryButton>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout headerAction={headerAction} eyebrow="Verify your email" title="One quick step to launch." subtitle="Enter the 6-digit code we sent to your email to activate your account.">
      <div className="flex flex-col gap-2 auth-enter">
        <div className="w-12 h-12 rounded-2xl bg-primary-tint text-primary inline-flex items-center justify-center mb-1">
          <Mail className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="font-label text-[11px] uppercase tracking-[0.14em] text-primary/80">Email verification</p>
        <h1 className="font-display text-[32px] leading-[38px] sm:text-[34px] sm:leading-[40px] tracking-tight text-on-surface text-balance">
          Enter your code
        </h1>
        <p className="font-body text-[14px] leading-6 text-on-surface-variant text-pretty">
          We sent a 6-digit verification code to your email. It expires in 10 minutes.
        </p>
      </div>

      <form onSubmit={handleVerify} className="flex flex-col gap-4 auth-enter-delay-1" noValidate>
        <TextInput
          id="verify-email"
          label="Email address"
          type="email"
          value={email}
          onChange={(v) => { setEmail(v); if (status === 'error') setStatus('idle'); }}
          placeholder="you@example.com"
          autoComplete="email"
          leading={<Mail className="h-4 w-4" aria-hidden="true" />}
        />

        <TextInput
          id="verify-code"
          label="Verification code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          value={code}
          onChange={(v) => { setCode(v.replace(/\D/g, '').slice(0, 6)); if (status === 'error') setStatus('idle'); }}
          placeholder="Enter 6-digit code"
          leading={<KeyRound className="h-4 w-4" aria-hidden="true" />}
          hint="Check spam/junk if you don’t see it."
        />

        {status === 'error' && message ? <StatusAlert type="error">{message}</StatusAlert> : null}
        {resendSuccess ? <StatusAlert type="success">{resendSuccess}</StatusAlert> : null}
        {resendError ? <StatusAlert type="error">{resendError}</StatusAlert> : null}

        <div className="flex flex-col gap-3 pt-1">
          <PrimaryButton loading={submitting}>
            {submitting ? 'Verifying...' : 'Verify email'}
          </PrimaryButton>
          <SecondaryButton type="button" onClick={handleResend} loading={resending} disabled={cooldown > 0 || submitting}>
            {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
          </SecondaryButton>
        </div>
      </form>

      <p className="font-body text-[13px] text-on-surface-variant text-center auth-enter-delay-2">
        Already verified?{' '}
        <Link to="/login" className="font-label text-primary hover:text-primary-container underline decoration-primary/30 underline-offset-4 transition-colors">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
