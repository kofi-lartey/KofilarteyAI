import { useCallback, useEffect, useState } from 'react';
import { BadgePercent, RefreshCw, Save } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import TopBar from '../../components/admin/TopBar';
import { Badge, Card, ErrorState, Field, Loading, Money, Page, buttonClass, inputClass } from '../../components/admin/ui';
import { getPlans, updatePlan } from '../../lib/adminApi';

export default function AdminPlans() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingKey, setSavingKey] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getPlans();
      setPlans(result.plans.map((plan) => ({ ...plan, featuresText: (plan.features || []).join('\n') })));
    } catch (err) {
      setError(err.message || 'Could not load plans.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  function change(key, field, value) {
    setPlans((current) => current.map((plan) => plan.key === key ? { ...plan, [field]: value } : plan));
  }

  async function save(plan) {
    setSavingKey(plan.key);
    setNotice('');
    try {
      await updatePlan(plan.key, {
        name: plan.name,
        description: plan.description,
        priceMinor: Math.round(Number(plan.priceMinor) || 0),
        currency: plan.currency,
        interval: plan.interval,
        trialDays: Math.round(Number(plan.trialDays) || 0),
        feeRate: Number(plan.feeRate) || 0,
        features: String(plan.featuresText || '').split('\n').map((item) => item.trim()).filter(Boolean),
        active: Boolean(plan.active),
      });
      setNotice(`${plan.key} plan updated.`);
      await load();
    } catch (err) {
      setNotice(err.message || 'Could not save plan.');
    } finally {
      setSavingKey('');
    }
  }

  return (
    <AdminLayout>
      <TopBar />
      <Page
        title="Plans & pricing"
        subtitle="Adjust Free and Paid plan pricing, fee rates, and trial settings. Changes apply to future billing and fee calculations."
        actions={
          <button type="button" onClick={load} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-3 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Refresh
          </button>
        }
      >
        {notice ? <p className=" font-body text-body-sm text-on-surface-variant">{notice}</p> : null}
        {loading ? <Loading label="Loading plans..." /> : error ? <ErrorState message={error} onRetry={load} /> : (
          <div className="grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-2">
            {plans.map((plan) => (
              <Card key={plan.key}>
                <div className=" flex items-start justify-between gap-3">
                  <div>
                    <p className="font-label text-label-xs uppercase tracking-wider text-on-surface-variant">{plan.key} plan</p>
                    <h2 className="font-title text-title-lg text-on-surface mt-1">{plan.name}</h2>
                    <p className="font-body text-body-sm text-on-surface-variant mt-1">
                      <Money minor={plan.priceMinor} currency={plan.currency || 'GHS'} /> · {plan.interval} · {Math.round(Number(plan.feeRate || 0) * 100)}% fee
                    </p>
                  </div>
                  <Badge tone={plan.active ? 'good' : 'neutral'}>{plan.active ? 'Active' : 'Inactive'}</Badge>
                </div>

                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                  <Field label="Name"><input value={plan.name || ''} onChange={(event) => change(plan.key, 'name', event.target.value)} className={inputClass()} /></Field>
                  <Field label="Currency"><input value={plan.currency || 'GHS'} onChange={(event) => change(plan.key, 'currency', event.target.value.toUpperCase())} className={inputClass()} /></Field>
                  <Field label="Price (minor units)" hint="0 for free. 1900 = GHS 19.00"><input value={plan.priceMinor} onChange={(event) => change(plan.key, 'priceMinor', event.target.value)} className={inputClass()} type="number" min="0" step="1" /></Field>
                  <Field label="Platform fee rate" hint="0.05 = 5%"><input value={plan.feeRate} onChange={(event) => change(plan.key, 'feeRate', event.target.value)} className={inputClass()} type="number" min="0" max="1" step="0.001" /></Field>
                  <Field label="Billing interval">
                    <select value={plan.interval || 'one-time'} onChange={(event) => change(plan.key, 'interval', event.target.value)} className={inputClass()}>
                      <option value="one-time">One-time</option>
                      <option value="month">Monthly</option>
                      <option value="year">Yearly</option>
                    </select>
                  </Field>
                  <Field label="Trial days"><input value={plan.trialDays} onChange={(event) => change(plan.key, 'trialDays', event.target.value)} className={inputClass()} type="number" min="0" max="90" step="1" /></Field>
                </div>

                <div className="mt-2">
                  <Field label="Description"><input value={plan.description || ''} onChange={(event) => change(plan.key, 'description', event.target.value)} className={inputClass()} /></Field>
                </div>

                <div className="mt-2">
                  <Field label="Features (one per line)">
                    <textarea value={plan.featuresText || ''} onChange={(event) => change(plan.key, 'featuresText', event.target.value)} className={`${inputClass()} min-h-[120px]`} />
                  </Field>
                </div>

                <label className="mt-2 flex items-center gap-2 font-body text-body-sm text-on-surface">
                  <input type="checkbox" checked={Boolean(plan.active)} onChange={(event) => change(plan.key, 'active', event.target.checked)} className="h-4 w-4 rounded border-outline-variant" />
                  Plan active
                </label>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <p className="font-body text-xs text-on-surface-variant">Version {plan.version || 1}</p>
                  <button type="button" onClick={() => save(plan)} disabled={savingKey === plan.key} className={buttonClass('primary')}>
                    <Save className="h-3.5 w-3.5" aria-hidden="true" /> {savingKey === plan.key ? 'Saving...' : 'Save plan'}
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Page>
    </AdminLayout>
  );
}