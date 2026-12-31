import { useEffect, useMemo, useState } from 'react';
import { MessageCircle, Star, ThumbsUp } from 'lucide-react';
import { useAuth } from '../../auth/AuthContext';
import { addReviewComment, createReview, listProductReviews, markReviewHelpful } from '../../lib/reviewsApi';

function Stars({ value = 0, size = 'h-4 w-4' }) {
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1,2,3,4,5].map((n) => (
        <Star key={n} className={`${size} ${n <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'text-outline-variant'}`} aria-hidden="true" />
      ))}
    </div>
  );
}

function timeAgo(value) {
  try { return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); } catch { return ''; }
}

export default function ProductReviews({ productId, storeHandle }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({ average: 0, count: 0, breakdown: {1:0,2:0,3:0,4:0,5:0} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ rating: 5, title: '', body: '' });
  const [notice, setNotice] = useState('');
  const [replyFor, setReplyFor] = useState(null);
  const [replyText, setReplyText] = useState('');

  const load = async () => {
    if (!productId) return;
    setLoading(true);
    setError('');
    const r = await listProductReviews(productId);
    if (!r.ok) { setError(r.error || 'Could not load reviews.'); setLoading(false); return; }
    setItems(r.data?.items || r.items || []);
    setSummary(r.data?.summary || r.summary || { average: 0, count: 0, breakdown: {1:0,2:0,3:0,4:0,5:0} });
    setLoading(false);
  };

  useEffect(() => { load(); }, [productId]);

  const canReplyAsStoreOwner = !!user && !!storeHandle && user.handle === storeHandle;

  const submit = async (e) => {
    e.preventDefault();
    if (!user) { setNotice('Sign in to leave a review.'); return; }
    if (!form.body.trim()) return;
    setBusy(true); setNotice(''); setError('');
    const r = await createReview(productId, { rating: Number(form.rating), title: form.title.trim(), body: form.body.trim() });
    setBusy(false);
    if (!r.ok) { setError(r.error || 'Could not submit review.'); return; }
    setForm({ rating: 5, title: '', body: '' });
    setNotice('Review posted.');
    await load();
  };

  const onHelpful = async (id) => {
    if (!user) { setNotice('Sign in to mark a review as helpful.'); return; }
    const r = await markReviewHelpful(id);
    if (r.ok) await load();
  };

  const submitReply = async (reviewId) => {
    if (!replyText.trim()) return;
    const r = await addReviewComment(reviewId, { body: replyText.trim() });
    if (!r.ok) { setError(r.error || 'Could not post reply.'); return; }
    setReplyText(''); setReplyFor(null);
    await load();
  };

  const dist = useMemo(() => [5,4,3,2,1].map((n) => ({ n, count: summary.breakdown?.[n] || 0, pct: summary.count ? Math.round(((summary.breakdown?.[n] || 0) / summary.count) * 100) : 0 })), [summary]);

  return (
    <section className="mt-10 rounded-[28px] border border-outline-variant/70 bg-surface-container-lowest p-6 sm:p-8 shadow-sm">
      <div className="flex flex-col gap-2 mb-6">
        <p className="font-label text-label-md text-primary uppercase tracking-wide">Reviews</p>
        <h2 className="font-display text-headline-md text-on-surface tracking-tight">Customer feedback</h2>
        <p className="font-body text-body-sm text-on-surface-variant">Honest reviews from people who bought this product.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 rounded-2xl border border-outline-variant/60 bg-surface-container-low/30 p-5">
          <div className="flex items-end gap-3">
            <p className="font-display text-[44px] leading-none text-on-surface">{Number(summary.average || 0).toFixed(1)}</p>
            <div className="pb-1">
              <Stars value={summary.average || 0} />
              <p className="font-body text-body-sm text-on-surface-variant mt-1">{summary.count} review{summary.count === 1 ? '' : 's'}</p>
            </div>
          </div>
          <div className="mt-5 flex flex-col gap-2">
            {dist.map((d) => (
              <div key={d.n} className="flex items-center gap-3">
                <span className="w-8 font-label text-label-sm text-on-surface-variant">{d.n}★</span>
                <div className="flex-1 h-2 rounded-full bg-surface-container-high overflow-hidden"><div className="h-full rounded-full bg-amber-400" style={{ width: `${d.pct}%` }} /></div>
                <span className="w-8 text-right font-body text-label-sm text-on-surface-variant">{d.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8 flex flex-col gap-5">
          <form onSubmit={submit} className="rounded-2xl border border-outline-variant/60 bg-surface-container-low/20 p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <p className="font-title text-title-md text-on-surface">Write a review</p>
              {!user ? <span className="font-body text-label-sm text-on-surface-variant">Sign in to post</span> : null}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-label text-label-sm text-on-surface-variant mr-1">Rating</span>
              {[1,2,3,4,5].map((n) => (
                <button key={n} type="button" onClick={() => setForm((f) => ({ ...f, rating: n }))} aria-label={`Rate ${n} stars`} className="p-0.5">
                  <Star className={`h-5 w-5 ${n <= form.rating ? 'fill-amber-400 text-amber-400' : 'text-outline-variant'}`} />
                </button>
              ))}
            </div>
            <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} maxLength={160} placeholder="Review title (optional)" className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 font-body text-body-sm text-on-surface outline-none focus:border-primary/40" />
            <textarea value={form.body} onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))} required minLength={3} maxLength={5000} rows={4} placeholder="Share your experience with this product..." className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 font-body text-body-sm text-on-surface outline-none focus:border-primary/40 resize-y" />
            {error ? <p className="font-body text-body-sm text-error">{error}</p> : null}
            {notice ? <p className="font-body text-body-sm text-primary">{notice}</p> : null}
            <div className="flex justify-end">
              <button type="submit" disabled={busy} className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-5 py-2.5 font-label text-label-md hover:bg-primary-container disabled:opacity-60">{busy ? 'Posting...' : 'Post review'}</button>
            </div>
          </form>

          <div className="flex flex-col gap-4">
            {loading ? <p className="font-body text-body-sm text-on-surface-variant">Loading reviews...</p> : null}
            {!loading && items.length === 0 ? <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-low/20 px-5 py-8 text-center"><p className="font-title text-title-md text-on-surface">No reviews yet</p><p className="font-body text-body-sm text-on-surface-variant mt-1">Be the first to share your experience.</p></div> : null}
            {items.map((r) => (
              <article key={r._id} className="rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-title text-title-md text-on-surface">{r.authorName || 'Customer'}</p>
                      {r.isVerifiedPurchase ? <span className="inline-flex items-center rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 font-label text-[11px]">Verified purchase</span> : null}
                    </div>
                    <div className="mt-1 flex items-center gap-2"><Stars value={r.rating} /><span className="font-body text-label-sm text-on-surface-variant">{timeAgo(r.createdAt)}</span></div>
                  </div>
                </div>
                {r.title ? <p className="mt-3 font-title text-title-sm text-on-surface">{r.title}</p> : null}
                <p className="mt-2 font-body text-body-sm text-on-surface-variant whitespace-pre-line leading-6">{r.body}</p>
                <div className="mt-4 flex items-center gap-3">
                  <button type="button" onClick={() => onHelpful(r._id)} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant/70 px-3 py-1.5 font-label text-label-sm text-on-surface-variant hover:bg-surface-container-low"><ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />Helpful ({r.helpfulCount || 0})</button>
                  {(canReplyAsStoreOwner || (user && user.name === r.authorName)) ? <button type="button" onClick={() => { setReplyFor(replyFor === r._id ? null : r._id); setReplyText(''); }} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-label text-label-sm text-on-surface-variant hover:bg-surface-container-low"><MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />Reply</button> : null}
                </div>

                {(r.comments || []).length ? (
                  <div className="mt-4 pl-4 border-l-2 border-outline-variant/60 flex flex-col gap-3">
                    {r.comments.map((c) => (
                      <div key={c._id} className="rounded-xl bg-surface-container-low/40 px-4 py-3">
                        <div className="flex items-center gap-2"><p className="font-title text-label-md text-on-surface">{c.authorName || 'Store'}</p><span className="font-body text-[11px] text-on-surface-variant">{timeAgo(c.createdAt)}</span></div>
                        <p className="mt-1 font-body text-body-sm text-on-surface-variant whitespace-pre-line">{c.body}</p>
                      </div>
                    ))}
                  </div>
                ) : null}

                {replyFor === r._id ? (
                  <div className="mt-4 flex flex-col gap-2">
                    <textarea value={replyText} onChange={(e) => setReplyText(e.target.value)} rows={3} placeholder="Write a reply..." className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 font-body text-body-sm text-on-surface outline-none focus:border-primary/40 resize-y" />
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => { setReplyFor(null); setReplyText(''); }} className="rounded-full px-4 py-2 font-label text-label-sm text-on-surface-variant hover:bg-surface-container-low">Cancel</button>
                      <button type="button" onClick={() => submitReply(r._id)} className="rounded-full bg-primary text-on-primary px-4 py-2 font-label text-label-sm hover:bg-primary-container">Post reply</button>
                    </div>
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
