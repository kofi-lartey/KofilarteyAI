import { effectivePlan, isTrialActive } from '../lib/plan';

export const BILLING_KEY = 'kl_settings_billing';

export const DEFAULT_BILLING = {
  plan: 'free', // free | paid (legacy 'pro' treated as paid)
  planStatus: 'active',
  planActivatedAt: '',
  planCancelledAt: '',
  planProvider: '',
  planLastPaidAt: '',
  planLastPaymentReference: '',
  trialStartedAt: '',
  trialEndsAt: '',
  currentPeriodStart: '',
  currentPeriodEnd: '',
  cancelAtPeriodEnd: false,
  interval: 'month',
  trialsUsed: 0,
  billingEmail: '',
  legalName: '',
  businessType: 'individual',
  country: 'GB',
  currency: 'GHS',
  addressLine1: '',
  city: '',
  postalCode: '',
  taxId: '',
  paymentPhone: '',
  payout: {
    provider: 'paystack',
    status: 'not_connected', // not_connected | pending | connected | action_required | disconnected
    accountId: '',
    accountLabel: '',
    schedule: 'weekly',
    nextPayoutDate: '',
    lastSyncedAt: '',
    pendingPayoutAmount: 0,
  },
};

export function loadBilling() {
  try {
    const raw = localStorage.getItem(BILLING_KEY);
    if (!raw) return structuredClone(DEFAULT_BILLING);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_BILLING),
      ...parsed,
      payout: { ...structuredClone(DEFAULT_BILLING.payout), ...(parsed?.payout || {}) },
    };
  } catch {
    return structuredClone(DEFAULT_BILLING);
  }
}

export function saveBilling(value) {
  const next = {
    ...structuredClone(DEFAULT_BILLING),
    ...value,
    payout: { ...structuredClone(DEFAULT_BILLING.payout), ...(value?.payout || {}) },
  };
  localStorage.setItem(BILLING_KEY, JSON.stringify(next));
  try { window.dispatchEvent(new CustomEvent('kl:billing-updated', { detail: next })); } catch { /* ignore */ }
  return next;
}

export function formatMoney(amount, currency = 'GBP') {
  const n = Number(amount || 0);
  try {
    return new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(n);
  } catch {
    const symbol = currency === 'GHS' ? 'GHS ' : currency === 'USD' ? '$' : currency === 'EUR' ? '' : '';
    return symbol + n.toFixed(2);
  }
}

export function payoutStatusMeta(status) {
  switch (status) {
    case 'connected':
      return { label: 'Connected', tone: 'bg-primary-tint text-on-primary-tint', dot: 'bg-primary' };
    case 'pending':
      return { label: 'Setup pending', tone: 'bg-secondary-container text-on-secondary-container', dot: 'bg-secondary' };
    case 'action_required':
      return { label: 'Action required', tone: 'bg-coral-tint text-on-coral-tint', dot: 'bg-error' };
    case 'disconnected':
      return { label: 'Disconnected', tone: 'bg-surface-container text-on-surface-variant', dot: 'bg-on-surface-variant' };
    default:
      return { label: 'Not connected', tone: 'bg-surface-container text-on-surface-variant', dot: 'bg-on-surface-variant' };
  }
}

export function scheduleLabel(schedule) {
  if (schedule === 'daily') return 'Daily';
  if (schedule === 'manual') return 'Manual';
  return 'Weekly';
}

export function nextPayoutLabel(billing) {
  const p = billing?.payout || {};
  if (p.nextPayoutDate) {
    const d = new Date(p.nextPayoutDate + 'T00:00:00');
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    }
  }
  if (p.schedule === 'daily') return 'Next business day';
  if (p.schedule === 'manual') return 'Manual payout';
  return 'Next weekly payout';
}

export function isPayoutReady(billing) {
  return billing?.payout?.status === 'connected';
}

export function normalizePlanTier(plan) {
  const p = String(plan || 'free').toLowerCase();
  return (p === 'paid' || p === 'pro') ? 'paid' : 'free';
}

export function isFreeTier(billing) {
  return getEffectivePlanTier(billing) === 'free';
}

function planObject(billing) {
  if (billing?.plan && typeof billing.plan === 'object') return billing.plan;
  return {
    tier: normalizePlanTier(billing?.plan),
    status: billing?.planStatus || 'active',
    trialStartedAt: billing?.trialStartedAt || null,
    trialEndsAt: billing?.trialEndsAt || null,
    currentPeriodStart: billing?.currentPeriodStart || null,
    currentPeriodEnd: billing?.currentPeriodEnd || null,
    cancelAtPeriodEnd: Boolean(billing?.cancelAtPeriodEnd),
    interval: billing?.interval || 'month',
    trialsUsed: Number(billing?.trialsUsed || 0),
  };
}

export function getEffectivePlanTier(billing) {
  return effectivePlan(planObject(billing)) === 'paid' ? 'paid' : 'free';
}

export function isTrialPlan(billing) {
  return isTrialActive(planObject(billing));
}

export function planStatusLabel(billing) {
  if (isTrialPlan(billing)) return 'Trial';
  return getEffectivePlanTier(billing) === 'paid' ? 'Active' : 'Free';
}

export function planPriceLabel(billing) {
  if (isTrialPlan(billing)) return 'GHS0 during trial · GHS19 one-time after';
  return getEffectivePlanTier(billing) === 'paid' ? 'GHS19 one-time' : 'GHS0 / month';
}

export function platformFeeRate(billing) {
  return getEffectivePlanTier(billing) === 'paid' ? 0 : 0.05;
}

export function computeBalance(orders = [], billing) {
  const fallbackRate = platformFeeRate(billing);
  let gross = 0;
  let refunded = 0;
  let fees = 0;
  let netSales = 0;
  let paidCount = 0;
  let refundedCount = 0;

  for (const o of orders) {
    const amount = Number(o.total || o.amountMinor || 0); // minor units
    const status = o.status;
    const storedFee = o?.platformFee;
    const hasStored = storedFee && (storedFee.amount !== undefined || storedFee.rate !== undefined);
    // Legacy orders (no snapshot): default to 5% historical free-tier fee so past totals stay stable after upgrades.
    const fee = hasStored
      ? Math.round(Number(storedFee.amount || 0))
      : Math.round(amount * 0.05);
    if (status === 'paid' || status === 'fulfilled' || status === 'delivered' || status === 'processing' || status === 'shipped') {
      gross += amount;
      paidCount += 1;
      fees += fee;
      netSales += amount - fee;
    } else if (status === 'refunded') {
      // Refunded orders were previously paid. Count gross, deduct the full refund,
      // and deduct the platform fee on that refunded sale (5% on free tier) as specified.
      gross += amount;
      refunded += amount;
      refundedCount += 1;
      fees += fee;
      netSales += amount - fee;
    }
  }

  const available = netSales - refunded;
  return { gross, refunded, fees, netSales, available, paidCount, refundedCount, rate: fallbackRate };
}

export function validateBilling(billing) {
  const errors = {};
  const email = (billing.billingEmail || '').trim();
  const legalName = (billing.legalName || '').trim();
  const businessType = billing.businessType || '';
  const country = (billing.country || '').trim();
  const currency = (billing.currency || '').trim();
  const taxId = (billing.taxId || '').trim();
  const paymentPhone = (billing.paymentPhone || '').trim();

  if (!email) errors.billingEmail = 'Billing email is required.';
  else if (email.length > 254) errors.billingEmail = 'Billing email must be 254 characters or fewer.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.billingEmail = 'Enter a valid billing email address.';

  if (paymentPhone) {
    const digits = paymentPhone.replace(/[^\d]/g, '');
    if (digits.length < 7 || digits.length > 15) errors.paymentPhone = 'Enter a valid phone number (7-15 digits).';
  }

  if (!legalName) errors.legalName = 'Legal name is required.';
  else if (legalName.length < 2 || legalName.length > 80) errors.legalName = 'Legal name must be 2-80 characters.';

  if (!['individual', 'business'].includes(businessType)) errors.businessType = 'Select a business type.';
  if (!country) errors.country = 'Country is required.';
  if (!currency) errors.currency = 'Currency is required.';

  if (taxId && taxId.length > 30) errors.taxId = 'Tax ID must be 30 characters or fewer.';

  return { errors, valid: Object.keys(errors).length === 0 };
}
