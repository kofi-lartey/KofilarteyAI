export const FREE_PLAN = {
  name: "Starter",
  price: 0,
  currency: "GHS",
  interval: "month",
  feeRate: 0.05,
  trialDays: 0,
};

export const PRO_PLAN = {
  name: "Pro Coach",
  price: 19,
  currency: "GHS",
  interval: "month",
  feeRate: 0,
  trialDays: 14,
};

export function formatPlanMoney(amount, currency = "GHS") {
  return new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency,
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(Number(amount || 0));
}

export function planTrialEndLabel(trialEndsAt) {
  if (!trialEndsAt) return "";
  const date = new Date(trialEndsAt);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GH", { day: "numeric", month: "short", year: "numeric" });
}

export function isTrialActive(plan = {}, now = new Date()) {
  return plan?.tier === "paid" && plan?.status === "trialing" && Boolean(plan?.trialEndsAt) && new Date(plan.trialEndsAt) > now;
}

export function isPaidActive(plan = {}) {
  return plan?.tier === "paid" && plan?.status === "active";
}

export function effectivePlan(plan = {}) {
  if (isTrialActive(plan) || isPaidActive(plan)) return "paid";
  return "free";
}