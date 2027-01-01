import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { RefreshCw, Search, UserPlus } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import TopBar from '../../components/admin/TopBar';
import { Badge, Card, EmptyState, ErrorState, Loading, Money, Page, buttonClass, inputClass } from '../../components/admin/ui';
import { getUsers, restoreUser, suspendUser, verifyUser } from '../../lib/adminApi';

const statusTone = (status) => ({ active: 'good', suspended: 'danger', pending: 'warn', closed: 'neutral' }[status] || 'neutral');

export default function AdminUsers() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getUsers({
        search: searchParams.get('search') || '',
        role: searchParams.get('role') || '',
        status: searchParams.get('status') || '',
        plan: searchParams.get('plan') || '',
        page: Number(searchParams.get('page') || 1),
        limit: 20,
      });
      setItems(result.items);
      setMeta({ page: result.page, pages: result.pages, total: result.total });
    } catch (err) {
      setError(err.message || 'Could not load users.');
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => { load(); }, [load]);

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  }

  async function act(userId, action, fn) {
    if (!window.confirm(`Confirm ${action} for this user?`)) return;
    try {
      await fn(userId);
      setNotice(`User ${action} completed.`);
      await load();
    } catch (err) {
      setNotice(err.message || `Could not ${action} user.`);
    }
  }

  return (
    <AdminLayout>
      <TopBar />
      <Page
        title="Users"
        subtitle="Manage registered users, plans, balances, and account status."
        actions={
          <button type="button" onClick={load} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-3 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Refresh
          </button>
        }
      >
        <Card className="">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <div className="relative min-w-[220px] flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant" aria-hidden="true" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  onKeyDown={(event) => { if (event.key === 'Enter') updateParam('search', search); }}
                  className={`${inputClass(' pl-10')}`}
                  placeholder="Search by email, handle, or name"
                />
              </div>
              <button type="button" onClick={() => updateParam('search', search)} className={buttonClass('secondary')}>Search</button>
              <select value={searchParams.get('status') || ''} onChange={(event) => updateParam('status', event.target.value)} className={inputClass(' w-36')}>
                <option value="">All statuses</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
                <option value="pending">Pending</option>
                <option value="closed">Closed</option>
              </select>
              <select value={searchParams.get('plan') || ''} onChange={(event) => updateParam('plan', event.target.value)} className={inputClass(' w-32')}>
                <option value="">All plans</option>
                <option value="free">Free</option>
                <option value="paid">Paid</option>
              </select>
              <select value={searchParams.get('role') || ''} onChange={(event) => updateParam('role', event.target.value)} className={inputClass(' w-32')}>
                <option value="">All roles</option>
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">{meta.total.toLocaleString()} user{meta.total === 1 ? '' : 's'}</p>
          </div>
        </Card>

        {notice ? <p className=" font-body text-body-sm text-on-surface-variant">{notice}</p> : null}

        <Card>
          {loading ? <Loading label="Loading users..." /> : error ? <ErrorState message={error} onRetry={load} /> : items.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] text-left">
                <thead><tr className="border-b border-outline-variant/60">{['User', 'Handle', 'Plan', 'Balance', 'Orders', 'Pending payout', 'Status', 'Actions'].map((h) => <th key={h} className="pb-3 font-label text-label-xs text-on-surface-variant uppercase tracking-wider">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-outline-variant/60">
                  {items.map((user) => (
                    <tr key={user._id}>
                      <td className="py-2.5">
                        <p className="font-body text-body-sm text-on-surface">{user.name || user.email}</p>
                        <p className="font-body text-xs text-on-surface-variant">{user.email}</p>
                      </td>
                      <td className="py-2.5 font-mono text-mono-md text-on-surface-variant">@{user.handle}</td>
                      <td className="py-2.5">
                        <Badge tone={user.plan?.tier === 'paid' ? 'info' : 'neutral'}>{user.plan?.tier || 'free'}</Badge>
                        {user.plan?.trialActive ? <span className="ml-1"><Badge tone="warn">trial</Badge></span> : null}
                      </td>
                      <td className="py-2.5 font-mono text-mono-md text-on-surface"><Money minor={user.balanceMinor} /></td>
                      <td className="py-2.5 font-mono text-mono-md text-on-surface-variant">{user.orderCount}</td>
                      <td className="py-2.5 font-mono text-mono-md text-on-surface-variant">{user.pendingPayoutCount ? <Money minor={user.pendingPayoutMinor} /> : '—'}</td>
                      <td className="py-2.5"><Badge tone={statusTone(user.status)}>{user.status}</Badge></td>
                      <td className="py-2.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Link to={`/admin/users/${user._id}`} className={buttonClass('secondary')}>View</Link>
                          {user.status !== 'suspended' ? (
                            <button type="button" onClick={() => act(user._id, 'suspend', suspendUser)} className={buttonClass('danger')}>Suspend</button>
                          ) : (
                            <button type="button" onClick={() => act(user._id, 'restore', restoreUser)} className={buttonClass('secondary')}>Restore</button>
                          )}
                          {!user.emailVerified ? (
                            <button type="button" onClick={() => act(user._id, 'verify', verifyUser)} className={buttonClass('ghost')}>Verify</button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <EmptyState title="No users found" body="Try a different search or filter." />}
          <div className="mt-4 flex items-center justify-between">
            <p className="font-body text-body-sm text-on-surface-variant">Page {meta.page} of {Math.max(meta.pages, 1)}</p>
            <div className="flex items-center gap-2">
              <button type="button" disabled={meta.page <= 1} onClick={() => updateParam('page', String(meta.page - 1))} className={buttonClass('secondary')}>Previous</button>
              <button type="button" disabled={meta.page >= meta.pages} onClick={() => updateParam('page', String(meta.page + 1))} className={buttonClass('secondary')}>Next</button>
            </div>
          </div>
        </Card>
      </Page>
    </AdminLayout>
  );
}