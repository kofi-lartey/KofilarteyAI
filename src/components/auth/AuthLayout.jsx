import { Link } from 'react-router-dom';

function PreviewCard({ handle = 'kofi' }) {
  const displayHandle = (handle || 'yourname').replace(/[^a-z0-9-_]/gi, '').toLowerCase() || 'yourname';
  return (
    <div className="auth-glass-soft rounded-[28px] p-4 sm:p-5 text-on-surface shadow-[0_28px_80px_-28px_rgba(17,17,24,0.45)] auth-float">
      <div className="flex items-center justify-between gap-3 border-b border-outline-variant/40 pb-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F87171]/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FBBF24]/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#34D399]/80" />
          </div>
          <span className="font-mono text-[12px] text-on-surface-variant truncate">kofilartey.com/{displayHandle}</span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-lowest/90 border border-outline-variant/50 px-2.5 py-1 font-label text-[10px] text-on-surface shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500" aria-hidden="true" />
          Live preview
        </span>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div className="relative shrink-0">
          <img
            src="/kofilartey-icon-512.png"
            alt="Kofi Lartey"
            className="h-12 w-12 rounded-2xl border border-white/70 object-cover shadow-sm"
          />
          <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-primary text-on-primary inline-flex items-center justify-center text-[10px] shadow-sm">✓</span>
        </div>
        <div className="min-w-0">
          <p className="font-headline text-[18px] leading-6 text-on-surface tracking-tight">Kofi Lartey</p>
          <p className="font-body text-body-sm text-on-surface-variant mt-0.5">HR & Career Coach</p>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2">
        {[
          { title: 'Executive CV Template', price: '$29' },
          { title: '1:1 CV & LinkedIn Audit', price: '$95' },
        ].map((item) => (
          <div key={item.title} className="flex items-center justify-between gap-2 rounded-xl bg-white/80 border border-outline-variant/40 px-3 py-2 shadow-[0_1px_2px_rgba(30,27,46,0.04)]">
            <span className="font-title text-[13px] text-on-surface truncate">{item.title}</span>
            <span className="font-label text-label-md text-primary tabular-nums shrink-0">{item.price}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AuthLayout({
  children,
  headerAction,
  footer = '© 2026 kofiLartey',
  eyebrow = 'Creator workspace',
  title = 'Build a store that feels like you.',
  subtitle = 'Sell digital products, take bookings, and grow your audience from one beautiful link.',
  previewHandle = 'kofi',
  maxWidth = 'max-w-[480px]',
  cardClassName = '',
}) {
  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden auth-mesh font-body text-on-surface antialiased selection:bg-primary-tint selection:text-on-primary-tint">
      <div className="relative grid min-h-screen lg:h-full grid-cols-1 lg:grid-cols-12">
        <div className="pointer-events-none absolute inset-0 overflow-hidden lg:col-span-7" aria-hidden="true">
          <div className="auth-orb auth-float-slow -top-16 -left-10 h-64 w-64 bg-primary/10 blur-3xl" />
          <div className="auth-orb auth-float top-24 right-10 h-40 w-40 bg-[#FDECEF] blur-3xl" />
        </div>

        <div className="relative flex min-h-0 flex-col px-5 py-4 sm:px-8 lg:col-span-7 lg:h-full lg:px-10 xl:px-14">
          <header className="flex shrink-0 items-center justify-between gap-4 auth-enter">
            <Link to="/" className="inline-flex items-center rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary" aria-label="kofiLartey home">
              <img src="/kofilartey-logo.png" alt="kofiLartey" className="h-8 w-auto sm:h-9" draggable="false" />
            </Link>
            <div className="text-right">{headerAction}</div>
          </header>

          <main className={`mx-auto flex w-full ${maxWidth} min-h-0 flex-1 flex-col justify-center py-3`}>
            <div className={`auth-glass rounded-[24px] p-5 sm:p-6 auth-enter-delay-1 ${cardClassName}`}>
              <div className="flex flex-col gap-3.5">
                {children}
              </div>
            </div>
            <p className="mt-2 shrink-0 text-center font-body text-[11px] text-on-surface-variant/80 auth-enter-delay-3">{footer}</p>
          </main>
        </div>

        <aside className="relative hidden min-h-0 flex-col justify-center gap-5 overflow-hidden auth-panel-mesh px-6 py-6 text-on-primary lg:col-span-5 lg:flex lg:h-full xl:px-8 xl:py-6">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="auth-orb auth-float -top-10 right-0 h-56 w-56 bg-white/10 blur-3xl" />
            <div className="auth-orb auth-float-slow bottom-10 -left-10 h-40 w-40 bg-[#DDD6FE]/20 blur-3xl" />
            <div className="absolute inset-0 opacity-[0.08]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />
          </div>

          <div className="relative flex flex-col gap-3 auth-enter-delay-1">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/12 border border-white/15 px-3.5 py-1.5 font-label text-label-sm text-white/95 backdrop-blur-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C4B5FD]" aria-hidden="true" />
              {eyebrow}
            </span>
            <h2 className="font-display text-[34px] leading-[40px] xl:text-[42px] xl:leading-[48px] tracking-tight text-white text-balance">
              {title}
            </h2>
            <p className="font-body text-[14px] leading-6 text-white/78 max-w-md text-pretty">
              {subtitle}
            </p>
          </div>

          <div className="relative auth-enter-delay-2 flex flex-col gap-3">
            <PreviewCard handle={previewHandle} />
            <div className="flex items-start gap-3 rounded-2xl bg-white/[0.08] border border-white/10 px-4 py-3 backdrop-blur-sm">
              <div className="flex -space-x-2 shrink-0 pt-0.5" aria-hidden="true">
                {['A', 'D', 'S'].map((l, i) => (
                  <span key={l} className={`w-7 h-7 rounded-full border-2 border-[#5B21B6]/50 inline-flex items-center justify-center font-label text-[9px] ${i === 1 ? 'bg-white/25 text-white' : 'bg-[#DDD6FE] text-primary'}`}>{l}</span>
                ))}
              </div>
              <div className="min-w-0">
                <p className="font-body text-[12px] leading-5 text-white/82 text-pretty">“I launched my coaching store in ten minutes. Clients book and pay without creating an account.”</p>
                <p className="mt-1 font-label text-[11px] text-white/65">Amara Mensah · Career Advisor</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
