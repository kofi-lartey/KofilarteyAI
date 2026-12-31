export const PRODUCTS = {};

export function formatMoney(n, currency = 'GBP') {
  const amount = Number(n || 0);
  if (currency === 'GHS') return `GHS${amount.toFixed(2).replace(/\\.00$/, '')}`;
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(amount);
}

export function downloadText(filename, content) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function readJson(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
}

