export const BILLING_KEY = 'kl_settings_billing';

export const DEFAULT_BILLING = {
  billingEmail: '',
  legalName: '',
  businessType: 'individual',
  country: 'GB',
  currency: 'GBP',
  addressLine1: '',
  city: '',
  postalCode: '',
  taxId: '',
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
    const symbol = currency === 'GBP' ? '£' : currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '';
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

export function validateBilling(billing) {
  const errors = {};
  const email = (billing.billingEmail || '').trim();
  const legalName = (billing.legalName || '').trim();
  const businessType = billing.businessType || '';
  const country = (billing.country || '').trim();
  const currency = (billing.currency || '').trim();
  const taxId = (billing.taxId || '').trim();

  if (!email) errors.billingEmail = 'Billing email is required.';
  else if (email.length > 254) errors.billingEmail = 'Billing email must be 254 characters or fewer.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.billingEmail = 'Enter a valid billing email address.';

  if (!legalName) errors.legalName = 'Legal name is required.';
  else if (legalName.length < 2 || legalName.length > 80) errors.legalName = 'Legal name must be 2–80 characters.';

  if (!['individual', 'business'].includes(businessType)) errors.businessType = 'Select a business type.';
  if (!country) errors.country = 'Country is required.';
  if (!currency) errors.currency = 'Currency is required.';

  if (taxId && taxId.length > 30) errors.taxId = 'Tax ID must be 30 characters or fewer.';

  return { errors, valid: Object.keys(errors).length === 0 };
}
