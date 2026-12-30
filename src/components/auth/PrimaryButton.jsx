import { Loader2 } from 'lucide-react'

export default function PrimaryButton({
  as: Tag = 'button',
  type = 'submit',
  loading = false,
  children,
  className = '',
  ...props
}) {
  const classes = `group relative inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-primary px-6 py-3 font-label text-[15px] text-on-primary shadow-[0_10px_24px_-10px_rgba(124,58,237,0.65)] transition-all duration-200 ease-out hover:bg-primary-container hover:shadow-[0_16px_32px_-12px_rgba(124,58,237,0.75)] hover:-translate-y-px active:translate-y-0 active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-[0_10px_24px_-10px_rgba(124,58,237,0.65)] ${className}`

  if (Tag === 'a' || (Tag && Tag !== 'button')) {
    const { type: _type, ...linkProps } = props
    return <Tag className={classes} {...linkProps}>{children}</Tag>
  }

  return (
    <button type={type} disabled={loading} aria-busy={loading} className={classes} {...props}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      <span className="inline-flex items-center gap-2.5">{children}</span>
    </button>
  )
}
