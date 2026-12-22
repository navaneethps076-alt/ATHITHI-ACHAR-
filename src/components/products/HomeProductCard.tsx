'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Minus, Plus, ShoppingCart, Star } from 'lucide-react';
import type { Product } from '@/types';
import { FEATURED_PRODUCT_RATINGS, cleanImageUrl, inr, localProductImage, parseWeightOptions, productHref, stitchProductImage } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';

export default function HomeProductCard({ product }: { product: Product }) {
  const weightOptions = parseWeightOptions(product.weight, product.price);
  const weight = weightOptions[0]?.weight || '100g';
  const price = weightOptions[0]?.price || 0;
  const initialImage = stitchProductImage(product.product_name) || cleanImageUrl(product.image_url, product.product_name);
  const [imageSrc, setImageSrc] = useState(initialImage);
  const { addItem, items, updateQuantity } = useCart();
  const { showToast } = useToast();
  const quantity = items.find((item) => item.id === product.product_id && item.weight === weight)?.qty ?? 0;
  const rating = FEATURED_PRODUCT_RATINGS[product.product_name] || { rating: 4.8, reviewsCount: 0 };

  function addToCart() {
    addItem(product, weight);
    showToast(`${product.product_name} (${weight}) added to cart`);
  }

  return (
    <article className="flex h-full flex-col justify-between gap-gutter-md rounded-md border border-outline-variant bg-surface p-gutter-md shadow-sm transition-transform duration-surface-enter hover:-translate-y-1 hover:shadow-md">
      <Link href={productHref(product)} className="block aspect-square overflow-hidden rounded bg-surface-container-low">
        <img
          src={imageSrc}
          alt={product.product_name}
          loading="lazy"
          onError={() => setImageSrc(localProductImage(product.product_name))}
          className="h-full w-full object-cover transition-transform duration-surface-enter hover:scale-105"
        />
      </Link>
      <div className="flex flex-col items-center gap-gutter-xs text-center">
        <h3 className="font-title text-title-lg text-on-surface">{product.product_name}</h3>
        <div className="flex items-center gap-1 font-label text-label-sm text-primary">
          <Star className="h-5 w-5 fill-primary text-primary" aria-hidden="true" />
          <span className="font-semibold tabular-nums text-on-surface">{rating.rating}</span>
          {rating.reviewsCount > 0 && <span className="text-on-surface-variant">({rating.reviewsCount})</span>}
        </div>
        <p className="font-label text-label-sm text-on-surface-variant">{weight}</p>
        <div className="flex items-baseline gap-gutter-sm tabular-nums">
          <span className="font-title text-title-lg text-primary">{inr(price)}</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-gutter-sm">
        <Link
          href={productHref(product)}
          className="rounded-full border border-on-surface px-3 py-2.5 text-center font-label text-label-sm text-on-surface transition-colors hover:bg-surface-container-low"
        >
          View Product
        </Link>
        {quantity > 0 ? (
          <div className="inline-flex items-center justify-between rounded-full bg-primary px-2 py-1.5 text-on-primary">
            <button
              type="button"
              onClick={() => updateQuantity(product.product_id, weight, quantity - 1)}
              aria-label={`Decrease quantity of ${product.product_name}`}
              className="flex h-7 w-7 items-center justify-center rounded-full transition-colors hover:bg-primary-deep"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="min-w-6 text-center font-label text-label-sm tabular-nums">{quantity}</span>
            <button
              type="button"
              onClick={() => updateQuantity(product.product_id, weight, quantity + 1)}
              aria-label={`Increase quantity of ${product.product_name}`}
              className="flex h-7 w-7 items-center justify-center rounded-full transition-colors hover:bg-primary-deep"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={addToCart}
            className="inline-flex items-center justify-center gap-1 rounded-full bg-primary px-3 py-2.5 font-label text-label-sm text-on-primary transition-colors hover:bg-primary-deep"
          >
            <ShoppingCart className="h-5 w-5" aria-hidden="true" />
            <span>Add to Cart</span>
          </button>
        )}
      </div>
    </article>
  );
}
