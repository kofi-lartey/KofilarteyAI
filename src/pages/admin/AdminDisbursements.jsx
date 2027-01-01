import { useCallback, useEffect, useState } from 'react';
import { Landmark, RefreshCw, Wallet, Zap } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import TopBar from '../../components/admin/TopBar';
import { Badge, Card, EmptyState, ErrorState, Field, Loading, Money, Page, buttonClass, inputClass } from '../../components/admin/ui';
import { createDisbursement, disbursementAction, getDisbursements, getSettings, updateDisbursementPolicy } from '../../lib/adminApi';

const statusTone = (status) => ({ succeeded: 'good', failed: 'danger', cancelled: 'neutral', pending: 'warn', processing: 'info' }[status] || 'neutral');

export default function AdminDisbursements() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ userId: '', amountMinor: '', method: 'bank', reason: '' });
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [policy, setPolicy] = useState({ feeRate: '0.02', minMinor: '0', maxMinor: '0', autoEnabled: true, thresholdMinor: '50000' });

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [disbursements, settingsData] = await Promise.all([getDisbursements(), getSettings()]);
      setItems(disbursements.items);
      setMeta({ page: disbursements.page, pages: disbursements.pages, total: disbursements.total });
      setSettings(settingsData);
      const policy = settingsData?.policy?.disbursement || {};
      const auto = settingsData?.policy?.autoDisbursement || {};
      setPolicy({
        feeRate: String(policy.feeRate ?? 0.02),
        minMinor: String(policy.minMinor ?? 0),
        maxMinor: String(policy.maxMinor ?? 0),
        autoEnabled: Boolean(auto.enabled),
        thresholdMinor: String(auto.thresholdMinor ?? 50000),
      });
    } catch (err) {
      setError(err.message || 'Could not load disbursements.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const preview = (() => {
    const base = Math.max(0, Math.round(Number(form.amountMinor) || 0));
    const rate = Math.min(1, Math.max(0, Number(policy.feeRate) || 0));
    const fee = Math.min(Number(policy.maxMinor) || Number.MAX_SAFE_INTEGER, Math.max(Number(policy.minMinor) || 0, Math.round(base * rate)));
    return { base, fee, net: Math.max(0, base - fee) };
  })();

  async function submitDisbursement(event) {
    event.preventDefault();
    setSaving(true);
    setNotice('');
    try {
      await createDisbursement({
        userId: form.userId.trim(),
        amountMinor: Math.round(Number(form.amountMinor)),
        method: form.method,
        reason: form.reason.trim() || 'Manual disbursement',
      });
      setForm({ userId: '', amountMinor: '', method: 'bank', reason: '' });
      setNotice('Disbursement created and queued.');
      await load();
    } catch (err) {
      setNotice(err.message || 'Could not create disbursement.');
    } finally {
      setSaving(false);
    }
  }

  async function action(id, action) {
    if (!window.confirm(`Confirm ${action} for this payout?`)) return;
    try {
      await disbursementAction(id, action);
      setNotice(`Payout ${action} completed.`);
      await load();
    } catch (err) {
      setNotice(err.message || 'Payout action failed.');
    }
  }

  async function savePolicy(event) {
    event.preventDefault();
    try {
      const result = await updateDisbursementPolicy({
        disbursement: {
          feeRate: Number(policy.feeRate),
          minMinor: Number(policy.minMinor),
          maxMinor: Number(policy.maxMinor),
        },
        autoDisbursement: {
          enabled: policy.autoEnabled,
          thresholdMinor: Number(policy.thresholdMinor),
        },
      });
      setSettings(result);
      setNotice('Disbursement policy updated.');
      await load();
    } catch (err) {
      setNotice(err.message || 'Could not update policy.');
    }
  }

  return (
    <AdminLayout>
      <TopBar />
      <Page
        title="Disbursements"
        subtitle="Create manual payouts, review automatic disbursement rules, and manage percentage-based deductions."
        actions={
          <button type="button" onClick={load} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-3 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Refresh
          </button>
        }
      >
        <div className=" grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <h2 className="font-title text-title-lg text-on-surface">Create disbursement</h2>
            <p className="font-body text-body-sm text-on-surface-variant mt-1">Deduct the gross amount from the user wallet and apply the configured fee. Auto-disbursements run every minute when enabled.</p>
            <form className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2" onSubmit={submitDisbursement}>
              <Field label="User ID"><input value={form.userId} onChange={(event) => setForm((value) => ({ ...value, userId: event.target.value }))} className={inputClass()} placeholder="MongoDB user ID" required /></Field>
              <Field label="Amount (gross, minor units)"><input value={form.amountMinor} onChange={(event) => setForm((value) => ({ ...value, amountMinor: event.target.value }))} className={inputClass()} placeholder="10000" type="number" min="1" step="1" required /></Field>
              <Field label="Method">
                <select value={form.method} onChange={(event) => setForm((value) => ({ ...value, method: event.target.value }))} className={inputClass()}>
                  <option value="bank">Bank</option>
                  <option value="mobile_money">Mobile money</option>
                  <option value="card">Card</option>
                  <option value="manual">Manual</option>
                </select>
              </Field>
              <Field label="Reason"><input value={form.reason} onChange={(event) => setForm((value) => ({ ...value, reason: event.target.value }))} className={inputClass()} placeholder="Manual payout reason" /></Field>
              <div className="md:col-span-2 rounded-lg bg-surface-container-low p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-body text-body-sm text-on-surface-variant">Payout preview</span>
                  <span className="font-mono text-mono-md text-on-surface">Gross <Money minor={preview.base} /> · Fee <Money minor={preview.fee} /> · Net <Money minor={preview.net} /></span>
                </div>
              </div>
              <div className="md:col-span-2">
                <button type="submit" disabled={saving} className={buttonClass('primary', 'w-full')}><Wallet className="h-3.5 w-3.5" aria-hidden="true" /> {saving ? 'Creating payout...' : 'Create disbursement'}</button>
              </div>
            </form>
            {notice ? <p className="mt-2 font-body text-body-sm text-on-surface-variant">{notice}</p> : null}
          </Card>

          <div className="flex flex-col gap-5 lg:gap-6">
            <Card>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-title text-title-lg text-on-surface">Policy</h2>
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">Percentage deduction for manual and automatic payouts.</p>
                </div>
                <Zap className="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <form className="mt-4 flex flex-col gap-2" onSubmit={savePolicy}>
                <Field label="Fee rate" hint="0.02 = 2%"><input value={policy.feeRate} onChange={(event) => setPolicy((value) => ({ ...value, feeRate: event.target.value }))} className={inputClass()} type="number" min="0" max="1" step="0.001" required /></Field>
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Min minor"><input value={policy.minMinor} onChange={(event) => setPolicy((value) => ({ ...value, minMinor: event.target.value }))} className={inputClass()} type="number" min="0" step="1" /></Field>
                  <Field label="Max minor"><input value={policy.maxMinor} onChange={(event) => setPolicy((value) => ({ ...value, maxMinor: event.target.value }))} className={inputClass()} type="number" min="0" step="1" /></Field>
                </div>
                <label className="flex items-center gap-2 font-body text-body-sm text-on-surface">
                  <input type="checkbox" checked={policy.autoEnabled} onChange={(event) => setPolicy((value) => ({ ...value, autoEnabled: event.target.checked }))} className="h-4 w-4 rounded border-outline-variant" />
                  Auto-disbursement enabled
                </label>
                <Field label="Auto threshold (minor units)"><input value={policy.thresholdMinor} onChange={(event) => setPolicy((value) => ({ ...value, thresholdMinor: event.target.value }))} className={inputClass()} type="number" min="0" step="1" /></Field>
                <button type="submit" className={buttonClass('primary', 'w-full')}><Landmark className="h-3.5 w-3.5" aria-hidden="true" /> Save policy</button>
              </form>
            </Card>

            <Card>
              <h2 className="font-title text-title-lg text-on-surface">Payout totals</h2>
              {settings ? (
                <div className="mt-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-3"><span className="font-body text-body-sm text-on-surface-variant">Pending</span><Money minor={settings.disbursements?.pendingAmount || 0} /></div>
                  <div className="flex items-center justify-between gap-3"><span className="font-body text-body-sm text-on-surface-variant">Pending count</span><span className="font-mono text-mono-md text-on-surface">{settings.disbursements?.pendingCount || 0}</span></div>
                  <div className="flex items-center justify-between gap-3"><span className="font-body text-body-sm text-on-surface-variant">Auto threshold</span><span className="font-mono text-mono-md text-on-surface">GHS {Math.round((Number(policy.thresholdMinor) || 0) / 100).toLocaleString()}</span></div>
                </div>
              ) : <Loading label="Loading totals..." />}
            </Card>
          </div>
        </div>

        <Card>
          <div className=" flex items-center justify-between gap-3">
            <div>
              <h2 className="font-title text-title-lg text-on-surface">Disbursement queue</h2>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">{meta.total.toLocaleString()} payout record{meta.total === 1 ? '' : 's'}.</p>
            </div>
            <Badge tone={items.some((item) => ['pending', 'processing'].includes(item.status)) ? 'warn' : 'good'}>
              {items.some((item) => ['pending', 'processing'].includes(item.status)) ? 'Active queue' : 'Up to date'}
            </Badge>
          </div>
          {loading ? <Loading label="Loading payouts..." /> : items.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left">
                <thead><tr className="border-b border-outline-variant/60">{['Date', 'User', 'Method', 'Trigger', 'Gross', 'Fee', 'Net', 'Status', 'Actions'].map((h) => <th key={h} className="pb-3 font-label text-label-xs text-on-surface-variant uppercase tracking-wider">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-outline-variant/60">
                  {items.map((item) => (
                    <tr key={item._id}>
                      <td className="py-2.5 font-body text-body-sm text-on-surface-variant">{new Date(item.createdAt).toLocaleString()}</td>
                      <td className="py-2.5 font-body text-body-sm text-on-surface">{item.user?.handle || item.user?.email || String(item.user).slice(-8)}</td>
                      <td className="py-2.5 font-body text-body-sm text-on-surface-variant">{item.method}</td>
                      <td className="py-2.5"><Badge tone={item.trigger === 'auto' ? 'info' : 'neutral'}>{item.trigger}</Badge></td>
                      <td className="py-2.5 font-mono text-mono-md text-on-surface"><Money minor={item.amountMinor} /></td>
                      <td className="py-2.5 font-mono text-mono-md text-on-surface-variant"><Money minor={item.feeMinor} /></td>
                      <td className="py-2.5 font-mono text-mono-md text-on-surface"><Money minor={item.netPayoutMinor} /></td>
                      <td className="py-2.5"><Badge tone={statusTone(item.status)}>{item.status}</Badge></td>
                      <td className="py-2.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {['pending', 'processing', 'failed'].includes(item.status) ? (
                            <button type="button" onClick={() => action(item._id, 'process')} className={buttonClass('secondary')}>Process</button>
                          ) : null}
                          {['pending', 'processing'].includes(item.status) ? (
                            <button type="button" onClick={() => action(item._id, 'cancel')} className={buttonClass('danger')}>Cancel</button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <EmptyState title="No disbursements yet" body="Manual payouts will appear here, or enable auto-disbursement to schedule them." />}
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