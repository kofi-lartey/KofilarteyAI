import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react';

export function Page({ title, subtitle, actions, children }) {
  return (
    <main className="flex-1 min-w-0">
      <div className="px-4 py-5 sm:px-6 sm:py-6 lg:p-gutter-xl flex flex-col gap-5 lg:gap-6 w-full max-w-[1400px] mx-auto">
        {title || subtitle || actions ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              {title ? <h1 className="font-headline text-[1.6rem] sm:text-headline-sm text-on-surface tracking-tight">{title}</h1> : null}
              {subtitle ? <p className="mt-2 font-body text-body-sm sm:text-[15px] text-on-surface-variant max-w-2xl leading-relaxed">{subtitle}</p> : null}
            </div>
            {actions ? <div className="flex flex-wrap items-center gap-2.5">{actions}</div> : null}
          </div>
        ) : null}
        {children}
      </div>
    </main>
  );
}

export function Card({ children, className = '', padded = true }) {
  return (
    <section className={`rounded-[24px] bg-white border border-outline-variant/60 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_28px_-18px_rgba(15,23,42,0.16)] ${padded ? 'p-5 sm:p-6' : ''} ${className}`}>
      {children}
    </section>
  );
}

export function Badge({ tone = 'neutral', children }) {
  const tones = {
    neutral: 'bg-surface-container-low text-on-surface-variant ring-1 ring-outline-variant/50',
    good: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10',
    warn: 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/10',
    danger: 'bg-error-container/50 text-error ring-1 ring-error/10',
    info: 'bg-primary-tint/60 text-on-primary-tint ring-1 ring-primary/10',
  };
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-label text-[11px] ${tones[tone] || tones.neutral}`}>{children}</span>;
}

export function Money({ minor, currency = 'GHS', signed = false, className = '' }) {
  const value = Number(minor || 0) / 100;
  const formatter = new Intl.NumberFormat(undefined, { style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const prefix = signed && value > 0 ? '+' : '';
  return <span className={`font-title text-[15px] text-on-surface tabular-nums ${className}`}>{prefix}{formatter.format(value)}</span>;
}

export function StatGrid({ items }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.label} className="flex items-start justify-between gap-4 min-w-0">
            <div className="min-w-0 flex-1">
              <p className="font-label text-[12px] tracking-[0.01em] text-on-surface-variant">{item.label}</p>
              <p className="mt-2 font-headline text-[1.9rem] leading-none tracking-tight text-on-surface tabular-nums">{item.value}</p>
              {item.note ? <p className="mt-3 pt-3 border-t border-outline-variant/50 font-body text-[12px] text-on-surface-variant">{item.note}</p> : null}
            </div>
            {Icon ? (
              <span className="w-10 h-10 rounded-2xl inline-flex items-center justify-center shrink-0 bg-violet-100 text-violet-700 ring-1 ring-inset ring-black/[0.03]">
                {typeof Icon === 'function' && !Icon.prototype?.render ? <Icon /> : <Icon className="h-[18px] w-[18px]" aria-hidden="true" />}
              </span>
            ) : null}
          </Card>
        );
      })}
    </div>
  );
}

export function BarChart({ points = [], dataKey = 'orders', color = 'bg-primary', height = 220, label = 'Value' }) {
  const values = points.map((point) => Number(point[dataKey] || 0));
  const max = Math.max(...values, 1);
  return (
    <div>
      <div className="flex items-end gap-1.5" style={{ height: `${height}px` }} role="img" aria-label={`${label} chart`}>
        {points.map((point, index) => {
          const value = Number(point[dataKey] || 0);
          const barHeight = Math.max(3, Math.round((value / max) * 100));
          return (
            <div key={`${point.date}-${index}`} className="flex flex-1 flex-col items-center gap-1 min-w-0">
              <div className="flex h-full w-full items-end">
                <div className={`w-full rounded-t ${color}`} style={{ height: `${barHeight}%` }} title={`${point.date}: ${value}`} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between gap-2 font-body text-[11px] text-on-surface-variant">
        <span>{points[0]?.date || ''}</span>
        <span className="hidden sm:block">{points[Math.floor(points.length / 2)]?.date || ''}</span>
        <span>{points[points.length - 1]?.date || ''}</span>
      </div>
    </div>
  );
}

export function Table({ headers, children, empty, className = '' }) {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full min-w-[720px] text-left">
        <thead>
          <tr className="border-b border-outline-variant/60">
            {headers.map((header) => (
              <th key={header} className="px-3 py-3 font-label text-[11px] uppercase tracking-[0.08em] text-on-surface-variant">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant/50">{children}</tbody>
      </table>
      {empty ? <div className="p-6 text-center">{empty}</div> : null}
    </div>
  );
}

export function EmptyState({ title, body, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
      <p className="font-title text-title-md text-on-surface">{title}</p>
      {body ? <p className="max-w-md font-body text-body-sm text-on-surface-variant">{body}</p> : null}
      {action}
    </div>
  );
}

export function Loading({ label = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 font-body text-body-sm text-on-surface-variant" role="status">
      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      {label}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center">
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-error-container/50 text-error"><AlertTriangle className="h-5 w-5" aria-hidden="true" /></span>
      <p className="font-body text-body-sm text-on-surface-variant">{message}</p>
      {onRetry ? <button type="button" onClick={onRetry} className="inline-flex items-center gap-1.5 rounded-2xl border border-outline-variant/80 bg-white px-3 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low shadow-sm"><RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />Retry</button> : null}
    </div>
  );
}

export function Field({ label, hint, children }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="font-label text-label-sm text-on-surface-variant">{label}</span>
      {children}
      {hint ? <span className="font-body text-xs text-on-surface-variant">{hint}</span> : null}
    </label>
  );
}

export function inputClass(props = '') {
  return `w-full rounded-2xl border border-outline-variant/70 bg-surface-container-low/50 px-3.5 py-2.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary/50 focus:bg-white focus:ring-4 focus:ring-primary/5 outline-none transition-all shadow-[inset_0_1px_2px_rgba(17,24,39,0.03)] ${props}`;
}

export function buttonClass(variant = 'secondary', props = '') {
  const base = 'inline-flex items-center justify-center gap-1.5 rounded-2xl px-4 py-2.5 font-label text-[13px] transition-all disabled:cursor-not-allowed disabled:opacity-50';
  const variants = {
    primary: 'bg-primary text-on-primary hover:bg-primary-container shadow-[0_10px_24px_-10px_rgba(124,58,237,0.55)]',
    secondary: 'border border-outline-variant/80 bg-white text-on-surface hover:bg-surface-container-low hover:border-primary/20 shadow-sm',
    danger: 'bg-error text-on-error hover:opacity-90 shadow-sm',
    ghost: 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface',
  };
  return `${base} ${variants[variant] || variants.secondary} ${props}`;
}