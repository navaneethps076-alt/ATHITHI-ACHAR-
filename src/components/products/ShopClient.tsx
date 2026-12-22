'use client';

import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import type { Product } from '@/types';
import ProductCard from '@/components/products/ProductCard';

export default function ShopClient({
  products,
  savedCategories = [],
  initialQuery,
  initialCategory,
}: {
  products: Product[];
  savedCategories?: string[];
  initialQuery: string;
  initialCategory: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);

  const categories = useMemo(
    () => Array.from(new Set([...savedCategories, ...products.map((p) => p.category)].filter(Boolean))).sort(),
    [products, savedCategories],
  );
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesQuery = !q || `${product.product_name} ${product.description} ${product.category}`.toLowerCase().includes(q);
      const matchesCategory = !category || product.category === category;
      return matchesQuery && matchesCategory;
    });
  }, [products, query, category]);

  return (
    <>
      <section className="bg-primary py-14 text-on-primary sm:py-16">
        <div className="mx-auto max-w-7xl px-gutter-md sm:px-gutter-lg">
          <h1 className="font-headline text-display-md">Shop / All Products</h1>
          <p className="mt-gutter-sm max-w-2xl font-body text-body-lg text-primary-container">
            Browse our full range of small-batch, sun-dried Kerala pickles.
          </p>
          <div className="mt-gutter-lg flex flex-col gap-gutter-sm sm:flex-row">
            <label className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-outline" aria-hidden="true" />
              <input
                id="shop-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search pickles..."
                className="w-full rounded border border-outline-variant bg-surface py-3 pl-12 pr-4 font-body text-body-md text-on-surface placeholder:text-outline"
              />
            </label>
            <label className="relative sm:w-64">
              <SlidersHorizontal className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-outline" aria-hidden="true" />
              <select
                id="filter-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full appearance-none rounded border border-outline-variant bg-surface py-3 pl-10 pr-4 font-body text-body-md text-on-surface"
              >
                <option value="">All Categories</option>
                {categories.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
          </div>
          <p id="results-count" className="mt-gutter-md font-label text-label-md text-primary-container">
            Showing {filtered.length} of {products.length} products
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-gutter-md py-section sm:px-gutter-lg">
        {filtered.length ? (
          <div id="shop-grid" className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((product) => <ProductCard key={product.product_id} product={product} />)}
          </div>
        ) : (
          <div className="rounded-lg border border-outline-variant bg-surface-container-low py-20 text-center">
            <p className="font-headline text-title-lg">No pickles found</p>
            <p className="mt-2 font-body text-body-md text-on-surface-variant">Try a different search or category.</p>
            <button
              type="button"
              onClick={() => { setQuery(''); setCategory(''); }}
              className="mt-gutter-md rounded-full bg-primary px-6 py-2.5 font-label text-label-lg text-on-primary hover:bg-primary-deep"
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
    </>
  );
}
