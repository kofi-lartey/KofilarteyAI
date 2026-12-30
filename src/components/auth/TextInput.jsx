export default function TextInput({
  id,
  label,
  labelHint,
  value,
  onChange,
  placeholder,
  type = 'text',
  error,
  hint,
  leading,
  trailing,
  className = '',
  inputClassName = '',
  ...props
}) {
  const describedBy = [error ? `${id}-error` : null, hint && !error ? `${id}-hint` : null].filter(Boolean).join(' ')

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="font-label text-[13px] text-on-surface">
          {label}
        </label>
        {labelHint ? <span className="font-body text-label-sm text-on-surface-variant">{labelHint}</span> : null}
      </div>
      <div className="relative">
        {leading ? <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/70">{leading}</div> : null}
        <input
          id={id}
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          className={`w-full rounded-2xl border bg-white/70 px-4 py-3.5 font-body text-[15px] text-on-surface placeholder:text-on-surface-variant/45 shadow-[0_1px_2px_rgba(30,27,46,0.03)] backdrop-blur-sm transition-all duration-200 ease-out focus:outline-none focus:ring-4 ${
            error
              ? 'border-error/40 focus:border-error focus:ring-error/10'
              : 'border-outline-variant/80 hover:border-primary/25 focus:border-primary focus:ring-primary/10'
          } ${leading ? 'pl-11' : ''} ${trailing ? 'pr-11' : ''} ${inputClassName}`}
          {...props}
        />
        {trailing ? <div className="absolute right-3 top-1/2 -translate-y-1/2">{trailing}</div> : null}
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
