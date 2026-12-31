export const ACCENT_OPTIONS = [
  { key: 'Violet', label: 'Violet', swatch: 'bg-violet-600' },
  { key: 'Indigo', label: 'Indigo', swatch: 'bg-indigo-600' },
  { key: 'Blue', label: 'Blue', swatch: 'bg-blue-600' },
  { key: 'Emerald', label: 'Emerald', swatch: 'bg-emerald-600' },
  { key: 'Rose', label: 'Rose', swatch: 'bg-rose-600' },
  { key: 'Amber', label: 'Amber', swatch: 'bg-amber-500' },
  { key: 'Slate', label: 'Slate', swatch: 'bg-slate-700' },
  { key: 'Sunset', label: 'Sunset', swatch: 'bg-gradient-to-r from-rose-500 to-orange-400' },
  { key: 'Ocean', label: 'Ocean', swatch: 'bg-gradient-to-r from-cyan-500 to-blue-600' },
  { key: 'Aurora', label: 'Aurora', swatch: 'bg-gradient-to-r from-emerald-400 to-cyan-500' },
  { key: 'Berry', label: 'Berry', swatch: 'bg-gradient-to-r from-fuchsia-500 to-violet-600' },
  { key: 'Midnight', label: 'Midnight', swatch: 'bg-gradient-to-r from-slate-800 to-indigo-700' },
];

const STYLES = {
  violet:   { badge: 'bg-violet-50 text-violet-700 border-violet-200', icon: 'bg-violet-100 text-violet-700', btn: 'bg-violet-600 text-white hover:bg-violet-700', glowA: 'bg-violet-200/50', glowB: 'bg-fuchsia-100/70', glowC: 'bg-violet-100/70', dot: 'bg-violet-500', ring: 'hover:text-violet-700 hover:border-violet-300 hover:bg-violet-50', price: 'text-violet-700' },
  indigo:   { badge: 'bg-indigo-50 text-indigo-700 border-indigo-200', icon: 'bg-indigo-100 text-indigo-700', btn: 'bg-indigo-600 text-white hover:bg-indigo-700', glowA: 'bg-indigo-200/50', glowB: 'bg-sky-100', glowC: 'bg-indigo-100/70', dot: 'bg-indigo-500', ring: 'hover:text-indigo-700 hover:border-indigo-300 hover:bg-indigo-50', price: 'text-indigo-700' },
  blue:     { badge: 'bg-blue-50 text-blue-700 border-blue-200', icon: 'bg-blue-100 text-blue-700', btn: 'bg-blue-600 text-white hover:bg-blue-700', glowA: 'bg-blue-200/50', glowB: 'bg-cyan-100', glowC: 'bg-blue-100/70', dot: 'bg-blue-500', ring: 'hover:text-blue-700 hover:border-blue-300 hover:bg-blue-50', price: 'text-blue-700' },
  emerald:  { badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: 'bg-emerald-100 text-emerald-700', btn: 'bg-emerald-600 text-white hover:bg-emerald-700', glowA: 'bg-emerald-200/50', glowB: 'bg-teal-100', glowC: 'bg-emerald-100/70', dot: 'bg-emerald-500', ring: 'hover:text-emerald-700 hover:border-emerald-300 hover:bg-emerald-50', price: 'text-emerald-700' },
  rose:     { badge: 'bg-rose-50 text-rose-700 border-rose-200', icon: 'bg-rose-100 text-rose-700', btn: 'bg-rose-600 text-white hover:bg-rose-700', glowA: 'bg-rose-200/50', glowB: 'bg-orange-100', glowC: 'bg-rose-100/70', dot: 'bg-rose-500', ring: 'hover:text-rose-700 hover:border-rose-300 hover:bg-rose-50', price: 'text-rose-700' },
  amber:    { badge: 'bg-amber-50 text-amber-800 border-amber-200', icon: 'bg-amber-100 text-amber-800', btn: 'bg-amber-500 text-white hover:bg-amber-600', glowA: 'bg-amber-200/50', glowB: 'bg-orange-100', glowC: 'bg-yellow-100/70', dot: 'bg-amber-500', ring: 'hover:text-amber-800 hover:border-amber-300 hover:bg-amber-50', price: 'text-amber-700' },
  slate:    { badge: 'bg-slate-100 text-slate-800 border-slate-300', icon: 'bg-slate-200 text-slate-800', btn: 'bg-slate-800 text-white hover:bg-slate-900', glowA: 'bg-slate-200/60', glowB: 'bg-slate-100', glowC: 'bg-zinc-100/70', dot: 'bg-slate-600', ring: 'hover:text-slate-800 hover:border-slate-400 hover:bg-slate-50', price: 'text-slate-800' },
  sunset:   { badge: 'bg-orange-50 text-orange-700 border-orange-200', icon: 'bg-orange-100 text-orange-700', btn: 'bg-gradient-to-r from-rose-500 to-orange-500 text-white hover:from-rose-600 hover:to-orange-600', glowA: 'bg-rose-200/50', glowB: 'bg-orange-100', glowC: 'bg-amber-100/70', dot: 'bg-orange-500', ring: 'hover:text-orange-700 hover:border-orange-300 hover:bg-orange-50', price: 'text-orange-600' },
  ocean:    { badge: 'bg-cyan-50 text-cyan-700 border-cyan-200', icon: 'bg-cyan-100 text-cyan-700', btn: 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-600 hover:to-blue-700', glowA: 'bg-cyan-200/50', glowB: 'bg-blue-100', glowC: 'bg-sky-100/70', dot: 'bg-cyan-500', ring: 'hover:text-cyan-700 hover:border-cyan-300 hover:bg-cyan-50', price: 'text-cyan-700' },
  aurora:   { badge: 'bg-teal-50 text-teal-700 border-teal-200', icon: 'bg-teal-100 text-teal-700', btn: 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white hover:from-emerald-600 hover:to-cyan-600', glowA: 'bg-emerald-200/50', glowB: 'bg-cyan-100', glowC: 'bg-teal-100/70', dot: 'bg-teal-500', ring: 'hover:text-teal-700 hover:border-teal-300 hover:bg-teal-50', price: 'text-teal-700' },
  berry:    { badge: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200', icon: 'bg-fuchsia-100 text-fuchsia-700', btn: 'bg-gradient-to-r from-fuchsia-500 to-violet-600 text-white hover:from-fuchsia-600 hover:to-violet-700', glowA: 'bg-fuchsia-200/50', glowB: 'bg-violet-100', glowC: 'bg-pink-100/70', dot: 'bg-fuchsia-500', ring: 'hover:text-fuchsia-700 hover:border-fuchsia-300 hover:bg-fuchsia-50', price: 'text-fuchsia-700' },
  midnight: { badge: 'bg-indigo-50 text-indigo-800 border-indigo-200', icon: 'bg-indigo-100 text-indigo-800', btn: 'bg-gradient-to-r from-slate-800 to-indigo-700 text-white hover:from-slate-900 hover:to-indigo-800', glowA: 'bg-slate-300/40', glowB: 'bg-indigo-100', glowC: 'bg-slate-100/80', dot: 'bg-indigo-700', ring: 'hover:text-indigo-800 hover:border-indigo-300 hover:bg-indigo-50', price: 'text-indigo-800' },
};

export function getAccentStyle(key) {
  return STYLES[String(key || 'Violet').toLowerCase()] || STYLES.violet;
}
