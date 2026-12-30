import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export default function PasswordInput({
  id,
  label,
  labelHint,
  value,
  onChange,
  placeholder,
  error,
  hint,
  showToggle = true,
  className = '',
  ...props
}) {
  const [visible, setVisible] = useState(false)
  const describedBy = [error ? `${id}-error` : null, hint && !error ? `${id}-hint` : null].filter(Boolean).join(' ')

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="font-label text-[13px] text-on-surface">
          {label}
        </label>
        {labelHint ? <span className="font-body text-label-sm text-on-surface-variant">{labelHint}</span> : null}
      </div>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          className={`w-full rounded-2xl border bg-white/70 px-4 py-3 pr-12 font-body text-[15px] text-on-surface placeholder:text-on-surface-variant/45 shadow-[0_1px_2px_rgba(30,27,46,0.03)] backdrop-blur-sm transition-all duration-200 ease-out focus:outline-none focus:ring-4 ${
            error
              ? 'border-error/40 focus:border-error focus:ring-error/10'
              : 'border-outline-variant/80 hover:border-primary/25 focus:border-primary focus:ring-primary/10'
          }`}
          {...props}
        />
        {showToggle && (
          <button
            type="button"
            onClick={() => setVisible((current) => !current)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
            className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-xl text-on-surface-variant transition-all duration-200 hover:bg-surface-container-low hover:text-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span className={`transition-transform duration-200 ${visible ? 'rotate-0' : 'rotate-0'}`}>
              {visible ? <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" /> : <Eye className="h-[18px] w-[18px]" aria-hidden="true" />}
            </span>
          </button>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="font-body text-body-sm text-error auth-enter">
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={`${id}-hint`} className="font-body text-body-sm text-on-surface-variant leading-6">
          {hint}
        </p>
      )}
    </div>
  )
}
