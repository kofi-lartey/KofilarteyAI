import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';

export function OnboardingFooter({ backTo, backLabel = 'Back', nextTo, nextLabel = 'Continue', onNext, nextDisabled = false, loading = false, note }) {
  return (
    <footer className="flex flex-col gap-4 border-t border-lineSoft/80 pt-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1.5">
        {backTo ? (
          <Link to={backTo} className="inline-flex w-fit items-center justify-center gap-2 rounded-full px-2 py-2 font-label text-[14px] font-medium text-muted transition-colors hover:bg-white/70 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violetBrand-600">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{backLabel}</span>
          </Link>
        ) : <span />}
        {note ? <p className="pl-2 font-body text-[13px] text-muted">{note}</p> : null}
      </div>

      {nextTo ? (
        <Link to={nextTo} aria-disabled={nextDisabled || loading} onClick={(e) => { if (nextDisabled || loading) e.preventDefault(); }} className={`group inline-flex items-center justify-center gap-2 rounded-xl bg-violetBrand-600 px-7 py-3.5 font-label text-[15px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(124,58,237,0.6)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-violetBrand-700 hover:shadow-[0_14px_30px_-10px_rgba(124,58,237,0.65)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violetBrand-600 ${(nextDisabled || loading) ? 'pointer-events-none opacity-60' : ''}`}>
          <span>{nextLabel}</span>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />}
        </Link>
      ) : (
        <button type="button" onClick={onNext} disabled={nextDisabled || loading} className="group inline-flex items-center justify-center gap-2 rounded-xl bg-violetBrand-600 px-7 py-3.5 font-label text-[15px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(124,58,237,0.6)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-violetBrand-700 hover:shadow-[0_14px_30px_-10px_rgba(124,58,237,0.65)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violetBrand-600 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-55 disabled:shadow-none">
          <span>{nextLabel}</span>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-disabled:translate-x-0" aria-hidden="true" />}
        </button>
      )}
    </footer>
  );
}
