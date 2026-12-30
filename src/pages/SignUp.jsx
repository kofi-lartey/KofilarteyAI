import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, CircleX, Globe, Mail } from 'lucide-react';
import { resetOnboarding } from '../components/onboarding/onboardingStore'
import { useAuth } from '../auth/AuthContext';
import AuthLayout from '../components/auth/AuthLayout';
import PasswordInput from '../components/auth/PasswordInput';
import PrimaryButton from '../components/auth/PrimaryButton';
import SecondaryButton from '../components/auth/SecondaryButton';
import StatusAlert from '../components/auth/StatusAlert';
import TextInput from '../components/auth/TextInput';
import DemoLinkBox from '../components/auth/DemoLinkBox';

const TAKEN_HANDLES = new Set(['admin', 'support', 'test', 'kofilartey', 'help', 'api', 'www']);

function sanitizeHandle(value) {
  return value.toLowerCase().replace(/[^a-z0-9-_]/g, '');
}

function validateHandle(value) {
  if (!value) return { state: 'empty', message: 'Claim a short handle for your store link.' };
  if (!/^[a-z0-9][a-z0-9-_]{2,29}$/.test(value)) {
    return { state: 'invalid', message: 'Use 3–30 characters: letters, numbers, hyphens, or underscores.' };
  }
  if (TAKEN_HANDLES.has(value)) {
    return { state: 'taken', message: `kofilartey.com/${value} is already taken.` };
  }
  return { state: 'available', message: `kofilartey.com/${value} is available.` };
}

function passwordStrength(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score++;
  if (password.length >= 12) score++;
  const labels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];
  const tones = ['bg-outline-variant/40', 'bg-error/70', 'bg-amber-400', 'bg-primary/70', 'bg-green-500'];
  return { score, label: labels[score], tone: tones[score] };
}

export default function SignUpPage() {
  const { signup, resendVerification } = useAuth();
  const [handle, setHandle] = useState('kofi');
  const [email, setEmail] = useState('kofi@larteycoaching.com');
  const [password, setPassword] = useState('coaching2026');
  const [touched, setTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [verificationUrl, setVerificationUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [resendMessage, setResendMessage] = useState('');
  const [resendError, setResendError] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  const handleStatus = useMemo(() => validateHandle(handle), [handle]);
  const strength = useMemo(() => passwordStrength(password), [password]);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const canSubmit = handleStatus.state === 'available' && emailOk && password.length >= 8;

  async function onSubmit(e) {
    e.preventDefault();
    setTouched(true);
    setFormError('');
    if (!canSubmit) return;
    setLoading(true);
    const result = await signup({ handle, email, password });
    setLoading(false);
    if (!result.ok) {
      setFormError(result.error || 'Could not create your account. Please try again.');
      return;
    }
    resetOnboarding()
    setVerificationUrl(result.demoVerificationUrl || '');
    setSubmitted(true);
    setCooldown(30);
  }

  async function handleResend() {
    if (cooldown > 0 || loading) return;
    setResendMessage('');
    setResendError('');
    setLoading(true);
    const result = await resendVerification(email);
    setLoading(false);
    if (result.ok) {
      if (result.demoVerificationUrl) setVerificationUrl(result.demoVerificationUrl);
      setResendMessage('A new verification link is ready.');
      setCooldown(30);
    } else {
      setResendError(result.error || 'Could not resend verification link.');
    }
  }

  if (submitted) {
    return (
      <AuthLayout
        eyebrow="You're almost live"
        title="Your store link is reserved."
        subtitle="Verify your email and we’ll take you straight into setup."
        previewHandle={handle}
        headerAction={
          <p className="font-body text-[13px] text-on-surface-variant">
            Already verified?{' '}
            <Link to="/login" className="font-label text-primary hover:text-primary-container underline decoration-primary/30 underline-offset-4 transition-colors">
              Sign in
            </Link>
          </p>
        }
      >
        <div className="flex flex-col gap-6 auth-enter">
          <div className="w-14 h-14 rounded-2xl bg-primary-tint text-primary inline-flex items-center justify-center ring-8 ring-primary/[0.05]">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-label text-[11px] uppercase tracking-[0.14em] text-primary/80">Check your email</p>
            <h1 className="font-display text-[34px] leading-[40px] tracking-tight text-on-surface text-balance">
              Verify your email
            </h1>
            <p className="font-body text-[15px] leading-7 text-on-surface-variant text-pretty">
              We created a verification link for <span className="font-title text-on-surface">{email}</span>. Open it to activate <span className="font-title text-on-surface">kofilartey.com/{handle || 'yourname'}</span>.
            </p>
          </div>

          {verificationUrl ? (
            <DemoLinkBox
              title="Verification link (demo)"
              description="This demo simulates the email. Open the link below to verify and continue setup."
              url={verificationUrl}
            />
          ) : null}

          {resendMessage ? <StatusAlert type="success">{resendMessage}</StatusAlert> : null}
          {resendError ? <StatusAlert type="error">{resendError}</StatusAlert> : null}

          <div className="flex flex-col gap-3">
            <SecondaryButton onClick={handleResend} disabled={loading || cooldown > 0} loading={loading}>
              {cooldown > 0 ? `Resend available in ${cooldown}s` : 'Resend verification link'}
            </SecondaryButton>
            <button type="button" onClick={() => { setSubmitted(false); setResendMessage(''); setResendError(''); }} className="font-label text-label-sm text-on-surface-variant hover:text-primary transition-colors text-center">
              Change email or handle
            </button>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      eyebrow="Start selling in minutes"
      title="Your expertise, beautifully packaged."
      subtitle="Claim your link, add products or bookings, and let clients buy without friction."
      previewHandle={handle}
      maxWidth="max-w-[560px]"
      cardClassName="p-6 sm:p-7"
      headerAction={
        <p className="font-body text-[13px] text-on-surface-variant">
          Already have a store?{' '}
          <Link to="/login" className="font-label text-primary hover:text-primary-container underline decoration-primary/30 underline-offset-4 transition-colors">
            Sign in
          </Link>
        </p>
      }
    >
      <div className="flex flex-col gap-1.5 auth-enter">
        <p className="font-label text-[11px] uppercase tracking-[0.14em] text-primary/80">Create account</p>
        <h1 className="font-display text-[30px] leading-[36px] sm:text-[36px] sm:leading-[42px] tracking-tight text-on-surface text-balance">
          Create your coaching store
        </h1>
        <p className="font-body text-[14px] leading-6 text-on-surface-variant text-pretty">
          Claim your link and launch in minutes.
        </p>
      </div>

      <div className="flex flex-col gap-4 auth-enter-delay-1">
        <button
          type="button"
          className="inline-flex w-full items-center justify-center gap-3 rounded-full border border-outline-variant/80 bg-white/70 px-5 py-3 font-label text-[14px] text-on-surface shadow-[0_1px_2px_rgba(30,27,46,0.04)] backdrop-blur-sm transition-all duration-200 ease-out hover:bg-surface-container-low hover:border-primary/20 hover:-translate-y-px active:translate-y-0 active:scale-[0.985]"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC5E" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
          <span>Continue with Google</span>
        </button>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-outline-variant/60" />
          <span className="font-body text-[12px] text-on-surface-variant">or continue with email</span>
          <div className="h-px flex-1 bg-outline-variant/60" />
        </div>

        <form className="flex flex-col gap-3.5" onSubmit={onSubmit} noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="store-handle" className="font-label text-[13px] text-on-surface">Store link</label>
              <div className={`flex items-center rounded-2xl border bg-white/70 px-4 py-3 shadow-[0_1px_2px_rgba(30,27,46,0.03)] backdrop-blur-sm transition-all duration-200 focus-within:ring-4 ${handleStatus.state === 'available' ? 'border-green-300 focus-within:border-green-500 focus-within:ring-green-500/10' : handleStatus.state === 'taken' || handleStatus.state === 'invalid' ? 'border-error/40 focus-within:border-error focus-within:ring-error/10' : 'border-outline-variant/80 hover:border-primary/25 focus-within:border-primary focus-within:ring-primary/10'}`}>
                <span className="inline-flex items-center gap-2 pr-1 text-on-surface-variant/70 shrink-0">
                  <Globe className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-body text-[13px] text-on-surface-variant/75 select-none shrink-0">/</span>
                <input
                  id="store-handle"
                  name="handle"
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(sanitizeHandle(e.target.value))}
                  placeholder="yourname"
                  autoComplete="username"
                  className="w-full min-w-0 border-0 bg-transparent p-0 pl-0.5 font-title text-[14px] text-on-surface placeholder:text-on-surface-variant/40 focus:ring-0 outline-none"
                  aria-describedby="handle-status"
                />
                <span className="ml-2 shrink-0">
                  {handleStatus.state === 'available' ? <CheckCircle2 className="h-4 w-4 text-green-600" aria-hidden="true" /> : handleStatus.state === 'taken' || handleStatus.state === 'invalid' ? <CircleX className="h-4 w-4 text-error" aria-hidden="true" /> : <span className="w-4 h-4 block" />}
                </span>
              </div>
              <p id="handle-status" className={`font-body text-[11px] leading-4 min-h-[16px] ${handleStatus.state === 'available' ? 'text-green-700' : handleStatus.state === 'taken' || handleStatus.state === 'invalid' ? 'text-error' : 'text-on-surface-variant'}`}>{handleStatus.state === 'empty' ? 'kofilartey.com/yourname' : handleStatus.message}</p>
            </div>

            <TextInput
              id="email"
              label="Email address"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="you@example.com"
              autoComplete="email"
              error={touched && !emailOk ? 'Enter a valid email address.' : ''}
              leading={<Mail className="h-4 w-4" aria-hidden="true" />}
            />
          </div>

          <div className="flex flex-col gap-2">
            <PasswordInput
              id="password"
              label="Password"
              value={password}
              onChange={setPassword}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              error={touched && password.length < 8 ? 'Password must be at least 8 characters.' : ''}
            />
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5 flex-1" aria-hidden="true">
                {[0,1,2,3].map((i) => (
                  <span key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${password && i < strength.score ? strength.tone : 'bg-outline-variant/30'}`} />
                ))}
              </div>
              <span className="font-label text-[11px] text-on-surface-variant w-12 text-right">{password ? strength.label : '8+ chars'}</span>
            </div>
          </div>

          {formError ? <StatusAlert type="error">{formError}</StatusAlert> : null}

          <div className="pt-1 flex flex-col gap-3">
            <PrimaryButton loading={loading}>
              {loading ? 'Creating your store...' : <>Create my store <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" /></>}
            </PrimaryButton>
            <p className="font-body text-[11px] leading-5 text-on-surface-variant text-center text-pretty">
              By creating an account, you agree to our <span className="text-on-surface underline decoration-outline-variant underline-offset-2">Terms</span> and <span className="text-on-surface underline decoration-outline-variant underline-offset-2">Privacy Policy</span>.
            </p>
          </div>
        </form>
      </div>
    </AuthLayout>
  );
}
