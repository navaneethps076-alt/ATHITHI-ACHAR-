'use client';

import Link from 'next/link';
import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { DELIVERY_CHARGE, FREE_DELIVERY_THRESHOLD, inr } from '@/lib/utils';

export default function CartPage() {
  const { items, hydrated, count, subtotal, delivery, grandTotal, removeItem, updateQuantity } = useCart();

  if (!hydrated) return <div className="mx-auto max-w-7xl px-gutter-md py-20 text-center font-body text-body-md text-outline">Loading your cart...</div>;

  if (!items.length) {
    return (
      <div className="mx-auto max-w-7xl px-gutter-md py-20 text-center sm:px-gutter-lg">
        <div className="mx-auto mb-gutter-lg flex h-24 w-24 items-center justify-center rounded-full bg-primary-container">
          <ShoppingCart className="h-10 w-10 text-primary" aria-hidden="true" />
        </div>
        <h1 className="font-headline text-headline-lg text-brand-black">Your Jar Bag is Empty</h1>
        <p className="mx-auto mt-gutter-sm max-w-md font-body text-body-lg text-on-surface-variant">
          Looks like you haven’t added any of our homemade pickles yet.
        </p>
        <Link href="/shop" className="mt-gutter-lg inline-block rounded-full bg-primary px-8 py-3.5 font-label text-label-lg text-on-primary hover:bg-primary-deep">
          Explore Our Pickles
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-gutter-md py-gutter-xl sm:px-gutter-lg">
      <h1 className="mb-gutter-xl font-headline text-headline-lg text-brand-black">Your Shopping Cart</h1>
      <div id="cart-layout" className="grid grid-cols-1 gap-gutter-xl items-start lg:grid-cols-12">
        <div id="cart-items-list" className="flex flex-col gap-gutter-md lg:col-span-8">
          {items.map((item) => (
            <article key={`${item.id}-${item.weight}`} className="flex flex-col gap-gutter-md rounded-lg border border-outline-variant bg-surface p-gutter-md sm:flex-row sm:items-center">
              <div className="h-28 w-full shrink-0 overflow-hidden rounded bg-surface-container-low sm:h-24 sm:w-24">
                <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/product?id=${encodeURIComponent(item.id)}`} className="font-headline text-title-md hover:text-primary">{item.name}</Link>
                <p className="mt-1 font-label text-label-md uppercase tracking-wider text-outline">{item.weight} · {inr(item.price)} each</p>
                <button
                  type="button"
                  onClick={() => removeItem(item.id, item.weight)}
                  className="mt-gutter-sm inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Remove
                </button>
              </div>
              <div className="flex items-center justify-between gap-gutter-md">
                <div className="flex items-center rounded border border-outline-variant">
                  <button type="button" onClick={() => updateQuantity(item.id, item.weight, item.qty - 1)} aria-label="Decrease quantity" className="flex h-9 w-9 items-center justify-center hover:bg-surface-container-low">
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center font-label text-label-lg tabular-nums">{item.qty}</span>
                  <button type="button" onClick={() => updateQuantity(item.id, item.weight, item.qty + 1)} aria-label="Increase quantity" className="flex h-9 w-9 items-center justify-center hover:bg-surface-container-low">
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <span className="font-headline text-title-lg text-primary">{inr(item.price * item.qty)}</span>
              </div>
            </article>
          ))}
        </div>

        <aside className="lg:col-span-4 lg:sticky lg:top-28">
          <div className="rounded-lg border border-outline-variant bg-surface-container-low p-gutter-lg">
            <h2 className="mb-gutter-md font-headline text-title-lg">Order Summary</h2>
            <div className="flex flex-col gap-gutter-sm font-body text-body-md">
              <div className="flex justify-between"><span>Items ({count})</span><span>{inr(subtotal)}</span></div>
              <div className="flex justify-between"><span>Delivery Charge</span><span>{delivery === 0 ? 'FREE' : inr(DELIVERY_CHARGE)}</span></div>
              <p className="font-label text-label-sm text-outline">Free delivery on orders above {inr(FREE_DELIVERY_THRESHOLD)}</p>
              <div className="mt-gutter-sm flex justify-between border-t border-outline-variant pt-gutter-md font-headline text-title-lg">
                <span>Grand Total</span><span className="text-primary">{inr(grandTotal)}</span>
              </div>
            </div>
            <Link href="/checkout" className="mt-gutter-lg block w-full rounded-full bg-primary px-6 py-3.5 text-center font-label text-label-lg text-on-primary hover:bg-primary-deep">
              Proceed to Checkout
            </Link>
            <Link href="/shop" className="mt-gutter-sm block w-full rounded-full border border-outline px-6 py-3.5 text-center font-label text-label-lg text-on-surface hover:bg-surface">
              Continue Shopping
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
