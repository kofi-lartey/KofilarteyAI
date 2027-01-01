import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ScrollText } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import TopBar from '../../components/admin/TopBar';
import { Badge, Card, EmptyState, ErrorState, Loading, Page, buttonClass, inputClass } from '../../components/admin/ui';
import { getAudit } from '../../lib/adminApi';

export default function AdminAudit() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [q, setQ] = useState('');
  const [action, setAction] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getAudit({ q, action, page: meta.page, limit: 30 });
      setItems(result.items);
      setMeta({ page: result.page, pages: result.pages, total: result.total });
    } catch (err) {
      setError(err.message || 'Could not load audit log.');
    } finally {
      setLoading(false);
    }
  }, [q, action, meta.page]);

  useEffect(() => { load(); }, [load]);

  return (
    <AdminLayout>
      <TopBar />
      <Page
        title="Audit log"
        subtitle="Immutable record of admin actions, financial changes, moderation, and configuration updates."
        actions={
          <button type="button" onClick={load} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-3 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Refresh
          </button>
        }
      >
        <Card className="">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <input value={q} onChange={(event) => { setQ(event.target.value); setMeta((value) => ({ ...value, page: 1 })); }} className={`${inputClass(' max-w-[320px]')}`} placeholder="Search action, actor, or target" />
              <input value={action} onChange={(event) => { setAction(event.target.value); setMeta((value) => ({ ...value, page: 1 })); }} className={`${inputClass(' max-w-[260px]')}`} placeholder="Exact action (optional)" />
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">{meta.total.toLocaleString()} event{meta.total === 1 ? '' : 's'}</p>
          </div>
        </Card>

        <Card>
          {loading ? <Loading label="Loading audit log..." /> : error ? <ErrorState message={error} onRetry={load} /> : items.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left">
                <thead><tr className="border-b border-outline-variant/60">{['Date', 'Action', 'Actor', 'Target', 'IP'].map((h) => <th key={h} className="pb-3 font-label text-label-xs text-on-surface-variant uppercase tracking-wider">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-outline-variant/60">
                  {items.map((item) => (
                    <tr key={item._id}>
                      <td className="py-2.5 font-body text-body-sm text-on-surface-variant">{new Date(item.createdAt).toLocaleString()}</td>
                      <td className="py-2.5">
                        <p className="font-body text-body-sm text-on-surface">{item.action}</p>
                        <p className="font-body text-xs text-on-surface-variant">{JSON.stringify(item.metadata || {}).slice(0, 100)}</p>
                      </td>
                      <td className="py-2.5 font-body text-body-sm text-on-surface-variant">{item.actorEmail || String(item.actor).slice(-8)}</td>
                      <td className="py-2.5"><Badge tone="neutral">{item.targetType}</Badge> <span className="ml-1 font-mono text-xs text-on-surface-variant">{String(item.targetId || '').slice(-12)}</span></td>
                      <td className="py-2.5 font-body text-body-sm text-on-surface-variant">{item.ip || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <EmptyState title="No audit events yet" body="Admin actions will be recorded here." />}
          <div className="mt-4 flex items-center justify-between">
            <p className="font-body text-body-sm text-on-surface-variant">Page {meta.page} of {Math.max(meta.pages, 1)}</p>
            <div className="flex items-center gap-2">
              <button type="button" disabled={meta.page <= 1} onClick={() => setMeta((value) => ({ ...value, page: value.page - 1 }))} className={buttonClass('secondary')}>Previous</button>
              <button type="button" disabled={meta.page >= meta.pages} onClick={() => setMeta((value) => ({ ...value, page: value.page + 1 }))} className={buttonClass('secondary')}>Next</button>
            </div>
          </div>
        </Card>
      </Page>
    </AdminLayout>
  );
}