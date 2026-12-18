'use client';

import { FormEvent, useEffect, useState } from 'react';
import { Loader2, Star } from 'lucide-react';
import { clientApi } from '@/lib/api';
import { isRequired, isValidRating } from '@/lib/validations';
import type { Review } from '@/types';

export default function ReviewsClient({ initialReviews, productNames }: { initialReviews: Review[]; productNames: string[] }) {
  const [reviews, setReviews] = useState(initialReviews);
  const [form, setForm] = useState({ customer_name: '', product_name: productNames[0] || '', rating: 5, review: '' });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setReviews(initialReviews);
  }, [initialReviews]);

  async function reload() {
    try {
      setReviews(await clientApi.getReviews());
    } catch {
      setError('Review saved, but the list could not be refreshed.');
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!isRequired(form.customer_name, 2) || !isRequired(form.product_name, 2) || !isRequired(form.review, 5) || !isValidRating(form.rating)) {
      setError('Please complete every field and choose a rating from 1 to 5.');
      return;
    }
    setSubmitting(true);
    try {
      const result = await clientApi.addReview({ ...form, rating: Number(form.rating) });
      setMessage(`Thank you! Your review was saved as ${result.review_id}.`);
      setForm((current) => ({ ...current, customer_name: '', review: '' }));
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit your review.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <section className="bg-primary py-14 text-on-primary sm:py-16">
        <div className="mx-auto max-w-7xl px-gutter-md sm:px-gutter-lg">
          <span className="font-label text-label-lg uppercase tracking-[0.2em] text-primary-container">Verified Customer Voices</span>
          <h1 className="mt-2 font-headline text-display-md">What Our Customers Say</h1>
          <p className="mt-gutter-sm max-w-2xl font-body text-body-lg text-primary-container">
            Real stories from homes that have made our pickles part of their everyday meals.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-gutter-xl px-gutter-md py-section sm:px-gutter-lg lg:grid-cols-12">
        <section className="lg:col-span-7">
          <h2 className="mb-gutter-lg font-headline text-headline-md">Approved Reviews</h2>
          {reviews.length ? (
            <div id="approved-reviews" className="flex flex-col gap-gutter-md">
              {reviews.map((review, index) => (
                <article key={`${review.review_id}-${index}`} className="rounded-lg border border-outline-variant bg-surface p-gutter-lg">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <p className="font-headline text-title-md">{review.customer_name}</p>
                    <div className="flex gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star key={i} className={`h-4 w-4 ${i < Number(review.rating) ? 'fill-primary text-primary' : 'text-outline-variant'}`} aria-hidden="true" />
                      ))}
                    </div>
                  </div>
                  <p className="mt-1 font-label text-label-sm uppercase tracking-wider text-outline">{review.product_name}</p>
                  <p className="mt-gutter-sm font-body text-body-md leading-relaxed text-on-surface-variant">{review.review}</p>
                </article>
              ))}
            </div>
          ) : (
            <p className="font-body text-body-md text-on-surface-variant">No reviews have been published yet.</p>
          )}
        </section>

        <aside className="lg:col-span-5">
          <form onSubmit={submit} className="rounded-lg border border-outline-variant bg-surface-container-low p-gutter-lg lg:sticky lg:top-28">
            <h2 className="mb-gutter-md font-headline text-title-lg">Share Your Experience</h2>
            <div className="flex flex-col gap-gutter-md">
              <label>
                <span className="mb-1 block font-label text-label-md uppercase tracking-wider text-outline">Customer Name</span>
                <input value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} className="w-full rounded border border-outline-variant bg-surface px-4 py-2.5 font-body text-body-md" placeholder="Your name" />
              </label>
              <label>
                <span className="mb-1 block font-label text-label-md uppercase tracking-wider text-outline">Product</span>
                <select value={form.product_name} onChange={(e) => setForm({ ...form, product_name: e.target.value })} className="w-full rounded border border-outline-variant bg-surface px-4 py-2.5 font-body text-body-md">
                  {productNames.map((name) => <option key={name} value={name}>{name}</option>)}
                  <option value="Other">Other</option>
                </select>
              </label>
              <label>
                <span className="mb-1 block font-label text-label-md uppercase tracking-wider text-outline">Rating</span>
                <select value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} className="w-full rounded border border-outline-variant bg-surface px-4 py-2.5 font-body text-body-md">
                  {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} Star{rating > 1 ? 's' : ''}</option>)}
                </select>
              </label>
              <label>
                <span className="mb-1 block font-label text-label-md uppercase tracking-wider text-outline">Your Review</span>
                <textarea rows={5} value={form.review} onChange={(e) => setForm({ ...form, review: e.target.value })} className="w-full rounded border border-outline-variant bg-surface px-4 py-2.5 font-body text-body-md" placeholder="Tell us what you loved..." />
              </label>
            </div>
            {error && <p role="alert" className="mt-gutter-md font-body text-body-sm text-primary">{error}</p>}
            {message && <p role="status" className="mt-gutter-md font-body text-body-sm text-primary-deep">{message}</p>}
            <button type="submit" disabled={submitting} className="mt-gutter-lg flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-label text-label-lg text-on-primary hover:bg-primary-deep disabled:opacity-60">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />} Submit Review
            </button>
          </form>
        </aside>
      </div>
    </>
  );
}
