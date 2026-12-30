import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, CircleX, Loader2, Mail } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { validateEmail } from '../auth/password'
import { loadOnboarding } from '../components/onboarding/onboardingStore'
import AuthLayout from '../components/auth/AuthLayout'
import DemoLinkBox from '../components/auth/DemoLinkBox'
import PrimaryButton from '../components/auth/PrimaryButton'
import SecondaryButton from '../components/auth/SecondaryButton'
import StatusAlert from '../components/auth/StatusAlert'
import TextInput from '../components/auth/TextInput'

export default function VerifyEmail() {
  const { verifyEmail, resendVerification } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const emailParam = searchParams.get('email')
  const started = useRef(false)
  const [status, setStatus] = useState(token ? 'loading' : 'no-token')
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState(emailParam || '')
  const [demoUrl, setDemoUrl] = useState('')
  const [resendError, setResendError] = useState('')
  const [resendSuccess, setResendSuccess] = useState('')
  const [cooldown, setCooldown] = useState(0)
  const [resending, setResending] = useState(false)

  useEffect(() => {
    if (cooldown <= 0) return
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => window.clearTimeout(t)
  }, [cooldown])

  useEffect(() => {
    if (started.current) return
    started.current = true

    if (!token) {
      setStatus('no-token')
      setMessage('Enter your email and we’ll generate a new verification link.')
      return
    }

    const result = verifyEmail(token)
    if (result.ok) {
      setStatus('success')
      if (result.user?.email) setEmail(result.user.email)
      const state = loadOnboarding()
      if (state.status?.state !== 'success') {
        // keep success UI visible briefly, then route
        window.setTimeout(() => navigate('/onboarding/about-you'), 1200)
      }
    } else {
      setStatus('error')
      setMessage(result.error || 'This verification link is invalid or has expired.')
    }
  }, [token, verifyEmail, navigate])

  function handleResend(event) {
    event.preventDefault()
    if (cooldown > 0 || resending) return
    setResendError('')
    setResendSuccess('')

    if (!validateEmail(email)) {
      setResendError('Enter a valid email address.')
      return
    }

    setResending(true)
    const result = resendVerification(email)
    setResending(false)
    if (result.ok) {
      setDemoUrl(result.demoVerificationUrl)
      setResendSuccess('A new verification link is ready.')
      setCooldown(30)
    } else {
      setResendError(result.error)
    }
  }

  const headerAction = (
    <Link to="/login" className="inline-flex items-center gap-1.5 font-label text-[13px] text-primary hover:text-primary-container transition-colors">
      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
      Back to sign in
    </Link>
  )

  if (status === 'loading') {
    return (
      <AuthLayout headerAction={headerAction} eyebrow="Verify your email" title="One quick step to launch." subtitle="We’re confirming your email so you can start building your store.">
        <div className="flex flex-col items-center gap-5 py-8 text-center auth-enter">
          <div className="w-14 h-14 rounded-2xl bg-primary-tint text-primary inline-flex items-center justify-center ring-8 ring-primary/[0.05]">
            <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
          </div>
          <div>
            <p className="font-label text-[11px] uppercase tracking-[0.14em] text-primary/80">Verifying</p>
            <h1 className="font-headline text-headline-md text-on-surface mt-2">Confirming your email</h1>
            <p className="font-body text-body-md text-on-surface-variant mt-2">This only takes a moment…</p>
          </div>
        </div>
      </AuthLayout>
    )
  }

  if (status === 'success') {
    return (
      <AuthLayout headerAction={headerAction} eyebrow="Verify your email" title="One quick step to launch." subtitle="Your account is confirmed. Let’s set up your store.">
        <div className="flex flex-col items-center gap-6 py-4 text-center auth-enter">
          <div className="w-14 h-14 rounded-2xl bg-green-50 text-green-600 inline-flex items-center justify-center ring-8 ring-green-500/[0.06]">
            <Check className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-label text-[11px] uppercase tracking-[0.14em] text-green-700/80">Verified</p>
            <h1 className="font-display text-[32px] leading-[38px] tracking-tight text-on-surface text-balance">
              Email verified
            </h1>
            <p className="font-body text-[15px] leading-7 text-on-surface-variant text-pretty">
              Your store is ready. Next, we’ll help you set it up.
            </p>
          </div>
          <PrimaryButton as={Link} to="/onboarding/about-you">
            Continue setup
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </PrimaryButton>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout headerAction={headerAction} eyebrow="Verify your email" title="One quick step to launch." subtitle="Confirm your email to secure your account and publish your store.">
      <div className="flex flex-col gap-2 auth-enter">
        <div className="w-12 h-12 rounded-2xl bg-primary-tint text-primary inline-flex items-center justify-center mb-1">
          <Mail className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="font-label text-[11px] uppercase tracking-[0.14em] text-primary/80">Email verification</p>
        <h1 className="font-display text-[34px] leading-[40px] tracking-tight text-on-surface text-balance">
          {status === 'error' ? 'Verification link expired' : 'Verify your email'}
        </h1>
        <p className="font-body text-[15px] leading-7 text-on-surface-variant text-pretty">
          {message}
        </p>
      </div>

      <form onSubmit={handleResend} className="flex flex-col gap-5 auth-enter-delay-1">
        <TextInput
          id="verify-email"
          label="Email address"
          type="email"
          value={email}
          onChange={(v) => { setEmail(v); if (resendError) setResendError(''); }}
          placeholder="you@example.com"
          error={resendError}
          autoComplete="email"
          leading={<Mail className="h-4 w-4" aria-hidden="true" />}
        />
        <SecondaryButton type="submit" loading={resending} disabled={cooldown > 0}>
          {cooldown > 0 ? `Resend available in ${cooldown}s` : 'Resend verification email'}
        </SecondaryButton>
      </form>

      {resendSuccess && <StatusAlert type="success" className="auth-enter">{resendSuccess}</StatusAlert>}
      {demoUrl && (
        <div className="auth-enter">
          <DemoLinkBox
            title="Verification link (demo)"
            description="This demo simulates the email. Open the link below to verify."
            url={demoUrl}
          />
        </div>
      )}

      <p className="font-body text-body-sm text-on-surface-variant text-center auth-enter-delay-2">
        Already verified?{' '}
        <Link to="/login" className="font-label text-primary hover:text-primary-container underline decoration-primary/30 underline-offset-4 transition-colors">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
