import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Mail, Send } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { validateEmail } from '../auth/password'
import AuthLayout from '../components/auth/AuthLayout'
import DemoLinkBox from '../components/auth/DemoLinkBox'
import PrimaryButton from '../components/auth/PrimaryButton'
import SecondaryButton from '../components/auth/SecondaryButton'
import StatusAlert from '../components/auth/StatusAlert'
import TextInput from '../components/auth/TextInput'

export default function ForgotPassword() {
  const { forgotPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [resetUrl, setResetUrl] = useState('')
  const [resending, setResending] = useState(false)
  const [resendSuccess, setResendSuccess] = useState('')
  const [resendError, setResendError] = useState('')
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => window.clearTimeout(t)
  }, [cooldown])

  function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setResendSuccess('')
    setResendError('')

    if (!validateEmail(email)) {
      setError('Enter a valid email address.')
      return
    }

    const result = forgotPassword(email)
    if (result.ok) {
      setResetUrl(result.demoResetUrl)
      setSent(true)
      setCooldown(30)
    } else {
      setError(result.error)
    }
  }

  function handleResend() {
    if (cooldown > 0 || resending) return
    setResending(true)
    setResendSuccess('')
    setResendError('')

    const result = forgotPassword(email)
    setResending(false)

    if (result.ok) {
      setResetUrl(result.demoResetUrl)
      setResendSuccess('A new reset link is ready.')
      setCooldown(30)
    } else {
      setResendError(result.error)
    }
  }

  if (sent) {
    return (
      <AuthLayout
        eyebrow="Password recovery"
        title="A fresh start, securely."
        subtitle="We’ll help you get back into your workspace with a secure one-time reset link."
        headerAction={
          <Link to="/login" className="inline-flex items-center gap-1.5 font-label text-[13px] text-primary hover:text-primary-container transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to sign in
          </Link>
        }
      >
        <div className="flex flex-col gap-6 auth-enter">
          <div className="w-14 h-14 rounded-2xl bg-primary-tint text-primary inline-flex items-center justify-center ring-8 ring-primary/[0.05]">
            <Mail className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-label text-[11px] uppercase tracking-[0.14em] text-primary/80">Check your inbox</p>
            <h1 className="font-display text-[34px] leading-[40px] tracking-tight text-on-surface text-balance">
              Reset link ready
            </h1>
            <p className="font-body text-[15px] leading-7 text-on-surface-variant text-pretty">
              We created a password reset link for <span className="font-title text-on-surface">{email}</span>. Open it to choose a new password.
            </p>
          </div>

          <DemoLinkBox
            title="Reset link (demo)"
            description="This demo simulates the email. Open the link below to reset your password."
            url={resetUrl}
          />

          {resendSuccess && <StatusAlert type="success">{resendSuccess}</StatusAlert>}
          {resendError && <StatusAlert type="error">{resendError}</StatusAlert>}

          <div className="flex flex-col gap-3">
            <SecondaryButton onClick={handleResend} disabled={resending || cooldown > 0}>
              {cooldown > 0 ? `Resend available in ${cooldown}s` : 'Resend reset link'}
            </SecondaryButton>
            <button type="button" onClick={() => { setSent(false); setCooldown(0); setResendSuccess(''); setResendError(''); }} className="font-label text-label-sm text-on-surface-variant hover:text-primary transition-colors text-center">
              Use a different email
            </button>
          </div>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      eyebrow="Password recovery"
      title="A fresh start, securely."
      subtitle="Forgot your password? It happens. We’ll send a secure link so you can get back in."
      headerAction={
        <Link to="/login" className="inline-flex items-center gap-1.5 font-label text-[13px] text-primary hover:text-primary-container transition-colors">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to sign in
        </Link>
      }
    >
      <div className="flex flex-col gap-2 auth-enter">
        <p className="font-label text-[11px] uppercase tracking-[0.14em] text-primary/80">Reset password</p>
        <h1 className="font-display text-[34px] leading-[40px] sm:text-[40px] sm:leading-[46px] tracking-tight text-on-surface text-balance">
          Forgot your password?
        </h1>
        <p className="font-body text-[15px] leading-7 text-on-surface-variant text-pretty">
          Enter the email you used for your store and we’ll send a reset link.
        </p>
      </div>

      <form className="flex flex-col gap-5 auth-enter-delay-1" onSubmit={handleSubmit} noValidate>
        <TextInput
          id="email"
          label="Email address"
          type="email"
          value={email}
          onChange={(v) => { setEmail(v); if (error) setError(''); }}
          placeholder="you@example.com"
          error={error}
          autoComplete="email"
          leading={<Mail className="h-4 w-4" aria-hidden="true" />}
        />

        <PrimaryButton>
          Send reset link
          <Send className="h-4 w-4" aria-hidden="true" />
        </PrimaryButton>
      </form>

      <p className="font-body text-body-sm text-on-surface-variant text-center auth-enter-delay-2">
        Remembered it?{' '}
        <Link to="/login" className="font-label text-primary hover:text-primary-container underline decoration-primary/30 underline-offset-4 transition-colors">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
