import { useCallback, useEffect, useState } from 'react';
import { MessageSquareWarning, RefreshCw } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import TopBar from '../../components/admin/TopBar';
import { Badge, Card, EmptyState, ErrorState, Loading, Page, buttonClass, inputClass } from '../../components/admin/ui';
import { getReviews, updateReview, updateReviewComment } from '../../lib/adminApi';

export default function AdminReviews() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getReviews({ status, q, page: meta.page, limit: 20 });
      setItems(result.items);
      setMeta({ page: result.page, pages: result.pages, total: result.total });
    } catch (err) {
      setError(err.message || 'Could not load reviews.');
    } finally {
      setLoading(false);
    }
  }, [status, q, meta.page]);

  useEffect(() => { load(); }, [load]);

  async function toggleReview(review) {
    try {
      await updateReview(review._id, { isApproved: !review.isApproved, moderationNote: review.isApproved ? 'Hidden by admin' : 'Approved by admin' });
      setNotice(`Review ${review.isApproved ? 'hidden' : 'approved'}.`);
      await load();
    } catch (err) {
      setNotice(err.message || 'Could not update review.');
    }
  }

  async function toggleComment(review, comment) {
    try {
      await updateReviewComment(review._id, comment._id, { isApproved: !comment.isApproved });
      setNotice(`Comment ${comment.isApproved ? 'hidden' : 'approved'}.`);
      await load();
    } catch (err) {
      setNotice(err.message || 'Could not update comment.');
    }
  }

  return (
    <AdminLayout>
      <TopBar />
      <Page
        title="Reviews & comments"
        subtitle="Moderate user reviews and comments, and hide abusive or low-quality content."
        actions={
          <button type="button" onClick={load} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-3 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Refresh
          </button>
        }
      >
        <Card className="">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <input value={q} onChange={(event) => setQ(event.target.value)} className={`${inputClass(' max-w-[320px]')}`} placeholder="Search reviews..." />
              <select value={status} onChange={(event) => { setStatus(event.target.value); setMeta((value) => ({ ...value, page: 1 })); }} className={inputClass(' w-36')}>
                <option value="">All reviews</option>
                <option value="visible">Visible</option>
                <option value="hidden">Hidden</option>
              </select>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">{meta.total.toLocaleString()} review{meta.total === 1 ? '' : 's'}</p>
          </div>
        </Card>

        {notice ? <p className=" font-body text-body-sm text-on-surface-variant">{notice}</p> : null}

        {loading ? <Loading label="Loading reviews..." /> : error ? <ErrorState message={error} onRetry={load} /> : items.length ? (
          <div className="flex flex-col gap-5 lg:gap-6">
            {items.map((review) => (
              <Card key={review._id}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-title text-title-lg text-on-surface">{review.title || `${review.rating}/5 review`}</p>
                      <Badge tone={review.isApproved ? 'good' : 'danger'}>{review.isApproved ? 'Visible' : 'Hidden'}</Badge>
                      <Badge tone="neutral">{review.rating}/5</Badge>
                    </div>
                    <p className="mt-1 font-body text-body-sm text-on-surface-variant">
                      {review.user?.name || review.user?.email || review.authorName || 'Unknown user'} · @{review.user?.handle || 'user'} · {new Date(review.createdAt).toLocaleString()}
                    </p>
                    <p className="mt-2 font-body text-body-sm text-on-surface">{review.body}</p>
                  </div>
                  <button type="button" onClick={() => toggleReview(review)} className={buttonClass(review.isApproved ? 'danger' : 'primary')}>
                    {review.isApproved ? 'Hide review' : 'Approve review'}
                  </button>
                </div>

                <div className="mt-4 border-t border-outline-variant pt-gutter-md">
                  <div className="mb-gutter-sm flex items-center gap-2">
                    <MessageSquareWarning className="h-4 w-4 text-on-surface-variant" aria-hidden="true" />
                    <p className="font-label text-label-sm text-on-surface">Comments</p>
                  </div>
                  {review.comments?.length ? (
                    <div className="flex flex-col gap-2">
                      {review.comments.map((comment) => (
                        <div key={comment._id} className="flex flex-col gap-2 rounded-lg bg-surface-container-low p-3 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <p className="font-body text-body-sm text-on-surface">{comment.body}</p>
                            <p className="mt-1 font-body text-xs text-on-surface-variant">{comment.authorName || 'User'} · {new Date(comment.createdAt).toLocaleString()}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge tone={comment.isApproved ? 'good' : 'danger'}>{comment.isApproved ? 'Visible' : 'Hidden'}</Badge>
                            <button type="button" onClick={() => toggleComment(review, comment)} className={buttonClass('secondary')}>
                              {comment.isApproved ? 'Hide' : 'Approve'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : <p className="font-body text-body-sm text-on-surface-variant">No comments on this review.</p>}
                </div>
              </Card>
            ))}
          </div>
        ) : <EmptyState title="No reviews found" body="Reviews and comments from users will appear here for moderation." />}

        <div className="mt-4 flex items-center justify-between">
          <p className="font-body text-body-sm text-on-surface-variant">Page {meta.page} of {Math.max(meta.pages, 1)}</p>
          <div className="flex items-center gap-2">
            <button type="button" disabled={meta.page <= 1} onClick={() => setMeta((value) => ({ ...value, page: value.page - 1 }))} className={buttonClass('secondary')}>Previous</button>
            <button type="button" disabled={meta.page >= meta.pages} onClick={() => setMeta((value) => ({ ...value, page: value.page + 1 }))} className={buttonClass('secondary')}>Next</button>
          </div>
        </div>
      </Page>
    </AdminLayout>
  );
}