import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Mail } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { validateEmail } from '../auth/password'
import AuthLayout from '../components/auth/AuthLayout'
import PasswordInput from '../components/auth/PasswordInput'
import PrimaryButton from '../components/auth/PrimaryButton'
import StatusAlert from '../components/auth/StatusAlert'
import TextInput from '../components/auth/TextInput'

export default function Login() {
  const { login, isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [needsVerification, setNeedsVerification] = useState(false)
  const [loading, setLoading] = useState(false)

  const from = location.state?.from?.pathname || '/dashboard'

  if (isAuthenticated) {
    const dest = (user?.role === 'admin' || user?.isSuperAdmin) ? '/admin/overview' : from
    return <Navigate to={dest} replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    setNeedsVerification(false)

    const nextErrors = {}
    if (!email) nextErrors.email = 'Enter your email address.'
    else if (!validateEmail(email)) nextErrors.email = 'Enter a valid email address.'
    if (!password) nextErrors.password = 'Enter your password.'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setLoading(true)
    const result = await login({ email, password })
    setLoading(false)

if (result.ok) {
      const onboardingComplete = Boolean(result.user?.onboardingCompleted);
      const isAdmin = result.user?.role === 'admin' || result.user?.isSuperAdmin;
      navigate(isAdmin ? '/admin/overview' : (onboardingComplete ? from : '/onboarding/about-you'), { replace: true })
      return
    }

    setFormError(result.error)
    setNeedsVerification(result.code === 'EMAIL_NOT_VERIFIED')
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Pick up where you left off."
      subtitle="Log in to manage your store, products, bookings, and audience from one calm workspace."
      previewHandle="kofi"
      headerAction={
        <p className="font-body text-[13px] text-on-surface-variant">
          New here?{' '}
          <Link to="/sign-up" className="font-label text-primary hover:text-primary-container underline decoration-primary/30 underline-offset-4 transition-colors">
            Create your store
          </Link>
        </p>
      }
    >
      <div className="flex flex-col gap-1.5 auth-enter">
        <p className="font-label text-[11px] uppercase tracking-[0.14em] text-primary/80">Sign in</p>
        <h1 className="font-display text-[32px] leading-[38px] sm:text-[36px] sm:leading-[42px] tracking-tight text-on-surface text-balance">
          Welcome back
        </h1>
        <p className="font-body text-[14px] leading-6 text-on-surface-variant text-pretty">
          Use your email and password to access your creator dashboard.
        </p>
      </div>

      <form className="flex flex-col gap-4 auth-enter-delay-1" onSubmit={handleSubmit} noValidate>
        <TextInput
          id="email"
          label="Email address"
          type="email"
          value={email}
          onChange={(v) => { setEmail(v); if (errors.email) setErrors((e) => ({ ...e, email: '' })); }}
          placeholder="you@example.com"
          error={errors.email}
          autoComplete="email"
          leading={<Mail className="h-4 w-4" aria-hidden="true" />}
        />

        <div className="flex flex-col gap-2">
          <PasswordInput
            id="password"
            label="Password"
            labelHint={
              <Link to="/forgot-password" className="font-label text-label-sm text-primary hover:text-primary-container transition-colors">
                Forgot password?
              </Link>
            }
            value={password}
            onChange={(v) => { setPassword(v); if (errors.password) setErrors((e) => ({ ...e, password: '' })); }}
            placeholder="Enter your password"
            error={errors.password}
            autoComplete="current-password"
          />
        </div>

        {formError && (
          <StatusAlert type={needsVerification ? 'info' : 'error'} className="auth-enter">
            <div className="flex flex-col gap-2">
              <span>{formError}</span>
              {needsVerification && (
                <button
                  type="button"
                  onClick={() => navigate(`/verify-email?email=${encodeURIComponent(email)}`)}
                  className="w-fit font-label text-label-sm text-primary underline decoration-primary/30 underline-offset-4 hover:text-primary-container"
                >
                  Resend verification email
                </button>
              )}
            </div>
          </StatusAlert>
        )}

        <div className="pt-0.5 flex flex-col gap-3">
          <PrimaryButton loading={loading}>
            {loading ? 'Signing in...' : <>Sign in <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" /></>}
          </PrimaryButton>
          <p className="font-body text-[13px] text-on-surface-variant text-center">
            Don&apos;t have a store yet?{' '}
            <Link to="/sign-up" className="font-label text-primary hover:text-primary-container underline decoration-primary/30 underline-offset-4 transition-colors">
              Create one free
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  )
}

