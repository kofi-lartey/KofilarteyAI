import { useMemo, useState } from 'react';
import { ArrowDownToLine, BarChart3, Download, Mail, MousePointerClick, TrendingUp, Users } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import TopBar from '../../components/admin/TopBar';

const SERIES = {
  '7d': { labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], views:[120,160,140,210,180,240,190], clicks:[30,42,35,60,48,70,55], sales:[4,6,5,9,7,11,8] },
  '30d': { labels: ['W1','W2','W3','W4','W5','W6'], views:[640,820,760,980,1100,1280], clicks:[160,210,190,260,300,360], sales:[24,31,28,40,46,58] },
};

const EMAILS = [
  { email:'amara.okafor@gmail.com', name:'Amara Okafor', source:'Purchase', joined:'2026-12-27' },
  { email:'d.mensah@outlook.com', name:'Daniel Mensah', source:'Booking', joined:'2026-12-26' },
  { email:'sophie.patel@yahoo.co.uk', name:'Sophie Patel', source:'Purchase', joined:'2026-12-25' },
  { email:'tunde.adeyemi@gmail.com', name:'Tunde Adeyemi', source:'Free download', joined:'2026-12-27' },
  { email:'priya.nair@workmail.co.uk', name:'Priya Nair', source:'Free download', joined:'2026-12-24' },
];

function downloadCsv(filename, rows) {
  const esc = (v) => '"' + String(v ?? '').replace(/"/g,'""') + '"';
  const csv = rows.map((r) => r.map(esc).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

function Bars({ values, color='bg-primary' }) {
  const max = Math.max(...values, 1);
  return (
    <div className="flex items-end gap-2 h-44">
      {values.map((v, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-2 min-w-0">
          <div className="w-full bg-surface-container-low rounded-t-md overflow-hidden flex items-end h-36">
            <div className={`w-full ${color} rounded-t-md transition-all`} style={{ height: `${Math.max(4, (v / max) * 100)}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminAnalytics() {
  const [range, setRange] = useState('7d');
  const data = SERIES[range];
  const totals = useMemo(() => ({
    views: data.views.reduce((a,b)=>a+b,0),
    clicks: data.clicks.reduce((a,b)=>a+b,0),
    sales: data.sales.reduce((a,b)=>a+b,0),
  }), [data]);
  const conv = totals.views ? ((totals.sales / totals.views) * 100).toFixed(1) : '0.0';

  return (
    <AdminLayout>
      <TopBar />
      <main className="flex-1 overflow-y-auto p-gutter-md md:p-page-margin">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-gutter-lg">
          <div>
            <h1 className="font-display text-display-md-mobile text-on-surface md:text-display-lg">Analytics</h1>
            <p className="font-body text-body-md text-on-surface-variant mt-1">Track store performance and export your email list.</p>
          </div>
          <div className="flex items-center gap-2">
            {['7d','30d'].map((r) => (
              <button key={r} type="button" onClick={() => setRange(r)} className={`rounded-full px-4 py-2 font-label text-label-md border ${range===r?'bg-primary text-on-primary border-primary':'bg-surface-container-lowest border-outline-variant text-on-surface-variant'}`}>{r.toUpperCase()}</button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg mb-gutter-lg">
          {[
            { label:'Views', value: totals.views.toLocaleString(), icon:Users, note:'Store page views' },
            { label:'Clicks', value: totals.clicks.toLocaleString(), icon:MousePointerClick, note:'Product/CTA clicks' },
            { label:'Sales', value: totals.sales.toLocaleString(), icon:TrendingUp, note:'Completed orders' },
            { label:'Conversion', value: `${conv}%`, icon:BarChart3, note:'Sales / views' },
          ].map((k) => { const Icon=k.icon; return (
            <div key={k.label} className="rounded-xl border border-outline-variant/70 bg-surface-container-lowest shadow-sm p-5">
              <div className="flex items-center justify-between gap-2"><span className="font-label text-label-md text-on-surface-variant">{k.label}</span><span className="w-9 h-9 rounded-xl bg-primary-tint text-primary inline-flex items-center justify-center"><Icon className="h-4 w-4" aria-hidden="true" /></span></div>
              <p className="font-headline text-headline-lg text-on-surface mt-3 tabular-nums">{k.value}</p>
              <p className="font-body text-label-sm text-on-surface-variant mt-1">{k.note}</p>
            </div>
          ); })}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-gutter-lg mb-gutter-lg">
          <div className="xl:col-span-2 rounded-xl border border-outline-variant/70 bg-surface-container-lowest shadow-sm p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div><h2 className="font-headline text-headline-sm text-on-surface">Views & clicks</h2><p className="font-body text-body-sm text-on-surface-variant mt-1">Performance for the selected period.</p></div>
              <div className="flex items-center gap-3 font-label text-label-sm text-on-surface-variant"><span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-primary" />Views</span><span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-violet-300" />Clicks</span></div>
            </div>
            <Bars values={data.views} color="bg-primary" />
            <div className="mt-2 flex items-end gap-2 h-28">
              {data.clicks.map((v,i)=>{ const max=Math.max(...data.views,1); return <div key={i} className="flex-1 bg-violet-200/80 rounded-t-md" style={{height:`${Math.max(3,(v/max)*100)}%`}} />; })}
            </div>
            <div className="mt-3 flex justify-between gap-2 font-body text-[11px] text-on-surface-variant">{data.labels.map((l)=><span key={l} className="flex-1 text-center truncate">{l}</span>)}</div>
          </div>
          <div className="rounded-xl border border-outline-variant/70 bg-surface-container-lowest shadow-sm p-6">
            <h2 className="font-headline text-headline-sm text-on-surface">Sales</h2>
            <p className="font-body text-body-sm text-on-surface-variant mt-1 mb-4">Orders completed per period.</p>
            <Bars values={data.sales} color="bg-emerald-500" />
            <div className="mt-3 flex justify-between gap-2 font-body text-[11px] text-on-surface-variant">{data.labels.map((l)=><span key={l} className="flex-1 text-center truncate">{l}</span>)}</div>
          </div>
        </div>

        <div className="rounded-xl border border-outline-variant/70 bg-surface-container-lowest shadow-sm overflow-hidden">
          <div className="p-5 border-b border-outline-variant/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">Email list</h2>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">Captured from downloads, purchases, and bookings (demo data).</p>
            </div>
            <button type="button" onClick={() => downloadCsv('kofilartey-email-list.csv', [['Name','Email','Source','Joined'], ...EMAILS.map(e=>[e.name,e.email,e.source,e.joined])])} className="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-5 py-2.5 font-label text-label-md hover:bg-primary-container">
              <Download className="h-4 w-4" aria-hidden="true" />Export CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left">
              <thead><tr className="border-b border-outline-variant bg-surface-container-low">{['Name','Email','Source','Joined'].map(h=><th key={h} className="px-5 py-3 font-label text-label-sm text-on-surface-variant">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-outline-variant/60">
                {EMAILS.map((r) => (
                  <tr key={r.email}>
                    <td className="px-5 py-3.5 font-title text-title-md text-on-surface">{r.name}</td>
                    <td className="px-5 py-3.5 font-body text-body-sm text-on-surface-variant">{r.email}</td>
                    <td className="px-5 py-3.5 font-body text-body-sm text-on-surface">{r.source}</td>
                    <td className="px-5 py-3.5 font-body text-body-sm text-on-surface-variant tabular-nums">{r.joined}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </AdminLayout>
  );
}
