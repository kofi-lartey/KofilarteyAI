import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Landmark, Lock, Zap } from 'lucide-react';
import { OnboardingHeader } from '../../components/onboarding/OnboardingHeader';
import { OnboardingLayout } from '../../components/onboarding/OnboardingLayout';
import { loadOnboarding, saveOnboarding } from '../../components/onboarding/onboardingStore';

const PERKS = [
  { icon: Zap, title: 'Buyers pay without an account', body: 'Checkout takes seconds via card, Apple Pay, bank transfer, or mobile money.' },
  { icon: Landmark, title: 'Direct bank payouts', body: 'Earnings settle automatically to your linked bank account on Paystack’s standard T+1 to T+2 payout schedule.' },
  { icon: BadgeCheck, title: 'Clear, predictable fees', body: 'Starter is $0/month with a 5% platform fee (0% on Pro), plus standard Paystack processing.' },
];

export default function ConnectPayments() {
  const navigate = useNavigate();
  const [data] = useState(() => loadOnboarding());
  const [connecting, setConnecting] = useState(false);

  const finish = (patch) => {
    saveOnboarding({ ...data, payment: { ...data.payment, ...patch } });
    navigate('/onboarding/status');
  };

  const connect = async () => {
    setConnecting(true);
    await new Promise((r) => setTimeout(r, 900));
    finish({ connected: true, skipped: false, provider: 'paystack' });
  };

  return (
    <OnboardingLayout header={<OnboardingHeader step={4} title="Connect payments" onSaveExit={() => { saveOnboarding(data); navigate('/'); }} />} maxWidth="max-w-2xl">
      <div className="flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="text-balance font-display text-display-md-mobile text-on-surface md:text-display-md">Connect Paystack to get paid</h1>
          <p className="text-pretty font-body text-body-md text-on-surface-variant">Accept cards, bank transfers, and mobile money from buyers without an account—and receive payouts directly to your bank.</p>
        </div>

        <section className="flex flex-col gap-gutter-xl rounded-md border border-outline-variant/70 bg-surface-container-lowest p-gutter-lg shadow-[0_16px_40px_-12px_rgba(30,27,22,0.06)] md:p-gutter-xl">
          <div className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-on-surface">How payouts work</h2>
            <div className="flex flex-col gap-gutter-sm rounded-md bg-surface-container-low p-gutter-lg">
              {PERKS.map(({ icon: Icon, title, body }, i) => (
                <div key={title} className="flex flex-col gap-gutter-sm">
                  <div className="flex items-start gap-gutter-md">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded bg-primary-tint text-on-primary-tint"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                    <div className="flex flex-col gap-0.5">
                      <span className="font-title text-title-md text-on-surface">{title}</span>
                      <span className="font-body text-body-sm text-on-surface-variant">{body}</span>
                    </div>
                  </div>
                  {i < PERKS.length - 1 ? <div className="my-1 h-px bg-outline-variant/40" /> : null}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <button type="button" onClick={connect} disabled={connecting} className="inline-flex w-full items-center justify-center gap-gutter-sm rounded-full bg-primary px-gutter-lg py-3.5 font-label text-label-lg text-on-primary transition-colors duration-state-change ease-state-change hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-70">
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>{connecting ? 'Connecting...' : 'Connect Paystack'}</span>
            </button>
            <button type="button" onClick={() => finish({ connected: false, skipped: true })} className="inline-flex w-full items-center justify-center gap-gutter-sm rounded-full border border-outline-variant bg-surface-container-lowest px-gutter-lg py-3 font-label text-label-lg text-on-surface transition-colors hover:bg-surface-container-low">
              <span>Skip for now</span>
            </button>
            <p className="pt-1 text-balance text-center font-body text-body-sm text-on-surface-variant">You can preview your store now and connect Paystack anytime in Settings before going live.</p>
          </div>

          <footer className="flex items-center justify-between gap-gutter-md border-t border-outline-variant/40 pt-gutter-md">
            <button type="button" onClick={() => navigate('/onboarding/review')} className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-transparent px-gutter-md py-2.5 font-label text-label-lg text-on-surface transition-colors hover:bg-surface-container">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to draft review</span>
            </button>
          </footer>
        </section>
      </div>
    </OnboardingLayout>
  );
}
