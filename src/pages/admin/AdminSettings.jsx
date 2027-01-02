import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import TopBar from '../../components/admin/TopBar';
import { Badge, Card, ErrorState, Field, Loading, Page, buttonClass, inputClass } from '../../components/admin/ui';
import { getSettings, updateDisbursementPolicy } from '../../lib/adminApi';

export default function AdminSettings() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [policy, setPolicy] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getSettings();
      setData(result);
      setPolicy({
        disbursement: result?.policy?.disbursement || {},
        refund: result?.policy?.refund || {},
        autoDisbursement: result?.policy?.autoDisbursement || {},
      });
    } catch (err) {
      setError(err.message || 'Could not load settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  function change(section, key, value) {
    setPolicy((current) => ({ ...current, [section]: { ...(current?.[section] || {}), [key]: value } }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setNotice('');
    try {
      await updateDisbursementPolicy(policy);
      setNotice('Settings saved.');
      await load();
    } catch (err) {
      setNotice(err.message || 'Could not save settings.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout>
      <TopBar />
      <Page
        title="Settings"
        subtitle="Configure disbursement and refund rules, and review platform counts."
        actions={
          <button type="button" onClick={load} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-3 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Refresh
          </button>
        }
      >
        {loading ? <Loading label="Loading settings..." /> : error || !data ? <ErrorState message={error} onRetry={load} /> : (
          <div className="grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-3">
            <form className="xl:col-span-2 flex flex-col gap-5 lg:gap-6" onSubmit={submit}>
              <Card>
                <h2 className="font-title text-title-lg text-on-surface">Disbursement rules</h2>
                <p className="font-body text-body-sm text-on-surface-variant mt-1">Fee rate is a decimal (0.02 = 2%).</p>
                <div className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2">
                  <Field label="Disbursement fee rate"><input value={policy.disbursement.feeRate ?? ''} onChange={(event) => change('disbursement', 'feeRate', event.target.value)} className={inputClass()} type="number" min="0" max="1" step="0.001" /></Field>
                  <Field label="Refund fee rate"><input value={policy.refund.feeRate ?? ''} onChange={(event) => change('refund', 'feeRate', event.target.value)} className={inputClass()} type="number" min="0" max="1" step="0.001" /></Field>
                  <Field label="Disbursement min (minor units)"><input value={policy.disbursement.minMinor ?? 0} onChange={(event) => change('disbursement', 'minMinor', event.target.value)} className={inputClass()} type="number" min="0" step="1" /></Field>
                  <Field label="Disbursement max (minor units, 0 = none)"><input value={policy.disbursement.maxMinor ?? 0} onChange={(event) => change('disbursement', 'maxMinor', event.target.value)} className={inputClass()} type="number" min="0" step="1" /></Field>
                  <Field label="Auto disbursement threshold (minor units)"><input value={policy.autoDisbursement.thresholdMinor ?? 0} onChange={(event) => change('autoDisbursement', 'thresholdMinor', event.target.value)} className={inputClass()} type="number" min="0" step="1" /></Field>
                  <Field label="Auto schedule">
                    <select value={policy.autoDisbursement.schedule || 'daily'} onChange={(event) => change('autoDisbursement', 'schedule', event.target.value)} className={inputClass()}>
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                    </select>
                  </Field>
                </div>
                <label className="mt-4 flex items-center gap-2 font-body text-body-sm text-on-surface">
                  <input type="checkbox" checked={Boolean(policy.autoDisbursement.enabled)} onChange={(event) => change('autoDisbursement', 'enabled', event.target.checked)} className="h-4 w-4 rounded border-outline-variant" />
                  Enable automatic disbursement
                </label>
                <div className="mt-4 flex items-center gap-3">
                  <button type="submit" disabled={saving} className={buttonClass('primary')}>{saving ? 'Saving...' : 'Save settings'}</button>
                  {notice ? <p className="font-body text-body-sm text-on-surface-variant">{notice}</p> : null}
                </div>
              </Card>

              <Card>
                <div className="flex items-start gap-3">
                  <ShieldAlert className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" aria-hidden="true" />
                  <div>
                    <h2 className="font-title text-title-lg text-on-surface">Security note</h2>
                    <p className="font-body text-body-sm text-on-surface-variant mt-1">Admin access is restricted to the configured super admin account. Use the provided credentials only for bootstrap, then rotate the password and keep it outside source control.</p>
                    <p className="font-body text-body-sm text-on-surface-variant mt-2">Admin email: <span className="font-mono text-mono-md">alpheausgberbie127@gmail.com</span></p>
                  </div>
                </div>
              </Card>
            </form>

            <div className="flex flex-col gap-5 lg:gap-6">
              <Card>
                <h2 className="font-title text-title-lg text-on-surface">Platform counts</h2>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {[
                    ['Users', data.counts.users],
                    ['Orders', data.counts.orders],
                    ['Pending refunds', data.counts.pendingRefunds],
                    ['Pending payouts', data.counts.pendingDisbursements],
                    ['Plans', data.plans.length],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-lg bg-surface-container-low px-3 py-2">
                      <p className="font-body text-xs text-on-surface-variant">{label}</p>
                      <p className="font-mono text-mono-md text-on-surface">{value}</p>
                    </div>
                  ))}
                </div>
              </Card>

              <Card>
                <h2 className="font-title text-title-lg text-on-surface">Active plans</h2>
                <div className="mt-3 flex flex-col gap-2">
                  {data.plans.map((plan) => (
                    <div key={plan.key} className="flex items-center justify-between gap-3 rounded-2xl border border-outline-variant/70 px-3 py-2">
                      <div>
                        <p className="font-label text-label-sm text-on-surface capitalize">{plan.key}</p>
                        <p className="font-body text-xs text-on-surface-variant">GHS {(plan.priceMinor / 100).toFixed(2)} · {Math.round((plan.feeRate || 0) * 100)}% fee</p>
                      </div>
                      <Badge tone={plan.active ? 'good' : 'neutral'}>{plan.active ? 'Active' : 'Inactive'}</Badge>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        )}
      </Page>
    </AdminLayout>
  );
}