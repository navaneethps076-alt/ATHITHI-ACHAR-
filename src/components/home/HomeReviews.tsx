'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronRight, Gift, Star } from 'lucide-react';
import type { Review } from '@/types';

const FALLBACK_REVIEW: Review = {
  review_id: 'stitch-default',
  customer_name: 'Anjali Menon',
  product_name: 'Mango Pickle',
  rating: 5,
  review: 'Athithi Achar is simply amazing! The taste reminds me of home. Highly recommended!',
};

export default function HomeReviews({ reviews }: { reviews: Review[] }) {
  const [index, setIndex] = useState(0);
  const list = reviews.length ? reviews : [FALLBACK_REVIEW];
  const review = list[index % list.length];
  const rating = Number(review.rating) || 5;
  const text = String(review.review || '').replace(/^["“”']|["“”']$/g, '');

  return (
    <section className="bg-surface py-section text-on-surface">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-gutter-xl px-gutter-md sm:px-gutter-lg lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between gap-gutter-lg lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
              What Our <span className="text-primary">Customers</span> Say
            </h2>
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => setIndex((current) => (current - 1 + list.length) % list.length)}
                aria-label="Previous review"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant text-on-surface transition-colors duration-state-change hover:bg-surface-container-low"
              >
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIndex((current) => (current + 1) % list.length)}
                aria-label="Next review"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant text-on-surface transition-colors duration-state-change hover:bg-surface-container-low"
              >
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <article className="flex flex-col items-center gap-gutter-lg rounded-xl border border-outline-variant bg-surface-container-low p-gutter-xl sm:flex-row">
            <img src="/images/customer-anjali.png" alt="Customer portrait" className="h-24 w-24 shrink-0 rounded-full border-2 border-primary object-cover" />
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center gap-1 text-primary" aria-label={`${rating} out of 5 stars`}>
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} className={`h-5 w-5 ${i < rating ? 'fill-primary text-primary' : 'text-outline-variant'}`} aria-hidden="true" />
                ))}
              </div>
              <p className="text-pretty font-body text-body-lg text-on-surface">“{text}”</p>
              <p className="font-title text-title-md text-primary">— {review.customer_name}</p>
            </div>
          </article>

          <div className="flex items-center justify-between">
            <Link href="/reviews" className="inline-flex items-center gap-1 font-label text-label-lg text-primary hover:underline">
              Read all customer reviews <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="relative flex flex-col items-start justify-center gap-gutter-lg overflow-hidden rounded-xl bg-primary p-gutter-xl text-on-primary shadow-md lg:col-span-5">
          <Gift className="pointer-events-none absolute bottom-6 right-6 h-16 w-16 select-none text-on-primary/20" aria-hidden="true" />
          <h2 className="relative z-10 text-balance font-headline text-headline-lg-mobile text-on-primary lg:text-headline-lg">
            Bring Home the True Taste of Kerala.
          </h2>
          <p className="relative z-10 font-body text-body-md text-on-primary/90">
            Explore all 11 authentic homemade pickles crafted in small batches and delivered fresh across India.
          </p>
          <Link
            href="/shop"
            className="relative z-10 inline-flex items-center gap-gutter-sm rounded-full bg-surface px-7 py-3 text-primary shadow-sm transition-colors duration-state-change hover:bg-surface-container-low"
          >
            <span className="font-label text-label-lg">Shop Now</span>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
