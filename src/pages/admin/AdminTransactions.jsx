import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Landmark, Plus, RefreshCw, ShieldAlert } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import TopBar from '../../components/admin/TopBar';
import { Badge, Card, EmptyState, ErrorState, Field, Loading, Money, Page, inputClass, buttonClass } from '../../components/admin/ui';
import { adjustBalance, getFinanceSummary, getTransactions } from '../../lib/adminApi';

const types = [
  { value: '', label: 'All types' },
  { value: 'order', label: 'Orders' },
  { value: 'refund', label: 'Refunds' },
  { value: 'disbursement', label: 'Disbursements' },
  { value: 'adjustment', label: 'Adjustments' },
];

const statuses = [
  { value: '', label: 'All statuses' },
  { value: 'paid', label: 'Paid' },
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'succeeded', label: 'Succeeded' },
  { value: 'failed', label: 'Failed' },
  { value: 'refunded', label: 'Refunded' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'credit', label: 'Credit' },
  { value: 'debit', label: 'Debit' },
];

const typeTone = (type) => ({ order: 'info', refund: 'warn', disbursement: 'neutral', adjustment: 'good' }[type] || 'neutral');

export default function AdminTransactions() {
  const [summary, setSummary] = useState(null);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adjust, setAdjust] = useState({ userId: '', amountMinor: '', reason: '' });
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [summaryData, transactions] = await Promise.all([
        getFinanceSummary(),
        getTransactions({ type, status, q, page, limit: 20 }),
      ]);
      setSummary(summaryData);
      setItems(transactions.items);
      setMeta({ page: transactions.page, pages: transactions.pages, total: transactions.total });
    } catch (err) {
      setError(err.message || 'Could not load transactions.');
    } finally {
      setLoading(false);
    }
  }, [type, status, q, page]);

  useEffect(() => { load(); }, [load]);

  async function submitAdjustment(event) {
    event.preventDefault();
    setSaving(true);
    setNotice('');
    try {
      await adjustBalance({
        userId: adjust.userId.trim(),
        amountMinor: Math.round(Number(adjust.amountMinor)),
        reason: adjust.reason.trim(),
      });
      setAdjust({ userId: '', amountMinor: '', reason: '' });
      setNotice('Balance adjusted successfully.');
      await load();
    } catch (err) {
      setNotice(err.message || 'Could not adjust balance.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout>
      <TopBar />
      <Page
        title="Transactions"
        subtitle="Search orders, refunds, payouts, and manual ledger adjustments across the platform."
        actions={
          <button type="button" onClick={load} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-3 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Refresh
          </button>
        }
      >
        {summary ? (
          <div className=" grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card>
              <p className="font-label text-label-sm text-on-surface-variant">Wallet liability</p>
              <p className="font-headline text-headline-lg text-on-surface mt-2 tabular-nums"><Money minor={summary.wallets.liabilityMinor} /></p>
              <p className="font-body text-label-sm text-on-surface-variant mt-1">Available and held balances.</p>
            </Card>
            <Card>
              <p className="font-label text-label-sm text-on-surface-variant">Pending refunds</p>
              <p className="font-headline text-headline-lg text-on-surface mt-2 tabular-nums"><Money minor={summary.refunds.pendingAmount} /></p>
              <p className="font-body text-label-sm text-on-surface-variant mt-1">{summary.refunds.pendingCount} refund(s) awaiting completion.</p>
            </Card>
            <Card>
              <p className="font-label text-label-sm text-on-surface-variant">Pending payouts</p>
              <p className="font-headline text-headline-lg text-on-surface mt-2 tabular-nums"><Money minor={summary.disbursements.pendingAmount} /></p>
              <p className="font-body text-label-sm text-on-surface-variant mt-1">{summary.disbursements.pendingCount} payout(s) in flight.</p>
            </Card>
            <Card>
              <p className="font-label text-label-sm text-on-surface-variant">Policy</p>
              <p className="font-headline text-headline-lg text-on-surface mt-2 tabular-nums">{Math.round((summary.policy.disbursementFeeRate || 0) * 100)}% / {Math.round((summary.policy.refundFeeRate || 0) * 100)}%</p>
              <p className="font-body text-label-sm text-on-surface-variant mt-1">Payout / refund fee rate.</p>
            </Card>
          </div>
        ) : null}

        <div className=" grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <div className=" flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-title text-title-lg text-on-surface">Ledger transactions</h2>
                <p className="font-body text-body-sm text-on-surface-variant mt-1">{meta.total.toLocaleString()} matching record{meta.total === 1 ? '' : 's'}.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input value={q} onChange={(event) => { setQ(event.target.value); setPage(1); }} placeholder="Search..." className={`${inputClass(' w-44')}`} />
                <select value={type} onChange={(event) => { setType(event.target.value); setPage(1); }} className={inputClass(' w-36')}>
                  {types.map((option) => <option key={option.value || 'all'} value={option.value}>{option.label}</option>)}
                </select>
                <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className={inputClass(' w-40')}>
                  {statuses.map((option) => <option key={option.value || 'all'} value={option.value}>{option.label}</option>)}
                </select>
              </div>
            </div>
            {loading ? <Loading label="Loading transactions..." /> : items.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left">
                  <thead><tr className="border-b border-outline-variant/60">{['Date', 'Type', 'Description', 'User / source', 'Amount', 'Fee', 'Status'].map((h) => <th key={h} className="pb-3 font-label text-label-xs text-on-surface-variant uppercase tracking-wider">{h}</th>)}</tr></thead>
                  <tbody className="divide-y divide-outline-variant/60">
                    {items.map((item) => (
                      <tr key={item.id}>
                        <td className="py-2.5 font-body text-body-sm text-on-surface-variant">{new Date(item.date).toLocaleString()}</td>
                        <td className="py-2.5"><Badge tone={typeTone(item.type)}>{item.type}</Badge></td>
                        <td className="py-2.5">
                          <p className="font-body text-body-sm text-on-surface">{item.title}</p>
                          <p className="font-body text-xs text-on-surface-variant">{item.detail}</p>
                        </td>
                        <td className="py-2.5 font-body text-body-sm text-on-surface-variant">{item.user ? String(item.user).slice(-8) : '—'}</td>
                        <td className="py-2.5 font-mono text-mono-md text-on-surface"><Money minor={item.amountMinor} signed /></td>
                        <td className="py-2.5 font-mono text-mono-md text-on-surface-variant"><Money minor={item.feeMinor} /></td>
                        <td className="py-2.5"><Badge tone={item.status === 'succeeded' || item.status === 'paid' || item.status === 'credit' ? 'good' : item.status === 'failed' || item.status === 'debit' ? 'danger' : 'warn'}>{item.status}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <EmptyState title="No transactions found" body="Adjust your filters or wait for new platform activity." />}
            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="font-body text-body-sm text-on-surface-variant">Page {meta.page} of {Math.max(meta.pages, 1)}</p>
              <div className="flex items-center gap-2">
                <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className={buttonClass('secondary')}>Previous</button>
                <button type="button" disabled={page >= meta.pages} onClick={() => setPage((value) => value + 1)} className={buttonClass('secondary')}>Next</button>
              </div>
            </div>
          </Card>

          <div className="flex flex-col gap-5 lg:gap-6">
            <Card>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-title text-title-lg text-on-surface">Manual adjustment</h2>
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">Credit or debit a user wallet with an audit trail.</p>
                </div>
                <ShieldAlert className="h-5 w-5 text-amber-600" aria-hidden="true" />
              </div>
              <form className="mt-4 flex flex-col gap-2" onSubmit={submitAdjustment}>
                <Field label="User ID"><input value={adjust.userId} onChange={(event) => setAdjust((value) => ({ ...value, userId: event.target.value }))} className={inputClass()} placeholder="MongoDB user ID" required /></Field>
                <Field label="Amount (minor units)" hint="Positive credits the wallet, negative debits it."><input value={adjust.amountMinor} onChange={(event) => setAdjust((value) => ({ ...value, amountMinor: event.target.value }))} className={inputClass()} placeholder="1000" type="number" step="1" required /></Field>
                <Field label="Reason"><input value={adjust.reason} onChange={(event) => setAdjust((value) => ({ ...value, reason: event.target.value }))} className={inputClass()} placeholder="Why is this adjustment needed?" required /></Field>
                <button type="submit" disabled={saving} className={buttonClass('primary', 'w-full')}><Plus className="h-3.5 w-3.5" aria-hidden="true" /> {saving ? 'Applying...' : 'Apply adjustment'}</button>
              </form>
              {notice ? <p className="mt-2 font-body text-body-sm text-on-surface-variant">{notice}</p> : null}
            </Card>

            <Card>
              <h2 className="font-title text-title-lg text-on-surface">Financial links</h2>
              <div className="mt-3 flex flex-col gap-2">
                <Link to="/admin/refunds" className="inline-flex items-center justify-between gap-2 rounded-2xl border border-outline-variant/70 px-3 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low">Refunds <ArrowRightSmall /></Link>
                <Link to="/admin/disbursements" className="inline-flex items-center justify-between gap-2 rounded-2xl border border-outline-variant/70 px-3 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low">Disbursements <ArrowRightSmall /></Link>
                <Link to="/admin/users" className="inline-flex items-center justify-between gap-2 rounded-2xl border border-outline-variant/70 px-3 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low">Users <ArrowRightSmall /></Link>
              </div>
            </Card>
          </div>
        </div>
      </Page>
    </AdminLayout>
  );
}

function ArrowRightSmall() { return <span aria-hidden="true">→</span>; }