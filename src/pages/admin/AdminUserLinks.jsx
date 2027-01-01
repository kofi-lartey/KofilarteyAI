import { useCallback, useEffect, useState } from 'react';
import { Copy, Link2, RefreshCw } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import TopBar from '../../components/admin/TopBar';
import { Badge, Card, EmptyState, ErrorState, Field, Loading, Money, Page, buttonClass, inputClass } from '../../components/admin/ui';
import { createUserLink, getUserLinks, updateUserLink } from '../../lib/adminApi';

export default function AdminUserLinks() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ userId: '', label: '', targetUrl: '', type: 'store' });
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getUserLinks();
      setItems(result.items);
    } catch (err) {
      setError(err.message || 'Could not load user links.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function submit(event) {
    event.preventDefault();
    setNotice('');
    try {
      const result = await createUserLink(form);
      setForm({ userId: '', label: '', targetUrl: '', type: 'store' });
      setNotice(`Link created: ${result.link.code}`);
      await load();
    } catch (err) {
      setNotice(err.message || 'Could not create link.');
    }
  }

  async function toggle(link) {
    try {
      await updateUserLink(link._id, { isActive: !link.isActive });
      await load();
    } catch (err) {
      setNotice(err.message || 'Could not update link.');
    }
  }

  async function copy(link) {
    const url = `${window.location.origin}/api/v1/l/${link.code}`;
    try {
      await navigator.clipboard.writeText(url);
      setNotice(`Copied ${url}`);
    } catch {
      setNotice(url);
    }
  }

  return (
    <AdminLayout>
      <TopBar />
      <Page
        title="User links"
        subtitle="Create and manage share links for users, including referral and promo links with click tracking."
        actions={
          <button type="button" onClick={load} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-3 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Refresh
          </button>
        }
      >
        <div className=" grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-3">
          <Card className="xl:col-span-1">
            <h2 className="font-title text-title-lg text-on-surface">Create link</h2>
            <p className="font-body text-body-sm text-on-surface-variant mt-1">Link clicks are tracked through `/api/v1/l/:code` and redirect to the target URL.</p>
            <form className="mt-4 flex flex-col gap-2" onSubmit={submit}>
              <Field label="User ID"><input value={form.userId} onChange={(event) => setForm((value) => ({ ...value, userId: event.target.value }))} className={inputClass()} required /></Field>
              <Field label="Type">
                <select value={form.type} onChange={(event) => setForm((value) => ({ ...value, type: event.target.value }))} className={inputClass()}>
                  <option value="store">Store</option>
                  <option value="referral">Referral</option>
                  <option value="invite">Invite</option>
                  <option value="promo">Promo</option>
                  <option value="custom">Custom</option>
                </select>
              </Field>
              <Field label="Label"><input value={form.label} onChange={(event) => setForm((value) => ({ ...value, label: event.target.value }))} className={inputClass()} placeholder="e.g. Instagram promo link" /></Field>
              <Field label="Target URL"><input value={form.targetUrl} onChange={(event) => setForm((value) => ({ ...value, targetUrl: event.target.value }))} className={inputClass()} placeholder="https://..." required /></Field>
              <button type="submit" className={buttonClass('primary', 'w-full')}><Link2 className="h-3.5 w-3.5" aria-hidden="true" /> Create link</button>
            </form>
            {notice ? <p className="mt-2 font-body text-body-sm text-on-surface-variant break-all">{notice}</p> : null}
          </Card>

          <Card className="xl:col-span-2">
            <h2 className="font-title text-title-lg text-on-surface">Links</h2>
            <p className="font-body text-body-sm text-on-surface-variant mt-1">{items.length.toLocaleString()} link{items.length === 1 ? '' : 's'}.</p>
            {loading ? <Loading label="Loading links..." /> : error ? <ErrorState message={error} onRetry={load} /> : items.length ? (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[920px] text-left">
                  <thead><tr className="border-b border-outline-variant/60">{['User', 'Type', 'Label', 'Clicks', 'Conversions', 'Revenue', 'Status', 'Actions'].map((h) => <th key={h} className="pb-3 font-label text-label-xs text-on-surface-variant uppercase tracking-wider">{h}</th>)}</tr></thead>
                  <tbody className="divide-y divide-outline-variant/60">
                    {items.map((link) => (
                      <tr key={link._id}>
                        <td className="py-2.5 font-body text-body-sm text-on-surface">{link.user?.handle || link.user?.email || '—'}</td>
                        <td className="py-2.5"><Badge tone="info">{link.type}</Badge></td>
                        <td className="py-2.5">
                          <p className="font-body text-body-sm text-on-surface">{link.label || 'Untitled'}</p>
                          <p className="max-w-[220px] truncate font-body text-xs text-on-surface-variant">{link.targetUrl}</p>
                        </td>
                        <td className="py-2.5 font-mono text-mono-md text-on-surface">{link.clicks}</td>
                        <td className="py-2.5 font-mono text-mono-md text-on-surface">{link.conversions}</td>
                        <td className="py-2.5"><Money minor={link.revenueMinor} /></td>
                        <td className="py-2.5"><Badge tone={link.isActive ? 'good' : 'neutral'}>{link.isActive ? 'Active' : 'Inactive'}</Badge></td>
                        <td className="py-2.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button type="button" onClick={() => copy(link)} className={buttonClass('secondary')}><Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy</button>
                            <button type="button" onClick={() => toggle(link)} className={buttonClass('ghost')}>{link.isActive ? 'Disable' : 'Enable'}</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <EmptyState title="No links yet" body="Create a link to track user referrals or store traffic." />}
          </Card>
        </div>
      </Page>
    </AdminLayout>
  );
}