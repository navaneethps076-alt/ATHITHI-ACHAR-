'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Save } from 'lucide-react';
import { addProductAdmin } from '@/app/admin/actions';
import { LOCAL_PRODUCT_IMAGES } from '@/lib/utils';

const imagePresets = Object.entries(LOCAL_PRODUCT_IMAGES).slice(0, 8);

function errorMessage(error?: string): string {
  if (error === 'invalid') return 'Complete every field with a valid price.';
  if (error) return decodeURIComponent(error);
  return '';
}

export default function AdminAddProductForm({ error, categories = [] }: { error?: string; categories?: string[] }) {
  const savedCategories = Array.from(new Set(categories.filter(Boolean)));
  const categoryOptions = savedCategories.length ? savedCategories : ['Vegetarian', 'Non-Vegetarian', 'Sweet & Tangy'];
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState(categoryOptions.includes('Vegetarian') ? 'Vegetarian' : categoryOptions[0] || '');
  const [weight, setWeight] = useState('250g,500g,1kg');
  const [weightPrices, setWeightPrices] = useState<Record<string, string>>({});
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('/images/mango-pickle.png');

  const weightOptions = Array.from(new Set(weight.split(',').map((item) => item.trim()).filter(Boolean)));
  const weightPriceOptions = weightOptions.map((item) => ({ weight: item, price: weightPrices[item] || '' }));
  const encodedWeight = weightPriceOptions.map((item) => `${item.weight}=${item.price}`).join(',');
  const previewPrice = weightPriceOptions.find((item) => item.price.trim() !== '')?.price || '0';
  const hasInvalidWeightPrice = weightPriceOptions.length === 0 || weightPriceOptions.some((item) => item.price.trim() === '' || !Number.isFinite(Number(item.price)) || Number(item.price) < 0);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <nav className="font-label text-label-md text-on-surface-variant">
            <Link href="/admin/products" className="hover:text-primary">Products</Link>
            <span className="mx-2 text-primary">/</span>
            <span className="font-semibold text-primary">Add New Product</span>
          </nav>
          <h1 className="mt-1 font-headline text-headline-lg">Add New Pickle Variety</h1>
        </div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-2 rounded-full border border-outline px-5 py-2.5 font-label text-label-md hover:bg-surface"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Products
        </Link>
      </div>

      {errorMessage(error) && (
        <p role="alert" className="rounded-xl border border-outline-variant bg-primary-container p-gutter-md font-body text-body-md text-on-primary-container">
          {errorMessage(error)}
        </p>
      )}

      <form action={addProductAdmin} className="grid grid-cols-1 gap-gutter-lg xl:grid-cols-12">
        <div className="rounded-xl border border-outline-variant bg-surface p-gutter-xl xl:col-span-8">
          <h2 className="font-headline text-headline-md">Basic Information</h2>
          <div className="mt-gutter-lg grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="font-label text-label-lg">Product Name</span>
              <input
                name="product_name"
                value={productName}
                onChange={(event) => setProductName(event.target.value)}
                placeholder="e.g., Kadumanga Pickle"
                className="rounded border border-outline-variant px-4 py-2.5 font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                required
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-lg">Category</span>
              <select
                name="category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="rounded border border-outline-variant px-4 py-2.5 font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
              >
                {categoryOptions.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-lg">Weight Options</span>
              <input
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
                placeholder="250g,500g,1kg"
                className="rounded border border-outline-variant px-4 py-2.5 font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                required
              />
            </label>
            <div className="flex flex-col gap-1 sm:col-span-2">
              <span className="font-label text-label-lg">Selling Price (₹)</span>
              <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
                {weightOptions.length === 0 && (
                  <p className="font-body text-body-sm text-on-surface-variant">Enter weight options to set prices.</p>
                )}
                {weightOptions.map((item) => (
                  <label key={item} className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-on-surface-variant">{item} Price (₹)</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={weightPrices[item] || ''}
                      onChange={(event) => setWeightPrices((current) => ({ ...current, [item]: event.target.value }))}
                      className="rounded border border-outline-variant px-4 py-2.5 font-body text-body-md tabular-nums focus:border-primary focus:ring-1 focus:ring-primary"
                      required
                    />
                  </label>
                ))}
              </div>
              <input type="hidden" name="weight" value={encodedWeight} />
              <input type="hidden" name="price" value={previewPrice} />
            </div>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-lg">Image URL</span>
              <input
                name="image_url"
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
                className="rounded border border-outline-variant px-4 py-2.5 font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                required
              />
            </label>
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="font-label text-label-lg">Description</span>
              <textarea
                name="description"
                rows={4}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe the pickle, ingredients and flavour profile."
                className="rounded border border-outline-variant px-4 py-2.5 font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                required
              />
            </label>
            <div className="sm:col-span-2">
              <p className="font-label text-label-lg">Quick Image Presets</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {imagePresets.map(([name, path]) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setImageUrl(path)}
                    className="rounded-full border border-outline-variant px-3 py-1.5 font-label text-label-sm hover:border-primary"
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-gutter-lg xl:col-span-4">
          <div className="rounded-xl border border-outline-variant bg-surface p-gutter-xl">
            <h2 className="font-headline text-headline-md">Jar Photography</h2>
            <div className="mt-gutter-md aspect-square overflow-hidden rounded-xl border border-outline-variant bg-surface-container-low">
              <img src={imageUrl} alt={productName || 'Product preview'} className="h-full w-full object-cover" />
            </div>
            <div className="mt-gutter-md flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-black px-3 py-1 font-label text-label-sm text-on-brand-black">{category}</span>
              <span className="rounded-full bg-primary-container px-3 py-1 font-label text-label-sm text-on-primary-container">{weightOptions.join(', ') || weight}</span>
            </div>
            <p className="mt-2 font-title text-title-md">{productName || 'New pickle variety'}</p>
            <p className="font-label text-label-lg text-primary tabular-nums">₹{previewPrice}</p>
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-8 py-3 font-label text-label-lg text-on-primary hover:bg-primary-deep"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            Save Product to Catalog
          </button>
        </div>
      </form>
    </div>
  );
}
