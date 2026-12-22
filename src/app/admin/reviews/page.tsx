import { MessageSquare, Star, TrendingUp } from 'lucide-react';
import ReviewsManager from '@/components/admin/ReviewsManager';
import { AdminNotice, AdminPageHeader, AdminStatCard } from '@/components/admin/AdminUI';
import { requireAdmin } from '@/lib/admin-auth';
import { loadAdminSnapshot } from '@/lib/admin-data';

export const dynamic = 'force-dynamic';

export default async function AdminReviewsPage() {
  await requireAdmin();
  const snapshot = await loadAdminSnapshot();
  const ratings = snapshot.reviews.map((review) => Number(review.rating) || 0).filter((rating) => rating > 0);
  const average = ratings.length ? (ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(1) : '—';

  return (
    <div className="flex flex-col gap-gutter-lg">
      <AdminPageHeader
        eyebrow="Customer Feedback"
        title="Review Moderation"
        description="Read customer feedback recorded through the storefront."
      />

      {snapshot.errors.length > 0 && <AdminNotice>{snapshot.errors.join(' ')}</AdminNotice>}

      <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
        <AdminStatCard label="Reviews Received" value={snapshot.reviews.length} icon={MessageSquare} emphasized />
        <AdminStatCard label="Average Rating" value={average} icon={TrendingUp} />
        <AdminStatCard label="5-Star Reviews" value={ratings.filter((rating) => rating === 5).length} icon={Star} />
      </div>

      <ReviewsManager reviews={snapshot.reviews} />
    </div>
  );
}
