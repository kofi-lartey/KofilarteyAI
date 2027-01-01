import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { OnboardingHeader } from '../../components/onboarding/OnboardingHeader';
import { OnboardingLayout } from '../../components/onboarding/OnboardingLayout';
import { loadOnboarding, saveOnboarding } from '../../components/onboarding/onboardingStore';
import { useAuth } from '../../auth/AuthContext';

function formatTrialEnd(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GH', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function OnboardingStatus() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const data = loadOnboarding();
  const payment = data.payment || {};
  const planKey = data.plan || payment.plan || 'free';
  const isTrial = planKey === 'pro_trial';
  const trialEndsAt = payment.trialEndsAt || null;
  const connected = Boolean(payment.connected);
  const pending = !connected;

  const finishOnboarding = async () => {
    saveOnboarding({ ...data, status: { state: 'success', completed: true } });
    await refreshUser();
    navigate('/dashboard');
  };

  const title = connected ? 'Payments connected' : isTrial ? 'Pro trial active' : 'You’re ready to preview';
  const body = connected
    ? 'Paystack is connected. Your store can accept payments as soon as you publish.'
    : isTrial
      ? `Your 14-day Pro trial is active${trialEndsAt ? ` until ${formatTrialEnd(trialEndsAt)}` : ''}. You keep the 0% platform fee during the trial. Finish payout setup in Settings before accepting payments.`
      : 'Your store draft is saved. Choose the free plan now or upgrade later; finish payout setup in Settings before accepting payments.';

  return (
    <OnboardingLayout header={<OnboardingHeader step={4} title={connected ? 'Connected' : isTrial ? 'Pro trial' : 'Setup status'} onSaveExit={() => navigate('/')} />} maxWidth="max-w-2xl">
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-gutter-xl py-section-sm">
        <div className="flex flex-col items-center gap-gutter-md rounded-md border border-outline-variant bg-surface-container-lowest p-gutter-xl text-center shadow-md">
          <span className={`inline-flex h-16 w-16 items-center justify-center rounded-full ${pending ? 'bg-amber-50 text-amber-700' : 'bg-primary-tint text-primary'}`}>
            {pending ? <XCircle className="h-8 w-8" aria-hidden="true" /> : <CheckCircle2 className="h-8 w-8" aria-hidden="true" />}
          </span>
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-display text-display-md-mobile text-on-surface md:text-display-md">{title}</h1>
            <p className="text-pretty font-body text-body-md text-on-surface-variant">{body}</p>
          </div>
        </div>

        <div className="flex w-full flex-col gap-gutter-sm pt-gutter-sm sm:flex-row sm:justify-center">
          <button type="button" onClick={finishOnboarding} className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-primary px-gutter-lg py-3.5 font-label text-label-lg text-on-primary transition-colors hover:bg-primary-container">
            <span>{pending ? 'Go to dashboard (preview)' : 'Go to dashboard'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <Link to="/dashboard/settings" className="inline-flex items-center justify-center gap-gutter-sm rounded-full border border-outline-variant bg-surface-container-lowest px-gutter-lg py-3.5 font-label text-label-lg text-on-surface transition-colors hover:bg-surface-container-low">
            {pending ? 'Finish payout setup' : 'Back to payments'}
          </Link>
        </div>
      </div>
    </OnboardingLayout>
  );
}