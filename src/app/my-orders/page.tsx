'use client';

import { FormEvent, useState } from 'react';
import { Loader2, PackageSearch, Search } from 'lucide-react';
import { clientApi } from '@/lib/api';
import { inr } from '@/lib/utils';
import { isRequired, isValidPhone } from '@/lib/validations';
import type { LookupOrderResult } from '@/types';

export default function MyOrdersPage() {
  const [orderId, setOrderId] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState<LookupOrderResult[] | null>(null);

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setResults(null);
    if (!isRequired(orderId, 3) || !isValidPhone(phone)) {
      setError('Enter a valid Order ID and the 10-digit mobile number used at checkout.');
      return;
    }
    setLoading(true);
    try {
      setResults(await clientApi.lookupOrder({ order_id: orderId, phone }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to look up your order.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <section className="bg-primary py-14 text-on-primary sm:py-16">
        <div className="mx-auto max-w-7xl px-gutter-md sm:px-gutter-lg">
          <span className="font-label text-label-lg uppercase tracking-[0.2em] text-primary-container">No Account Needed</span>
          <h1 className="mt-2 font-headline text-display-md">Track Your Order</h1>
          <p className="mt-gutter-sm max-w-2xl font-body text-body-lg text-primary-container">
            Enter your Order ID and the mobile number you used at checkout to see your saved order records.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-gutter-md py-section sm:px-gutter-lg">
        <form onSubmit={search} className="rounded-lg border border-outline-variant bg-surface-container-low p-gutter-lg">
          <div className="grid gap-gutter-md sm:grid-cols-2">
            <label>
              <span className="mb-1 block font-label text-label-md uppercase tracking-wider text-outline">Order ID</span>
              <input id="track-id" value={orderId} onChange={(event) => setOrderId(event.target.value)} className="w-full rounded border border-outline-variant bg-surface px-4 py-2.5 font-body text-body-md" placeholder="e.g. ORD-0006" />
            </label>
            <label>
              <span className="mb-1 block font-label text-label-md uppercase tracking-wider text-outline">Customer Mobile</span>
              <input id="track-mobile" inputMode="numeric" maxLength={10} value={phone} onChange={(event) => setPhone(event.target.value.replace(/\D/g, ''))} className="w-full rounded border border-outline-variant bg-surface px-4 py-2.5 font-body text-body-md" placeholder="10-digit mobile number" />
            </label>
          </div>
          <button type="submit" disabled={loading} className="mt-gutter-lg inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 font-label text-label-lg text-on-primary hover:bg-primary-deep disabled:opacity-60">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Search className="h-4 w-4" aria-hidden="true" />}
            {loading ? 'Searching…' : 'Track Order'}
          </button>
          {error && <p role="alert" className="mt-gutter-md font-body text-body-md text-primary">{error}</p>}
        </form>

        {results && (
          <div className="mt-gutter-xl">
            <h2 className="mb-gutter-md font-headline text-title-lg">Order Records</h2>
            {results.length ? (
              <div className="flex flex-col gap-gutter-md">
                {results.map((order, index) => (
                  <article key={`${order.order_id}-${index}`} className="rounded-lg border border-outline-variant bg-surface p-gutter-lg">
                    <div className="flex flex-wrap items-start justify-between gap-gutter-md">
                      <div>
                        <p className="font-label text-label-sm uppercase tracking-wider text-outline">Order ID</p>
                        <p className="font-headline text-title-lg text-primary">{order.order_id}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-label text-label-sm uppercase tracking-wider text-outline">Date</p>
                        <p className="font-body text-body-md">{order.date}</p>
                      </div>
                    </div>
                    <div className="mt-gutter-md grid gap-gutter-md border-t border-outline-variant pt-gutter-md sm:grid-cols-2">
                      <div>
                        <p className="font-label text-label-sm uppercase tracking-wider text-outline">Product</p>
                        <p className="font-body text-body-md">{order.product_name}</p>
                      </div>
                      <div>
                        <p className="font-label text-label-sm uppercase tracking-wider text-outline">Weight</p>
                        <p className="font-body text-body-md">{order.weight}</p>
                      </div>
                      <div>
                        <p className="font-label text-label-sm uppercase tracking-wider text-outline">Customer</p>
                        <p className="font-body text-body-md">{order.customer_name} · {order.phone}</p>
                      </div>
                      <div>
                        <p className="font-label text-label-sm uppercase tracking-wider text-outline">Total</p>
                        <p className="font-headline text-title-md text-primary">{inr(Number(order.total) || 0)}</p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-outline-variant bg-surface-container-low py-14 text-center">
                <PackageSearch className="mx-auto mb-gutter-sm h-10 w-10 text-outline" aria-hidden="true" />
                <p className="font-body text-body-md text-on-surface-variant">No matching order records were found.</p>
              </div>
            )}
            <p className="mt-gutter-md font-body text-body-sm text-outline">
              Only the fields stored by the current backend are shown. No delivery status is available from this API.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
