'use client';

import { useMemo, useState } from 'react';
import { formatDisplayDate, formatInr } from '@/lib/admin-data';
import type { AdminOrderRow } from '@/types/admin';
import { AdminFilterPill, AdminNotice } from '@/components/admin/AdminUI';

type Period = 'All Orders' | 'Latest Month' | 'Earlier';

export default function OrdersManager({ orders }: { orders: AdminOrderRow[] }) {
  const [query, setQuery] = useState('');
  const [period, setPeriod] = useState<Period>('All Orders');

  const latestMonth = useMemo(() => {
    const dates = orders.map((order) => order.iso_date).filter(Boolean).sort();
    return dates.length ? dates[dates.length - 1]!.slice(0, 7) : '';
  }, [orders]);

  const filtered = orders.filter((order) => {
    const text = `${order.order_id} ${order.customer_name} ${order.phone} ${order.product_name} ${order.product_id}`.toLowerCase();
    const matchesQuery = text.includes(query.trim().toLowerCase());
    const matchesPeriod =
      period === 'All Orders' ||
      (period === 'Latest Month' && order.iso_date?.startsWith(latestMonth)) ||
      (period === 'Earlier' && Boolean(order.iso_date) && !order.iso_date?.startsWith(latestMonth));
    return matchesQuery && matchesPeriod;
  });

  return (
    <div className="flex flex-col gap-gutter-lg">
      <AdminNotice>
        Orders come from the live backend. Address, district, PIN code, quantity, payment and delivery status are not stored by the current Apps Script service.
      </AdminNotice>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {(['All Orders', 'Latest Month', 'Earlier'] as Period[]).map((item) => (
            <AdminFilterPill key={item} active={period === item} onClick={() => setPeriod(item)}>
              {item}
            </AdminFilterPill>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search Order ID, Name, or Mobile..."
          className="w-full rounded-full border border-outline-variant bg-surface px-4 py-2 font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary sm:w-72"
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-outline-variant bg-surface">
        <table className="w-full min-w-[900px] border-collapse font-body text-body-md">
          <thead>
            <tr className="border-b border-outline-variant text-left font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
              <th className="px-gutter-md py-3">Order ID</th>
              <th className="px-gutter-md py-3">Date</th>
              <th className="px-gutter-md py-3">Customer</th>
              <th className="px-gutter-md py-3">Product</th>
              <th className="px-gutter-md py-3">Weight</th>
              <th className="px-gutter-md py-3">Total</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order, index) => (
              <tr key={`${order.order_id}-${index}`} className="border-b border-outline-variant/70 last:border-0">
                <td className="px-gutter-md py-3 font-mono text-mono-md font-semibold text-primary">{order.order_id}</td>
                <td className="px-gutter-md py-3 text-label-sm text-on-surface-variant">{formatDisplayDate(order.date)}</td>
                <td className="px-gutter-md py-3">
                  <p className="font-title text-title-md text-on-surface">{order.customer_name}</p>
                  <p className="font-label text-label-sm text-on-surface-variant">{order.phone}</p>
                </td>
                <td className="px-gutter-md py-3">{order.product_name}</td>
                <td className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">{order.weight || '—'}</td>
                <td className="px-gutter-md py-3 font-title text-title-md text-primary tabular-nums">{formatInr(order.total)}</td>
              </tr>
            ))}
            {!filtered.length && (
              <tr>
                <td colSpan={6} className="px-gutter-md py-gutter-xl text-center text-on-surface-variant">No orders match this filter.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
