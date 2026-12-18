'use client';

import { useState } from 'react';
import { formatDisplayDate, formatInr } from '@/lib/admin-data';
import type { AdminCustomer } from '@/types/admin';
import { AdminNotice } from '@/components/admin/AdminUI';

export default function CustomersManager({ customers }: { customers: AdminCustomer[] }) {
  const [query, setQuery] = useState('');
  const filtered = customers.filter((customer) =>
    `${customer.name} ${customer.phone} ${customer.products.join(' ')}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="flex flex-col gap-gutter-lg">
      <AdminNotice>
        Customer records are derived from live order rows. The backend does not store city, address or customer profile fields.
      </AdminNotice>

      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search name, phone, or product..."
        className="w-full rounded-full border border-outline-variant bg-surface px-4 py-2 font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary sm:w-72"
      />

      <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
        {filtered.map((customer) => (
          <div key={customer.phone} className="flex flex-col gap-3 rounded-xl border border-outline-variant bg-surface p-gutter-lg">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-black font-headline text-title-lg text-on-brand-black">
                  {customer.name.charAt(0).toUpperCase() || '?'}
                </div>
                <div>
                  <h3 className="font-title text-title-md">{customer.name}</h3>
                  <p className="font-label text-label-sm text-on-surface-variant">{customer.phone}</p>
                </div>
              </div>
              <span className="rounded-full bg-primary/10 px-3 py-1 font-label text-label-sm text-primary tabular-nums">
                {customer.orders} Order{customer.orders === 1 ? '' : 's'}
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              {customer.products.slice(0, 3).join(' • ') || 'No products recorded'}
            </p>
            <div className="flex items-center justify-between border-t border-outline-variant pt-3 font-label text-label-sm">
              <span className="text-on-surface-variant">Last order: {customer.last_date ? formatDisplayDate(customer.last_date) : '—'}</span>
              <span className="font-semibold text-primary tabular-nums">Total: {formatInr(customer.spent)}</span>
            </div>
          </div>
        ))}
        {!filtered.length && (
          <div className="rounded-xl border border-outline-variant bg-surface p-gutter-xl text-center font-body text-body-md text-on-surface-variant md:col-span-2">
            No customers match this search.
          </div>
        )}
      </div>
    </div>
  );
}
