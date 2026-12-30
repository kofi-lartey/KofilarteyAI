import { Loader2 } from 'lucide-react'

export default function SecondaryButton({ children, className = '', loading = false, ...props }) {
  return (
    <button
      type="button"
      disabled={loading}
      className={`inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-outline-variant/80 bg-white/70 px-6 py-3.5 font-label text-[15px] text-on-surface shadow-[0_1px_2px_rgba(30,27,46,0.04)] backdrop-blur-sm transition-all duration-200 ease-out hover:bg-surface-container-low hover:border-primary/20 hover:-translate-y-px active:translate-y-0 active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}
