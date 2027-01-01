import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { OnboardingHeader } from '../../components/onboarding/OnboardingHeader';
import { OnboardingLayout } from '../../components/onboarding/OnboardingLayout';
import { loadOnboarding, saveOnboarding } from '../../components/onboarding/onboardingStore';
import { startProTrial } from '../../lib/profileApi';
import { FREE_PLAN, PRO_PLAN, formatPlanMoney } from '../../lib/plan';

export default function ConnectPayments() {
  const navigate = useNavigate();
  const [data] = useState(() => loadOnboarding());
  const [selectedPlan, setSelectedPlan] = useState('free');
  const [startingTrial, setStartingTrial] = useState(false);
  const [error, setError] = useState('');

  const finish = (patch) => {
    saveOnboarding({ ...data, plan: patch.plan, payment: { ...data.payment, ...patch } });
    navigate('/onboarding/status');
  };

  const continueWithPlan = async () => {
    if (selectedPlan === 'pro') {
      setStartingTrial(true);
      setError('');
      try {
        const result = await startProTrial();
        if (!result.ok) {
          setError(result.error || 'Could not start your Pro trial. Please try again.');
          return;
        }
        finish({ plan: 'pro_trial', trialStarted: true, trialEndsAt: result.plan?.trialEndsAt || result.billing?.plan?.trialEndsAt || null, connected: false, skipped: false });
      } catch {
        setError('Could not start your Pro trial. Please try again.');
      } finally {
        setStartingTrial(false);
      }
      return;
    }

    finish({ plan: 'free', trialStarted: false, connected: false, skipped: true });
  };

  return (
    <OnboardingLayout header={<OnboardingHeader step={4} title="Connect payments" onSaveExit={() => { saveOnboarding(data); navigate('/'); }} />} maxWidth="max-w-2xl">
      <div className="flex flex-col gap-gutter-xl">
<div className="flex flex-col gap-gutter-xs">
          <h1 className="text-balance font-display text-display-md-mobile text-on-surface md:text-display-md">Choose your plan and get set up</h1>
          <p className="text-pretty font-body text-body-md text-on-surface-variant">Start free with a 5% platform fee, or try Pro for 14 days with 0% fees. Payout setup is completed in Settings before you accept payments.</p>
        </div>

        <div className="grid gap-3">
          <button type="button" onClick={() => setSelectedPlan('free')} aria-pressed={selectedPlan === 'free'} className={`flex w-full items-start justify-between gap-gutter-md rounded-2xl border p-gutter-lg text-left transition-colors ${selectedPlan === 'free' ? 'border-primary bg-primary-tint/40 ring-1 ring-primary/20' : 'border-outline-variant bg-surface-container-lowest hover:border-primary/25'}`}>
            <span className="flex flex-col gap-1">
              <span className="font-title text-title-md text-on-surface">Starter</span>
              <span className="font-body text-body-sm text-on-surface-variant">Free forever · 5% platform fee per sale</span>
            </span>
            <span className="shrink-0 font-label text-label-md text-on-surface">{formatPlanMoney(FREE_PLAN.price)}</span>
          </button>
          <button type="button" onClick={() => setSelectedPlan('pro')} aria-pressed={selectedPlan === 'pro'} className={`flex w-full items-start justify-between gap-gutter-md rounded-2xl border p-gutter-lg text-left transition-colors ${selectedPlan === 'pro' ? 'border-violetBrand-600 bg-violetBrand-50 ring-1 ring-violetBrand-600/20' : 'border-outline-variant bg-surface-container-lowest hover:border-violetBrand-200'}`}>
            <span className="flex flex-col gap-1">
              <span className="flex items-center gap-2 font-title text-title-md text-on-surface">
                Pro Coach
                <span className="rounded-full bg-violetBrand-600 px-2 py-0.5 font-label text-[11px] text-white">14-day trial</span>
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">GHS19 one-time after trial · 0% platform fee</span>
            </span>
            <span className="shrink-0 font-label text-label-md text-on-surface">{formatPlanMoney(PRO_PLAN.price)}</span>
          </button>
        </div>

        {error ? <div className="rounded-md border border-error/30 bg-error-container/40 px-gutter-md py-3 font-body text-body-sm text-on-error">{error}</div> : null}

        <div className="flex flex-col gap-gutter-sm">
          <button type="button" onClick={continueWithPlan} disabled={startingTrial} className="inline-flex w-full items-center justify-center gap-gutter-sm rounded-full bg-primary px-gutter-lg py-3.5 font-label text-label-lg text-on-primary transition-colors duration-state-change ease-state-change hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-70">
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>{startingTrial ? 'Starting trial...' : selectedPlan === 'pro' ? 'Start 14-day Pro trial' : 'Continue with Starter'}</span>
          </button>
          <button type="button" onClick={() => finish({ plan: 'free', trialStarted: false, connected: false, skipped: true })} className="inline-flex w-full items-center justify-center gap-gutter-sm rounded-full border border-outline-variant bg-surface-container-lowest px-gutter-lg py-3 font-label text-label-lg text-on-surface transition-colors hover:bg-surface-container-low">
            <span>Use Starter for now / preview</span>
          </button>
          <p className="pt-1 text-balance text-center font-body text-body-sm text-on-surface-variant">You can preview your store now and finish payout setup in Settings before going live.</p>
        </div>

<footer className="flex items-center justify-between gap-gutter-md border-t border-outline-variant/40 pt-gutter-md">
            <button type="button" onClick={() => navigate('/onboarding/review')} className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-transparent px-gutter-md py-2.5 font-label text-label-lg text-on-surface transition-colors hover:bg-surface-container">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to draft review</span>
            </button>
          </footer>
        </div>
    </OnboardingLayout>
  );
}
