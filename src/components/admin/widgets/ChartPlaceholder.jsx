export default function ChartPlaceholder({ title, height = '240px', color = 'primary' }) {
  return (
    <div className="rounded-lg border border-outline-variant bg-surface p-gutter-lg shadow-sm flex-1 min-h-[240px] flex flex-col">
      <div className="flex items-center justify-between gap-gutter-md mb-gutter-md">
        <h2 className="font-title text-title-lg text-on-surface">{title}</h2>
        <span className="font-label text-label-sm text-on-surface-variant">Last 30 days</span>
      </div>
      <div className="flex-1 relative rounded-lg border border-dashed border-outline-variant/60 bg-surface-container-low flex items-center justify-center">
        <div className="text-center">
          <div className={`h-12 w-12 rounded-full bg-${color}-tint text-${color} inline-flex items-center justify-center mb-gutter-sm`}>
            <svg className="h-6 w-6" aria-hidden="true"><path d="M13 10V3L4 14h7v7l9-11h-7z" fill="currentColor"/></svg>
          </div>
          <span className="font-body text-body-sm text-on-surface-variant">Chart placeholder</span>
        </div>
      </div>
    </div>
  );
}