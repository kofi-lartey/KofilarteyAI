export default function StatCard({ title, value, delta, deltaPositive = true, icon: Icon }) {
  return (
    <div className="rounded-lg border border-outline-variant bg-surface p-gutter-lg shadow-sm">
      <div className="flex items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-sm text-on-surface-variant">{title}</span>
          <span className="font-display text-display-md text-on-surface">{value}</span>
          {delta && (
            <span className={`font-body text-body-sm ${deltaPositive ? 'text-emerald-600' : 'text-error'}`}>
              {deltaPositive ? '↑ ' : '↓ '}{delta}
            </span>
          )}
        </div>
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-primary-tint text-primary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}