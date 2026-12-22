'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, Minus, Plus, ShoppingCart } from 'lucide-react';
import type { Product } from '@/types';
import { inr, localProductImage, parseWeightOptions, productHref } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';

export default function ProductCard({ product }: { product: Product }) {
  const weightOptions = parseWeightOptions(product.weight, product.price);
  const [selectedWeight, setSelectedWeight] = useState(weightOptions[0]?.weight || '100g');
  const [imageSrc, setImageSrc] = useState(product.image_url || localProductImage(product.product_name));
  const { addItem, items, updateQuantity } = useCart();
  const { showToast } = useToast();
  const selectedPrice = weightOptions.find((option) => option.weight === selectedWeight)?.price ?? (weightOptions[0]?.price || 0);
  const quantity = items.find((item) => item.id === product.product_id && item.weight === selectedWeight)?.qty ?? 0;

  function handleAdd() {
    addItem(product, selectedWeight);
    showToast(`${product.product_name} (${selectedWeight}) added to cart`);
  }

  return (
    <article className="flex h-full flex-col justify-between gap-gutter-md rounded-md border border-outline-variant bg-surface p-gutter-md shadow-sm transition-transform duration-surface-enter hover:-translate-y-1 hover:shadow-md">
      <div className="flex flex-col gap-gutter-md">
        <Link href={productHref(product)} className="relative block aspect-square w-full overflow-hidden rounded-sm bg-surface-container-low">
          <img
            src={imageSrc}
            alt={product.product_name}
            loading="lazy"
            onError={() => setImageSrc(localProductImage(product.product_name))}
            className="h-full w-full object-cover transition-transform duration-surface-enter group-hover:scale-105"
          />
          <span className="absolute left-2 top-2 rounded-full bg-primary px-2.5 py-1 font-label text-label-sm text-on-primary">
            {product.category || 'Homemade'}
          </span>
        </Link>
        <div className="flex flex-col gap-gutter-xs">
          <Link href={productHref(product)} className="font-headline text-title-md leading-tight text-on-surface transition-colors hover:text-primary">
            {product.product_name}
          </Link>
          <p className="line-clamp-2 font-body text-body-sm text-on-surface-variant">{product.description}</p>
        </div>
      </div>
      <div className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm">
          <span className="font-headline text-title-lg text-primary">{inr(selectedPrice)}</span>
          <select
            value={selectedWeight}
            onChange={(event) => setSelectedWeight(event.target.value)}
            aria-label={`Select weight for ${product.product_name}`}
            className="max-w-[7.5rem] rounded border border-outline-variant bg-surface px-2 py-1.5 font-label text-label-md text-on-surface"
          >
            {weightOptions.map((option) => (
              <option key={option.weight} value={option.weight}>{option.weight}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-gutter-sm">
          {quantity > 0 ? (
            <div className="flex flex-1 items-center justify-between rounded border border-primary bg-primary px-2 py-1.5 text-on-primary">
              <button
                type="button"
                onClick={() => updateQuantity(product.product_id, selectedWeight, quantity - 1)}
                aria-label={`Decrease quantity of ${product.product_name}`}
                className="flex h-8 w-8 items-center justify-center rounded transition-colors hover:bg-primary-deep"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="min-w-8 text-center font-label text-label-lg tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => updateQuantity(product.product_id, selectedWeight, quantity + 1)}
                aria-label={`Increase quantity of ${product.product_name}`}
                className="flex h-8 w-8 items-center justify-center rounded transition-colors hover:bg-primary-deep"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              className="flex flex-1 items-center justify-center gap-2 rounded bg-primary px-4 py-2.5 font-label text-label-lg text-on-primary transition-colors hover:bg-primary-deep"
            >
              <ShoppingCart className="h-4 w-4" aria-hidden="true" /> Add to Cart
            </button>
          )}
          <Link
            href={productHref(product)}
            aria-label={`View ${product.product_name}`}
            className="flex h-10 w-10 items-center justify-center rounded border border-outline-variant text-primary transition-colors hover:bg-primary-container"
          >
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
