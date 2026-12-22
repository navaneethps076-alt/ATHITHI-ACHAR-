'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { clientApi } from '@/lib/api';
import { inr } from '@/lib/utils';
import { buildOrderWhatsAppUrl } from '@/lib/whatsapp-order';
import { isRequired, isValidPhone, isValidPin } from '@/lib/validations';
import type { CartItem, OrderConfirmation } from '@/types';

export default function CheckoutClient() {
  const { items, hydrated, subtotal, delivery, grandTotal, removeMany } = useCart();
  const [form, setForm] = useState({
    customer_name: '',
    phone: '',
    delivery_address: '',
    district: '',
    state: '',
    pin_code: '',
    payment_method: 'Cash on Delivery',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);
  const [whatsAppUrl, setWhatsAppUrl] = useState('');
  const [whatsAppOpened, setWhatsAppOpened] = useState(false);

  function openWhatsApp(url: string) {
    const popup = window.open(url, '_blank', 'noopener,noreferrer');
    setWhatsAppOpened(Boolean(popup));
  }

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || confirmation) return;
    setError('');

    if (
      !isRequired(form.customer_name, 2) ||
      !isValidPhone(form.phone) ||
      !isRequired(form.delivery_address, 5) ||
      !isRequired(form.district, 2) ||
      !isRequired(form.state, 2) ||
      !isValidPin(form.pin_code) ||
      !items.length
    ) {
      setError('Please check your delivery details and cart before placing the order.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await clientApi.placeOrder({
        items: items.map((item) => ({ id: item.id, name: item.name, weight: item.weight, price: item.price, qty: item.qty })),
        ...form,
      });
      const confirmed = result.failed.length
        ? items.filter((item) => !result.failed.includes(`${item.name} (${item.weight})`))
        : items;
      const confirmedSubtotal = confirmed.reduce((sum, item) => sum + item.price * item.qty, 0);
      const confirmedDelivery = confirmedSubtotal >= 999 ? 0 : 60;
      const url = buildOrderWhatsAppUrl({
        orderIds: result.order_ids,
        orderDate: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
        customerName: form.customer_name,
        phone: form.phone,
        deliveryAddress: form.delivery_address,
        district: form.district,
        state: form.state,
        pinCode: form.pin_code,
        items: confirmed.map((item) => ({ name: item.name, weight: item.weight, price: item.price, qty: item.qty })),
        subtotal: confirmedSubtotal,
        delivery: confirmedDelivery,
        grandTotal: result.total,
        paymentMethod: form.payment_method,
      });
      setWhatsAppUrl(url);
      setConfirmation(result);
      if (confirmed.length) removeMany(confirmed.map((item) => ({ id: item.id, weight: item.weight })));
      openWhatsApp(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to place your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (!hydrated) return <div className="mx-auto max-w-7xl px-gutter-md py-20 text-center font-body text-body-md text-outline">Loading checkout...</div>;

  if (confirmation) {
    return (
      <div className="mx-auto max-w-3xl px-gutter-md py-section sm:px-gutter-lg">
        <div className="rounded-xl border border-primary bg-primary-container p-gutter-xl text-center">
          <CheckCircle2 className="mx-auto mb-gutter-md h-14 w-14 text-primary" aria-hidden="true" />
          <h1 className="font-headline text-headline-lg text-primary-deep">Order Confirmed!</h1>
          <p className="mt-gutter-sm font-body text-body-lg text-on-surface-variant">
            Thank you, {form.customer_name}. We’re preparing your pickles with care.
          </p>
          <div className="mx-auto mt-gutter-lg max-w-md rounded border border-outline-variant bg-surface p-gutter-md text-left">
            <p className="font-label text-label-md text-outline">Order ID{confirmation.order_ids.length > 1 ? 's' : ''}</p>
            <ul className="mt-1 flex flex-wrap gap-2">
              {confirmation.order_ids.map((id) => <li key={id} className="rounded bg-primary px-3 py-1 font-label text-label-md text-on-primary">{id}</li>)}
            </ul>
            <p className="mt-gutter-md font-headline text-title-lg">Total: {inr(confirmation.total)}</p>
          </div>
          {confirmation.failed.length > 0 && (
            <p className="mt-gutter-md font-body text-body-md text-primary-deep">
              Some items could not be saved: {confirmation.failed.join(', ')}. They remain in your cart — please try again.
            </p>
          )}
          <p className="mt-gutter-md font-body text-body-sm text-outline">{confirmation.note}</p>
          {!whatsAppOpened && whatsAppUrl && (
            <p className="mt-gutter-md font-body text-body-sm text-on-surface-variant">
              If WhatsApp did not open, use the button below to send your order details.
            </p>
          )}
          <div className="mt-gutter-lg flex flex-wrap justify-center gap-gutter-sm">
            {whatsAppUrl && (
              <button
                type="button"
                onClick={() => openWhatsApp(whatsAppUrl)}
                className="rounded-full bg-primary px-6 py-3 font-label text-label-lg text-on-primary hover:bg-primary-deep"
              >
                Send Order via WhatsApp
              </button>
            )}
            <Link href="/my-orders" className="rounded-full border border-outline px-6 py-3 font-label text-label-lg text-on-surface hover:bg-surface">Track Your Order</Link>
            <Link href="/shop" className="rounded-full border border-outline px-6 py-3 font-label text-label-lg text-on-surface hover:bg-surface">Continue Shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-gutter-md py-gutter-xl sm:px-gutter-lg">
      <h1 className="mb-gutter-xl font-headline text-headline-lg text-brand-black">Checkout</h1>
      <form onSubmit={submit} className="grid grid-cols-1 gap-gutter-xl items-start lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-lg lg:col-span-7">
          <section className="rounded-lg border border-outline-variant bg-surface p-gutter-lg">
            <h2 className="mb-gutter-md font-headline text-title-lg">Customer & Delivery Details</h2>
            <div className="grid gap-gutter-md sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="mb-1 block font-label text-label-md uppercase tracking-wider text-outline">Customer Name</span>
                <input id="co-name" value={form.customer_name} onChange={(e) => update('customer_name', e.target.value)} className="w-full rounded border border-outline-variant px-4 py-2.5 font-body text-body-md" placeholder="Your full name" />
              </label>
              <label>
                <span className="mb-1 block font-label text-label-md uppercase tracking-wider text-outline">Phone Number</span>
                <input id="co-mobile" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} value={form.phone} onChange={(e) => update('phone', e.target.value.replace(/\D/g, ''))} className="w-full rounded border border-outline-variant px-4 py-2.5 font-body text-body-md" placeholder="10-digit mobile number" />
              </label>
              <label>
                <span className="mb-1 block font-label text-label-md uppercase tracking-wider text-outline">PIN Code</span>
                <input inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={form.pin_code} onChange={(e) => update('pin_code', e.target.value.replace(/\D/g, ''))} className="w-full rounded border border-outline-variant px-4 py-2.5 font-body text-body-md" placeholder="6-digit PIN" />
              </label>
              <label className="sm:col-span-2">
                <span className="mb-1 block font-label text-label-md uppercase tracking-wider text-outline">Delivery Address</span>
                <textarea value={form.delivery_address} onChange={(e) => update('delivery_address', e.target.value)} rows={3} className="w-full rounded border border-outline-variant px-4 py-2.5 font-body text-body-md" placeholder="House name, street, landmark" />
              </label>
              <label>
                <span className="mb-1 block font-label text-label-md uppercase tracking-wider text-outline">District</span>
                <input value={form.district} onChange={(e) => update('district', e.target.value)} className="w-full rounded border border-outline-variant px-4 py-2.5 font-body text-body-md" placeholder="District" />
              </label>
              <label>
                <span className="mb-1 block font-label text-label-md uppercase tracking-wider text-outline">State</span>
                <input value={form.state} onChange={(e) => update('state', e.target.value)} className="w-full rounded border border-outline-variant px-4 py-2.5 font-body text-body-md" placeholder="State" />
              </label>
            </div>
          </section>

          <section className="rounded-lg border border-outline-variant bg-surface p-gutter-lg">
            <h2 className="mb-gutter-md font-headline text-title-lg">Payment Method</h2>
            <label className="flex cursor-pointer items-center gap-gutter-sm rounded border border-outline-variant p-gutter-md">
              <input type="radio" name="payment" checked={form.payment_method === 'Cash on Delivery'} onChange={() => update('payment_method', 'Cash on Delivery')} className="accent-primary" />
              <span className="font-body text-body-md">Cash on Delivery</span>
            </label>
            <p className="mt-gutter-md flex items-start gap-2 font-body text-body-sm text-on-surface-variant">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              Your delivery address is used by our team, but the current backend only stores name, phone, product, weight and total.
            </p>
          </section>
        </div>

        <aside className="lg:col-span-5 lg:sticky lg:top-28">
          <div className="rounded-lg border border-outline-variant bg-surface-container-low p-gutter-lg">
            <h2 className="mb-gutter-md font-headline text-title-lg">Your Order</h2>
            <div className="mb-gutter-md flex flex-col gap-gutter-sm">
              {items.map((item) => (
                <div key={`${item.id}-${item.weight}`} className="flex items-center gap-gutter-sm border-b border-outline-variant pb-gutter-sm last:border-0">
                  <img src={item.image} alt="" className="h-14 w-14 rounded object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-body text-body-md">{item.name}</p>
                    <p className="font-label text-label-sm text-outline">{item.weight} × {item.qty}</p>
                  </div>
                  <span className="font-body text-body-md">{inr(item.price * item.qty)}</span>
                </div>
              ))}
              {!items.length && <p className="font-body text-body-md text-on-surface-variant">Your cart is empty.</p>}
            </div>
            <div className="flex flex-col gap-gutter-sm font-body text-body-md">
              <div className="flex justify-between"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
              <div className="flex justify-between"><span>Delivery</span><span>{delivery === 0 ? 'FREE' : inr(delivery)}</span></div>
              <div className="flex justify-between border-t border-outline-variant pt-gutter-md font-headline text-title-lg"><span>Grand Total</span><span className="text-primary">{inr(grandTotal)}</span></div>
            </div>
            {error && <p role="alert" className="mt-gutter-md rounded bg-primary-container p-3 font-body text-body-sm text-primary-deep">{error}</p>}
            <button type="submit" disabled={submitting || !items.length} className="mt-gutter-lg flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 font-label text-label-lg text-on-primary hover:bg-primary-deep disabled:cursor-not-allowed disabled:opacity-60">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {submitting ? 'Placing Order…' : 'Place Order'}
            </button>
            <Link href="/cart" className="mt-gutter-sm block text-center font-label text-label-md text-outline hover:text-primary">Back to Cart</Link>
          </div>
        </aside>
      </form>
    </div>
  );
}
