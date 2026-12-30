import { AlertCircle, CheckCircle2, Info } from 'lucide-react'

const styles = {
  error: {
    wrap: 'border-error/15 bg-error-container/35 text-on-error-container',
    icon: 'text-error',
    Icon: AlertCircle,
  },
  success: {
    wrap: 'border-green-200/80 bg-green-50/80 text-green-900',
    icon: 'text-green-600',
    Icon: CheckCircle2,
  },
  info: {
    wrap: 'border-primary/10 bg-primary-tint/40 text-on-surface',
    icon: 'text-primary',
    Icon: Info,
  },
}

export default function StatusAlert({ type = 'error', children, className = '' }) {
  const cfg = styles[type] || styles.info
  const Icon = cfg.Icon
  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 font-body text-body-sm leading-6 ${cfg.wrap} ${className}`}
    >
      <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${cfg.icon}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
