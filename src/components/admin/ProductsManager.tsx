'use client';

import { useMemo, useState } from 'react';
import { formatInr } from '@/lib/admin-data';
import { parsePrice } from '@/lib/utils';
import type { Product } from '@/types';
import { AdminFilterPill, AdminNotice } from '@/components/admin/AdminUI';

export default function ProductsManager({ products }: { products: Product[] }) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  const categories = useMemo(() => ['All', ...Array.from(new Set(products.map((product) => product.category).filter(Boolean)))], [products]);
  const filtered = products.filter((product) => {
    const matchesCategory = category === 'All' || product.category === category;
    const text = `${product.product_name} ${product.product_id} ${product.category} ${product.description}`.toLowerCase();
    return matchesCategory && text.includes(query.trim().toLowerCase());
  });

  return (
    <div className="flex flex-col gap-gutter-lg">
      <AdminNotice>
        Products are read from the live backend. Adding products is supported; editing stock, status and deletion need backend endpoints that are not configured.
      </AdminNotice>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {categories.map((item) => (
            <AdminFilterPill key={item} active={category === item} onClick={() => setCategory(item)}>
              {item}
            </AdminFilterPill>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search pickle variety..."
          className="w-full rounded-full border border-outline-variant bg-surface px-4 py-2 font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary sm:w-64"
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-outline-variant bg-surface">
        <table className="w-full min-w-[760px] border-collapse font-body text-body-md">
          <thead>
            <tr className="border-b border-outline-variant text-left font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
              <th className="px-gutter-md py-3">Product</th>
              <th className="px-gutter-md py-3">Category</th>
              <th className="px-gutter-md py-3">Weight Options</th>
              <th className="px-gutter-md py-3">Price</th>
              <th className="px-gutter-md py-3">Product ID</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((product) => (
              <tr key={product.product_id} className="border-b border-outline-variant/70 last:border-0">
                <td className="px-gutter-md py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={product.image_url}
                      alt={product.product_name}
                      className="h-11 w-11 rounded border border-outline-variant object-cover"
                    />
                    <span className="font-title text-title-md text-on-surface">{product.product_name}</span>
                  </div>
                </td>
                <td className="px-gutter-md py-3 text-on-surface-variant">{product.category}</td>
                <td className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">{product.weight}</td>
                <td className="px-gutter-md py-3 font-title text-title-md text-primary tabular-nums">{formatInr(parsePrice(product.price))}</td>
                <td className="px-gutter-md py-3 font-mono text-mono-md text-on-surface-variant">{product.product_id}</td>
              </tr>
            ))}
            {!filtered.length && (
              <tr>
                <td colSpan={5} className="px-gutter-md py-gutter-xl text-center text-on-surface-variant">
                  No products match this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
