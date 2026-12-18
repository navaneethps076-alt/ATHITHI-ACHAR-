'use client';

import { useState } from 'react';
import type { Review } from '@/types';
import { AdminFilterPill, AdminNotice } from '@/components/admin/AdminUI';

type ReviewFilter = 'All' | '5 Star' | '4 Star' | '3 & Below';

function stars(rating: number): string {
  const safeRating = Math.max(0, Math.min(5, Number(rating) || 0));
  return '★'.repeat(Math.round(safeRating)) + '☆'.repeat(5 - Math.round(safeRating));
}

export default function ReviewsManager({ reviews }: { reviews: Review[] }) {
  const [filter, setFilter] = useState<ReviewFilter>('All');

  const filtered = reviews.filter((review) => {
    const rating = Number(review.rating) || 0;
    if (filter === '5 Star') return rating === 5;
    if (filter === '4 Star') return rating === 4;
    if (filter === '3 & Below') return rating > 0 && rating <= 3;
    return true;
  });

  return (
    <div className="flex flex-col gap-gutter-lg">
      <AdminNotice>
        Reviews are read from the live backend. Approval, rejection and deletion are not supported by the current Apps Script service.
      </AdminNotice>

      <div className="flex flex-wrap gap-2">
        {(['All', '5 Star', '4 Star', '3 & Below'] as ReviewFilter[]).map((item) => (
          <AdminFilterPill key={item} active={filter === item} onClick={() => setFilter(item)}>
            {item}
          </AdminFilterPill>
        ))}
      </div>

      <div className="flex flex-col gap-gutter-md">
        {filtered.map((review, index) => (
          <div key={`${review.review_id}-${index}`} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-outline-variant bg-surface p-gutter-lg">
            <div className="max-w-2xl">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <span className="font-title text-title-md text-on-surface">{review.customer_name}</span>
                <span className="font-label text-label-sm text-primary">• {review.product_name}</span>
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-label text-label-sm text-primary">
                  {review.review_id}
                </span>
              </div>
              <p className="mb-1 font-label text-label-lg text-primary">{stars(review.rating)}</p>
              <p className="font-body text-body-md text-on-surface-variant">{review.review}</p>
            </div>
            <span className="rounded-full bg-brand-black px-4 py-1.5 font-label text-label-sm text-on-brand-black">Received</span>
          </div>
        ))}
        {!filtered.length && (
          <div className="rounded-xl border border-outline-variant bg-surface p-gutter-xl text-center font-body text-body-md text-on-surface-variant">
            No reviews match this filter.
          </div>
        )}
      </div>
    </div>
  );
}
