import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, RefreshCw, ShieldAlert } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import TopBar from '../../components/admin/TopBar';
import { Badge, Card, EmptyState, ErrorState, Field, Loading, Money, Page, buttonClass, inputClass } from '../../components/admin/ui';
import { adjustUserBalance, getUser, restoreUser, suspendUser, updateUser, verifyUser } from '../../lib/adminApi';

const statusTone = (status) => ({ active: 'good', suspended: 'danger', pending: 'warn', closed: 'neutral', succeeded: 'good', failed: 'danger', processing: 'warn' }[status] || 'neutral');

export default function AdminUserDetail() {
  const { userId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [adjust, setAdjust] = useState({ amountMinor: '', reason: '' });
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getUser(userId);
      setData(result);
    } catch (err) {
      setError(err.message || 'Could not load user.');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => { load(); }, [load]);

  async function run(action, fn, message) {
    try {
      await fn();
      setNotice(message);
      await load();
    } catch (err) {
      setNotice(err.message || 'Action failed.');
    }
  }

  async function submitNote(event) {
    event.preventDefault();
    if (!note.trim()) return;
    await run('note', () => updateUser(userId, { adminNote: note.trim() }), 'Admin note saved.');
    setNote('');
  }

  async function submitAdjustment(event) {
    event.preventDefault();
    await run('adjust', () => adjustUserBalance(userId, { amountMinor: Math.round(Number(adjust.amountMinor)), reason: adjust.reason.trim() }), 'Balance adjusted.');
    setAdjust({ amountMinor: '', reason: '' });
  }

  async function changePlan(tier) {
    await run('plan', () => updateUser(userId, { planTier: tier }), `Plan changed to ${tier}.`);
  }

  if (loading) return <AdminLayout><TopBar /><div className="p-6"><Loading label="Loading user..." /></div></AdminLayout>;
  if (error || !data) return <AdminLayout><TopBar /><div className="p-6"><ErrorState message={error} onRetry={load} /></div></AdminLayout>;

  const { user, orders, bookings, refunds, disbursements, reviews, links } = data;

  return (
    <AdminLayout>
      <TopBar />
      <Page
        title={user.name || user.handle}
        subtitle={`${user.email} · @${user.handle}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/admin/users" className={buttonClass('secondary')}><ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Users</Link>
            <button type="button" onClick={load} className={buttonClass('secondary')}><RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Refresh</button>
            {user.status !== 'suspended' ? <button type="button" onClick={() => run('suspend', () => suspendUser(userId), 'User suspended.')} className={buttonClass('danger')}>Suspend</button> : <button type="button" onClick={() => run('restore', () => restoreUser(userId), 'User restored.')} className={buttonClass('secondary')}>Restore</button>}
            {!user.emailVerified ? <button type="button" onClick={() => run('verify', () => verifyUser(userId), 'User verified.')} className={buttonClass('secondary')}>Verify email</button> : null}
          </div>
        }
      >
        {notice ? <p className=" font-body text-body-sm text-on-surface-variant">{notice}</p> : null}

        <div className=" grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card><p className="font-label text-label-sm text-on-surface-variant">Plan</p><p className="mt-2 font-headline text-headline-lg text-on-surface capitalize">{user.plan?.tier || 'free'}</p><p className="mt-1 font-body text-body-sm text-on-surface-variant">{user.plan?.trialActive ? 'Trial active' : user.plan?.paidActive ? 'Paid active' : 'No active paid plan'}</p></Card>
          <Card><p className="font-label text-label-sm text-on-surface-variant">Balance</p><p className="mt-2 font-headline text-headline-lg text-on-surface"><Money minor={user.balanceMinor} /></p><p className="mt-1 font-body text-body-sm text-on-surface-variant">Held <Money minor={user.heldMinor} /></p></Card>
          <Card><p className="font-label text-label-sm text-on-surface-variant">Status</p><div className="mt-2"><Badge tone={statusTone(user.status)}>{user.status}</Badge></div><p className="mt-2 font-body text-body-sm text-on-surface-variant">{user.emailVerified ? 'Email verified' : 'Email not verified'}</p></Card>
          <Card><p className="font-label text-label-sm text-on-surface-variant">ID</p><p className="mt-2 font-mono text-mono-md text-on-surface break-all">{user._id}</p><p className="mt-1 font-body text-body-sm text-on-surface-variant">Joined {new Date(user.createdAt).toLocaleDateString()}</p></Card>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2 flex flex-col gap-5 lg:gap-6">
            <Card>
              <h2 className="font-title text-title-lg text-on-surface">Orders</h2>
              {orders.length ? (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[700px] text-left">
                    <thead><tr className="border-b border-outline-variant/60">{['Order', 'Store', 'Total', 'Net', 'Status'].map((h) => <th key={h} className="pb-3 font-label text-label-xs text-on-surface-variant uppercase tracking-wider">{h}</th>)}</tr></thead>
                    <tbody className="divide-y divide-outline-variant/60">
                      {orders.map((order) => (
                        <tr key={order._id}>
                          <td className="py-2.5 font-mono text-mono-md text-on-surface">#{String(order._id).slice(-8)}</td>
                          <td className="py-2.5 font-body text-body-sm text-on-surface-variant">@{order.storeHandle}</td>
                          <td className="py-2.5"><Money minor={order.total} /></td>
                          <td className="py-2.5"><Money minor={order.netAmount} /></td>
                          <td className="py-2.5"><Badge tone={statusTone(order.status)}>{order.status}</Badge></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <EmptyState title="No orders" body="Orders purchased by this user will appear here." />}
            </Card>

            <Card>
              <h2 className="font-title text-title-lg text-on-surface">Disbursements</h2>
              {disbursements.length ? (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[700px] text-left">
                    <thead><tr className="border-b border-outline-variant/60">{['Date', 'Gross', 'Fee', 'Net', 'Status'].map((h) => <th key={h} className="pb-3 font-label text-label-xs text-on-surface-variant uppercase tracking-wider">{h}</th>)}</tr></thead>
                    <tbody className="divide-y divide-outline-variant/60">
                      {disbursements.map((item) => (
                        <tr key={item._id}>
                          <td className="py-2.5 font-body text-body-sm text-on-surface-variant">{new Date(item.createdAt).toLocaleString()}</td>
                          <td className="py-2.5"><Money minor={item.amountMinor} /></td>
                          <td className="py-2.5"><Money minor={item.feeMinor} /></td>
                          <td className="py-2.5"><Money minor={item.netPayoutMinor} /></td>
                          <td className="py-2.5"><Badge tone={statusTone(item.status)}>{item.status}</Badge></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <EmptyState title="No disbursements" body="Manual or automatic payouts for this user will appear here." />}
            </Card>

            <Card>
              <h2 className="font-title text-title-lg text-on-surface">Reviews and comments</h2>
              {reviews.length ? (
                <div className="mt-4 flex flex-col gap-2">
                  {reviews.map((review) => (
                    <div key={review._id} className="rounded-2xl border border-outline-variant/70 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-title text-title-md text-on-surface">{review.title || `${review.rating}/5 review`}</p>
                        <Badge tone={review.isApproved ? 'good' : 'danger'}>{review.isApproved ? 'Visible' : 'Hidden'}</Badge>
                      </div>
                      <p className="mt-1 font-body text-body-sm text-on-surface-variant">{review.body}</p>
                      <p className="mt-2 font-body text-xs text-on-surface-variant">Rating {review.rating} · {new Date(review.createdAt).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              ) : <EmptyState title="No reviews" body="Reviews created by this user will appear here." />}
            </Card>

            <Card>
              <h2 className="font-title text-title-lg text-on-surface">User links</h2>
              {links.length ? (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[700px] text-left">
                    <thead><tr className="border-b border-outline-variant/60">{['Label', 'Code', 'Clicks', 'Conversions', 'Active'].map((h) => <th key={h} className="pb-3 font-label text-label-xs text-on-surface-variant uppercase tracking-wider">{h}</th>)}</tr></thead>
                    <tbody className="divide-y divide-outline-variant/60">
                      {links.map((link) => (
                        <tr key={link._id}>
                          <td className="py-2.5 font-body text-body-sm text-on-surface">{link.label || link.targetUrl}</td>
                          <td className="py-2.5 font-mono text-mono-md text-on-surface-variant">{link.code}</td>
                          <td className="py-2.5 font-mono text-mono-md text-on-surface">{link.clicks}</td>
                          <td className="py-2.5 font-mono text-mono-md text-on-surface">{link.conversions}</td>
                          <td className="py-2.5"><Badge tone={link.isActive ? 'good' : 'neutral'}>{link.isActive ? 'Active' : 'Inactive'}</Badge></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <EmptyState title="No links" body="Admin-created user links will appear here." />}
            </Card>
          </div>

          <div className="flex flex-col gap-5 lg:gap-6">
            <Card>
              <h2 className="font-title text-title-lg text-on-surface">Plan controls</h2>
              <p className="mt-1 font-body text-body-sm text-on-surface-variant">Adjust plan tier for this user.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => changePlan('free')} className={buttonClass('secondary')}>Set Free</button>
                <button type="button" onClick={() => changePlan('paid')} className={buttonClass('primary')}>Set Paid</button>
              </div>
            </Card>

            <Card>
              <h2 className="font-title text-title-lg text-on-surface">Balance adjustment</h2>
              <form className="mt-4 flex flex-col gap-2" onSubmit={submitAdjustment}>
                <Field label="Amount (minor units)" hint="Positive credits, negative debits."><input value={adjust.amountMinor} onChange={(event) => setAdjust((value) => ({ ...value, amountMinor: event.target.value }))} className={inputClass()} type="number" step="1" required /></Field>
                <Field label="Reason"><input value={adjust.reason} onChange={(event) => setAdjust((value) => ({ ...value, reason: event.target.value }))} className={inputClass()} required /></Field>
                <button type="submit" className={buttonClass('primary', 'w-full')}>Apply adjustment</button>
              </form>
            </Card>

            <Card>
              <h2 className="font-title text-title-lg text-on-surface">Admin note</h2>
              <form className="mt-4 flex flex-col gap-2" onSubmit={submitNote}>
                <Field label="Note"><textarea value={note} onChange={(event) => setNote(event.target.value)} className={`${inputClass()} min-h-[96px]`} placeholder="Internal note about this user" /></Field>
                <button type="submit" className={buttonClass('secondary', 'w-full')}>Save note</button>
              </form>
              <div className="mt-4 flex flex-col gap-2">
                {(user.adminNotes || []).slice().reverse().slice(0, 6).map((item, index) => (
                  <div key={`${item.createdAt}-${index}`} className="rounded-lg bg-surface-container-low p-3">
                    <p className="font-body text-body-sm text-on-surface">{item.body}</p>
                    <p className="mt-1 font-body text-xs text-on-surface-variant">{new Date(item.createdAt).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <div className="flex items-start gap-2">
                <ShieldAlert className="mt-0.5 h-4 w-4 text-amber-600" aria-hidden="true" />
                <p className="font-body text-body-sm text-on-surface-variant">Balance adjustments and status changes are logged in the audit trail. Use disbursements and refunds for money-moving actions where possible.</p>
              </div>
            </Card>
          </div>
        </div>
      </Page>
    </AdminLayout>
  );
}