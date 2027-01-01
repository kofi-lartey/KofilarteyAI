import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, RefreshCw, Repeat2, ShieldAlert } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import TopBar from '../../components/admin/TopBar';
import { Badge, Card, EmptyState, ErrorState, Field, Loading, Money, Page, buttonClass, inputClass } from '../../components/admin/ui';
import { createRefund, getRefunds, refundAction } from '../../lib/adminApi';

const statusTone = (status) => ({ succeeded: 'good', failed: 'danger', cancelled: 'neutral', processing: 'warn', approved: 'info', requested: 'warn' }[status] || 'neutral');

export default function AdminRefunds() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ sourceType: 'order', sourceId: '', amountMinor: '', reason: '' });
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getRefunds();
      setItems(result.items);
      setMeta({ page: result.page, pages: result.pages, total: result.total });
    } catch (err) {
      setError(err.message || 'Could not load refunds.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setNotice('');
    try {
      await createRefund({
        sourceType: form.sourceType,
        sourceId: form.sourceId.trim(),
        amountMinor: form.amountMinor ? Math.round(Number(form.amountMinor)) : undefined,
        reason: form.reason.trim(),
      });
      setForm({ sourceType: 'order', sourceId: '', amountMinor: '', reason: '' });
      setNotice('Refund created and processed.');
      await load();
    } catch (err) {
      setNotice(err.message || 'Could not create refund.');
    } finally {
      setSaving(false);
    }
  }

  async function action(refundId, action) {
    if (!window.confirm(`Confirm ${action} for this refund?`)) return;
    try {
      await refundAction(refundId, action);
      setNotice(`Refund ${action} completed.`);
      await load();
    } catch (err) {
      setNotice(err.message || 'Refund action failed.');
    }
  }

  return (
    <AdminLayout>
      <TopBar />
      <Page
        title="Refunds"
        subtitle="Create refunds for orders or bookings, review liability, and retry or cancel pending refunds."
        actions={
          <button type="button" onClick={load} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-3 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Refresh
          </button>
        }
      >
        <div className=" grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <h2 className="font-title text-title-lg text-on-surface">Create refund</h2>
            <p className="font-body text-body-sm text-on-surface-variant mt-1">Leave amount blank to refund the remaining balance. The platform fee policy is applied automatically.</p>
            <form className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2" onSubmit={submit}>
              <Field label="Source type">
                <select value={form.sourceType} onChange={(event) => setForm((value) => ({ ...value, sourceType: event.target.value }))} className={inputClass()}>
                  <option value="order">Order</option>
                  <option value="booking">Booking</option>
                </select>
              </Field>
              <Field label="Source ID" hint="Order or booking ID"><input value={form.sourceId} onChange={(event) => setForm((value) => ({ ...value, sourceId: event.target.value }))} className={inputClass()} placeholder="Paste source ID" required /></Field>
              <Field label="Amount (minor units, optional)"><input value={form.amountMinor} onChange={(event) => setForm((value) => ({ ...value, amountMinor: event.target.value }))} className={inputClass()} placeholder="Leave blank for remaining" type="number" min="1" step="1" /></Field>
              <Field label="Reason"><input value={form.reason} onChange={(event) => setForm((value) => ({ ...value, reason: event.target.value }))} className={inputClass()} placeholder="Customer request / damaged item / etc." required /></Field>
              <div className="md:col-span-2">
                <button type="submit" disabled={saving} className={buttonClass('primary', 'w-full')}><Repeat2 className="h-3.5 w-3.5" aria-hidden="true" /> {saving ? 'Processing refund...' : 'Create and process refund'}</button>
              </div>
            </form>
            {notice ? <p className="mt-2 flex items-center gap-1.5 font-body text-body-sm text-on-surface-variant">{notice} {notice.includes('fail') || notice.includes('Could not') ? <ShieldAlert className="h-4 w-4 text-error" /> : null}</p> : null}
          </Card>

          <Card>
            <h2 className="font-title text-title-lg text-on-surface">Refund controls</h2>
            <div className="mt-3 flex flex-col gap-2">
              <div className="flex items-start gap-2 rounded-2xl bg-amber-50 p-3 text-body-sm text-amber-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Refunds debit the seller wallet (including any configured refund fee). Ensure the source is paid and the amount does not exceed the remaining refundable balance.</span>
              </div>
              <div className="rounded-lg bg-surface-container-low p-3 text-body-sm text-on-surface-variant">
                <p className="font-label text-label-sm text-on-surface">Automation</p>
                <p className="mt-1">Refunds require explicit admin action. Auto-disbursement is separate and never issues refunds automatically.</p>
              </div>
            </div>
          </Card>
        </div>

        <Card>
          <div className=" flex items-center justify-between gap-3">
            <div>
              <h2 className="font-title text-title-lg text-on-surface">Refund queue</h2>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">{meta.total.toLocaleString()} refund record{meta.total === 1 ? '' : 's'}.</p>
            </div>
            <Badge tone={items.some((item) => ['requested', 'approved', 'processing'].includes(item.status)) ? 'warn' : 'good'}>
              {items.some((item) => ['requested', 'approved', 'processing'].includes(item.status)) ? 'Active items' : 'Up to date'}
            </Badge>
          </div>
          {loading ? <Loading label="Loading refunds..." /> : items.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left">
                <thead><tr className="border-b border-outline-variant/60">{['Date', 'Source', 'Customer', 'Amount', 'Fee', 'Net', 'Status', 'Actions'].map((h) => <th key={h} className="pb-3 font-label text-label-xs text-on-surface-variant uppercase tracking-wider">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-outline-variant/60">
                  {items.map((refund) => (
                    <tr key={refund._id}>
                      <td className="py-2.5 font-body text-body-sm text-on-surface-variant">{new Date(refund.createdAt).toLocaleString()}</td>
                      <td className="py-2.5">
                        <p className="font-body text-body-sm text-on-surface">{refund.sourceType}</p>
                        <p className="font-mono text-xs text-on-surface-variant">#{String(refund.sourceId).slice(-8)}</p>
                      </td>
                      <td className="py-2.5 font-body text-body-sm text-on-surface-variant">{refund.customer?.name || refund.customer?.email || '—'}</td>
                      <td className="py-2.5 font-mono text-mono-md text-on-surface"><Money minor={refund.amountMinor} /></td>
                      <td className="py-2.5 font-mono text-mono-md text-on-surface-variant"><Money minor={refund.feeMinor} /></td>
                      <td className="py-2.5 font-mono text-mono-md text-on-surface"><Money minor={refund.netRefundMinor} /></td>
                      <td className="py-2.5"><Badge tone={statusTone(refund.status)}>{refund.status}</Badge></td>
                      <td className="py-2.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {['requested', 'approved', 'processing'].includes(refund.status) ? (
                            <button type="button" onClick={() => action(refund._id, 'retry')} className={buttonClass('secondary')}>Retry</button>
                          ) : null}
                          {['requested', 'approved', 'processing'].includes(refund.status) ? (
                            <button type="button" onClick={() => action(refund._id, 'cancel')} className={buttonClass('danger')}>Cancel</button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <EmptyState title="No refunds yet" body="Create a refund above when an order or booking needs to be returned." />}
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