export function OnboardingLayout({ header, children, maxWidth = 'max-w-[1200px]' }) {
  return (
    <div className="onboard-mesh min-h-screen font-body text-on-surface antialiased selection:bg-violetBrand-100 selection:text-violetBrand-700">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-20 top-24 h-72 w-72 rounded-full bg-violetBrand-200/30 blur-3xl" />
        <div className="absolute right-0 top-10 h-80 w-80 rounded-full bg-[#FDECEF]/70 blur-3xl" />
      </div>
      <div className="relative flex min-h-screen flex-col">
        {header}
        <main className={`mx-auto flex w-full flex-1 flex-col px-5 py-10 sm:py-12 md:px-8 ${maxWidth}`}>
          {children}
        </main>
      </div>
    </div>
  );
}
