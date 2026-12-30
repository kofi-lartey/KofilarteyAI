import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { OnboardingHeader } from '../../components/onboarding/OnboardingHeader';
import { OnboardingLayout } from '../../components/onboarding/OnboardingLayout';
import { loadOnboarding, saveOnboarding } from '../../components/onboarding/onboardingStore';
import { useAuth } from '../../auth/AuthContext';

export default function OnboardingStatus() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const data = loadOnboarding();
  const connected = data.payment.connected;
  const success = connected || data.payment.skipped;

  const setState = (state) => {
    saveOnboarding({ ...data, status: { state } });
    navigate('/onboarding/status');
  };

  return (
    <OnboardingLayout header={<OnboardingHeader step={4} title={connected ? 'Connected' : 'Setup status'} onSaveExit={() => navigate('/')} />} maxWidth="max-w-2xl">
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-gutter-xl py-section-sm">
        <div className="flex flex-col items-center gap-gutter-md rounded-md border border-outline-variant bg-surface-container-lowest p-gutter-xl text-center shadow-md">
          <span className={`inline-flex h-16 w-16 items-center justify-center rounded-full ${success ? 'bg-primary-tint text-primary' : 'bg-error-container text-error'}`}>
            {success ? <CheckCircle2 className="h-8 w-8" aria-hidden="true" /> : <XCircle className="h-8 w-8" aria-hidden="true" />}
          </span>
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-display text-display-md-mobile text-on-surface md:text-display-md">
              {connected ? 'Payments connected' : data.payment.skipped ? 'You’re ready to preview' : 'Connection declined'}
            </h1>
            <p className="text-pretty font-body text-body-md text-on-surface-variant">
              {connected
                ? 'Paystack is connected. Your store can accept payments as soon as you publish.'
                : data.payment.skipped
                  ? 'No problem — you can connect Paystack later in Settings. Your store draft is saved.'
                  : 'We couldn’t connect Paystack. You can try again or continue without payments for now.'}
            </p>
          </div>

          <div className="flex w-full flex-col gap-gutter-sm pt-gutter-sm sm:flex-row sm:justify-center">
            {success ? (
              <button type="button" onClick={async () => { saveOnboarding({ ...data, status: { state: 'success', completed: true } }); await refreshUser(); navigate('/dashboard'); }} className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-primary px-gutter-lg py-3.5 font-label text-label-lg text-on-primary transition-colors hover:bg-primary-container">
                <span>Go to dashboard</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button type="button" onClick={() => navigate('/onboarding/payments')} className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-primary px-gutter-lg py-3.5 font-label text-label-lg text-on-primary transition-colors hover:bg-primary-container">
                <span>Try again</span>
              </button>
            )}
            <Link to="/onboarding/payments" className="inline-flex items-center justify-center gap-gutter-sm rounded-full border border-outline-variant bg-surface-container-lowest px-gutter-lg py-3.5 font-label text-label-lg text-on-surface transition-colors hover:bg-surface-container-low">
              Back to payments
            </Link>
          </div>

          <div className="flex gap-gutter-sm pt-gutter-xs">
            <button type="button" onClick={() => { saveOnboarding({ ...data, payment: { ...data.payment, connected: false, skipped: false }, status: { state: 'declined' } }); }} className="font-label text-label-sm text-on-surface-variant underline underline-offset-4">Simulate declined</button>
            <button type="button" onClick={() => { saveOnboarding({ ...data, payment: { ...data.payment, connected: true, skipped: false }, status: { state: 'success' } }); }} className="font-label text-label-sm text-on-surface-variant underline underline-offset-4">Simulate success</button>
          </div>
        </div>
      </div>
    </OnboardingLayout>
  );
}


