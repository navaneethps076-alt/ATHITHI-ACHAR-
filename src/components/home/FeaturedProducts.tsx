import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Product } from '@/types';
import { FEATURED_PRODUCT_IDS } from '@/lib/utils';
import HomeProductCard from '@/components/products/HomeProductCard';

const leafPaths = (
  <>
    <path d="M8 148C62 118 110 76 164 24" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M46 125C30 92 40 62 66 52C76 78 66 108 46 125Z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.1" />
    <path d="M48 122L63 58" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    <path d="M50 123C82 124 108 110 116 86C88 80 64 98 50 123Z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.1" />
    <path d="M54 120L111 89" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    <path d="M94 88C82 58 92 32 116 22C124 46 114 74 94 88Z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.1" />
    <path d="M96 86L113 28" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    <path d="M98 86C128 86 150 74 158 52C132 46 110 62 98 86Z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.1" />
    <path d="M102 83L153 55" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    <path d="M138 48C144 24 160 12 180 12C174 34 158 46 138 48Z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.1" />
    <path d="M140 46L175 16" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
  </>
);

function LeafSprig({ className }: { className: string }) {
  return (
    <svg className={`pointer-events-none select-none ${className}`} viewBox="0 0 220 220" fill="none" aria-hidden="true">
      {leafPaths}
    </svg>
  );
}

export default function FeaturedProducts({ products }: { products: Product[] }) {
  const byId = FEATURED_PRODUCT_IDS.map((id) => products.find((p) => String(p.product_id).toLowerCase() === id.toLowerCase())).filter((p): p is Product => Boolean(p));
  const byName = ['Garlic Pickle', 'Tender Mango Pickle', 'Beef Pickle', 'Mango Pickle']
    .map((name) => products.find((p) => p.product_name.trim().toLowerCase() === name.toLowerCase()))
    .filter((p): p is Product => Boolean(p));
  const featured = (byId.length >= 4 ? byId : byName.length >= 4 ? byName : byId.length ? byId : byName);
  const list = (featured.length ? featured : products).slice(0, 4);

  return (
    <section className="relative overflow-hidden bg-surface py-section text-on-surface">
      <LeafSprig className="absolute -left-4 top-4 hidden h-56 w-56 text-outline opacity-65 md:block" />
      <LeafSprig className="absolute -right-4 top-6 hidden h-60 w-60 -scale-x-100 text-outline opacity-65 md:block" />
      <LeafSprig className="absolute -bottom-2 -left-4 hidden h-52 w-52 rotate-12 text-outline opacity-60 md:block" />

      <div className="relative z-10 mx-auto max-w-7xl px-gutter-md sm:px-gutter-lg">
        <div className="mb-12 flex items-center justify-center gap-gutter-md">
          <span className="hidden h-px w-24 bg-outline-variant sm:block" aria-hidden="true" />
          <h2 className="text-balance text-center font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
            Our <span className="text-primary">Premium</span> Pickles
          </h2>
          <span className="hidden h-px w-24 bg-outline-variant sm:block" aria-hidden="true" />
        </div>

        <div id="featured-products-grid" className="grid grid-cols-1 items-stretch gap-gutter-lg sm:grid-cols-2 lg:grid-cols-4">
          {list.map((product) => <HomeProductCard key={product.product_id} product={product} />)}
        </div>

        <div className="mt-12 flex justify-center">
          <Link
            href="/shop"
            className="inline-flex items-center justify-center gap-gutter-sm rounded-full border border-on-surface bg-surface px-8 py-3.5 text-on-surface transition-colors duration-state-change hover:bg-brand-black hover:text-on-brand-black"
          >
            <span className="font-label text-label-lg">View All Products</span>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
