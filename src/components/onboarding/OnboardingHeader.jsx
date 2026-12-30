import { Link } from 'react-router-dom';

export function OnboardingHeader({ step, total = 4, title, onSaveExit }) {
  const percent = Math.round((step / total) * 100);
  return (
    <header className="sticky top-0 z-30 border-b border-violetBrand-100/70 bg-[#FCFAFF]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-[1280px] items-center justify-between gap-4 px-5 md:px-8">
        <Link to="/" className="inline-flex shrink-0 items-center rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violetBrand-600" aria-label="kofiLartey home">
          <img src="/kofilartey-logo.png" alt="kofiLartey" className="h-7 w-auto sm:h-8" draggable="false" />
        </Link>

        <div className="hidden max-w-md flex-1 flex-col items-center gap-2 sm:flex">
          <div className="flex w-full items-center justify-between">
            <span className="font-label text-[12px] font-semibold tracking-[0.01em] text-muted">
              <span className="text-violetBrand-700">Step {step}</span> of {total}
              <span className="mx-2 text-lineInput">/</span>
              <span className="text-ink">{title}</span>
            </span>
            <span className="font-label text-[12px] font-semibold tabular-nums text-violetBrand-700">{percent}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-violetBrand-100/80" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={`Onboarding progress ${percent}%`}>
            <div className="h-full rounded-full bg-gradient-to-r from-violetBrand-600 to-violetBrand-500 transition-all duration-500 ease-out" style={{ width: `${percent}%` }} />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center rounded-full bg-white/70 px-3 py-1.5 font-label text-[11px] font-semibold text-muted ring-1 ring-lineSoft sm:hidden">
            {step}/{total} · {percent}%
          </span>
          {onSaveExit ? (
            <button type="button" onClick={onSaveExit} className="shrink-0 whitespace-nowrap rounded-full border border-line bg-white/70 px-4 py-2 font-label text-[13px] font-medium text-muted shadow-sm transition-all hover:border-violetBrand-200 hover:bg-white hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violetBrand-600">
              Save &amp; exit
            </button>
          ) : (
            <Link to="/" className="shrink-0 whitespace-nowrap rounded-full border border-line bg-white/70 px-4 py-2 font-label text-[13px] font-medium text-muted shadow-sm transition-all hover:border-violetBrand-200 hover:bg-white hover:text-ink">
              Save &amp; exit
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
