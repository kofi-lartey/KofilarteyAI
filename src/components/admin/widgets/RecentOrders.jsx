export default function RecentOrders() {
  const ORDERS = [
    { id: '#ORD-1024', customer: 'Sarah Chen', amount: '$29.00', status: 'Paid', date: 'Today' },
    { id: '#ORD-1023', customer: 'Marcus Wright', amount: '$95.00', status: 'Pending', date: 'Yesterday' },
    { id: '#ORD-1022', customer: 'Priya Sharma', amount: '$39.00', status: 'Paid', date: 'Oct 24' },
    { id: '#ORD-1021', customer: 'David Okoro', amount: '$163.00', status: 'Refunded', date: 'Oct 23' },
  ];

  const statusColor = (s) => (s === 'Paid' ? 'text-emerald-600' : s === 'Pending' ? 'text-amber-600' : 'text-error');

  return (
    <div className="rounded-lg border border-outline-variant bg-surface p-gutter-lg shadow-sm flex-1 min-h-[240px] flex flex-col">
      <div className="flex items-center justify-between gap-gutter-md mb-gutter-md">
        <h2 className="font-title text-title-lg text-on-surface">Recent orders</h2>
        <a href="#" className="font-label text-label-sm text-primary underline underline-offset-4">View all</a>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-outline-variant/60">
              {['Order', 'Customer', 'Amount', 'Status', 'Date'].map((h) => (
                <th key={h} className="pb-gutter-sm font-label text-label-xs text-on-surface-variant uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/60">
            {ORDERS.map((o) => (
              <tr key={o.id} className="group">
                <td className="py-gutter-sm font-mono text-mono-md text-on-surface">{o.id}</td>
                <td className="py-gutter-sm font-body text-body-sm text-on-surface">{o.customer}</td>
                <td className="py-gutter-sm font-mono text-mono-md text-on-surface">{o.amount}</td>
                <td className="py-gutter-sm">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-body text-body-xs ${statusColor(o.status)} bg-${o.status === 'Paid' ? 'emerald-50' : o.status === 'Pending' ? 'amber-50' : 'error-container'}/10`}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
                    {o.status}
                  </span>
                </td>
                <td className="py-gutter-sm font-body text-body-sm text-on-surface-variant">{o.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}