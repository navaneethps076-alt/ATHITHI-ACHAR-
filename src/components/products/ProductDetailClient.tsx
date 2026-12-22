'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft, Check, Minus, Plus, ShoppingCart, Truck } from 'lucide-react';
import type { Product } from '@/types';
import { inr, localProductImage, parseWeightOptions } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';

export default function ProductDetailClient({ product }: { product: Product }) {
  const weightOptions = parseWeightOptions(product.weight, product.price);
  const [selectedWeight, setSelectedWeight] = useState(weightOptions[0]?.weight || '100g');
  const [quantity, setQuantity] = useState(1);
  const [imageSrc, setImageSrc] = useState(product.image_url || localProductImage(product.product_name));
  const { addItem } = useCart();
  const { showToast } = useToast();
  const router = useRouter();
  const selectedPrice = weightOptions.find((option) => option.weight === selectedWeight)?.price ?? (weightOptions[0]?.price || 0);

  function addToCart(goToCheckout = false) {
    addItem(product, selectedWeight, quantity);
    showToast(`${product.product_name} (${selectedWeight}) added to cart`);
    if (goToCheckout) router.push('/checkout');
  }

  return (
    <div className="mx-auto max-w-7xl px-gutter-md py-gutter-xl sm:px-gutter-lg">
      <Link href="/shop" className="mb-gutter-lg inline-flex items-center gap-2 font-label text-label-md text-outline transition-colors hover:text-primary">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to Shop
      </Link>
      <div className="grid gap-gutter-xl lg:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-low">
          <img
            id="pd-img"
            src={imageSrc}
            alt={product.product_name}
            onError={() => setImageSrc(localProductImage(product.product_name))}
            className="aspect-square w-full object-cover"
          />
        </div>
        <div className="flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span id="pd-category" className="rounded-full bg-primary-container px-3 py-1 font-label text-label-md text-primary-deep">{product.category}</span>
            <span id="pd-stock-badge" className="inline-flex items-center gap-1 rounded-full border border-outline-variant px-3 py-1 font-label text-label-md text-outline">
              <Check className="h-3.5 w-3.5" aria-hidden="true" /> In Stock
            </span>
          </div>
          <h1 id="pd-name" className="font-headline text-headline-xl text-brand-black">{product.product_name}</h1>
          <p className="font-body text-body-lg leading-relaxed text-on-surface-variant">{product.description}</p>
          <p className="font-headline text-[33px] leading-[39px] text-primary sm:text-[42px] sm:leading-[49px]">{inr(selectedPrice)}</p>
          <p className="font-label text-label-sm uppercase tracking-wider text-outline">Price shown for selected weight</p>

          <div className="mt-gutter-sm flex flex-wrap items-end gap-gutter-lg">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md uppercase tracking-wider text-outline">Choose Weight</span>
              <select
                value={selectedWeight}
                onChange={(event) => setSelectedWeight(event.target.value)}
                className="rounded border border-outline-variant bg-surface px-4 py-2.5 font-body text-body-md"
              >
                {weightOptions.map((option) => <option key={option.weight} value={option.weight}>{option.weight}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md uppercase tracking-wider text-outline">Quantity</span>
              <div className="flex items-center rounded border border-outline-variant">
                <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="flex h-10 w-10 items-center justify-center hover:bg-surface-container-low">
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center font-label text-label-lg tabular-nums">{quantity}</span>
                <button type="button" onClick={() => setQuantity((q) => q + 1)} aria-label="Increase quantity" className="flex h-10 w-10 items-center justify-center hover:bg-surface-container-low">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </label>
          </div>

          <div className="mt-gutter-md flex flex-col gap-gutter-sm sm:flex-row">
            <button type="button" onClick={() => addToCart(false)} className="flex flex-1 items-center justify-center gap-2 rounded bg-primary px-6 py-3.5 font-label text-label-lg text-on-primary hover:bg-primary-deep">
              <ShoppingCart className="h-5 w-5" aria-hidden="true" /> Add to Cart
            </button>
            <button type="button" onClick={() => addToCart(true)} className="flex-1 rounded border border-primary px-6 py-3.5 font-label text-label-lg text-primary hover:bg-primary-container">
              Buy Now
            </button>
          </div>
          <p className="mt-gutter-sm flex items-center gap-2 font-body text-body-sm text-on-surface-variant">
            <Truck className="h-4 w-4 text-primary" aria-hidden="true" /> Free delivery on orders above ₹999
          </p>
        </div>
      </div>
    </div>
  );
}
