'use client';

import { useEffect, useMemo, useState } from 'react';
import { Pencil, Trash2, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { clientApi } from '@/lib/api';
import { formatInr } from '@/lib/admin-data';
import { getProductPriceForWeight, parseWeightOptions } from '@/lib/utils';
import type { Product } from '@/types';
import { AdminFilterPill, AdminNotice } from '@/components/admin/AdminUI';

type FormState = {
  product_name: string;
  category: string;
  description: string;
  weight: string;
  price: string;
  image_url: string;
  weightPrices: Record<string, string>;
};

function toForm(product: Product): FormState {
  const options = parseWeightOptions(product.weight, product.price);
  const weightPrices = Object.fromEntries(options.map((option) => [option.weight, String(option.price)]));
  return {
    product_name: product.product_name,
    category: product.category,
    description: product.description,
    weight: options.map((option) => option.weight).join(',') || product.weight,
    price: String(getProductPriceForWeight(product) || ''),
    image_url: product.image_url,
    weightPrices,
  };
}

function weightList(weight: string): string[] {
  return Array.from(new Set(weight.split(',').map((item) => item.trim()).filter(Boolean)));
}

function buildWeightPriceOptions(form: FormState) {
  return weightList(form.weight).map((item) => ({ weight: item, price: form.weightPrices[item] ?? '' }));
}

function isValid(form: FormState) {
  const options = buildWeightPriceOptions(form);
  return (
    form.product_name.trim().length >= 2 &&
    form.category.trim().length >= 2 &&
    form.description.trim().length >= 5 &&
    form.image_url.trim().length >= 5 &&
    options.length > 0 &&
    options.every((item) => item.price.trim() !== '' && Number.isFinite(Number(item.price)) && Number(item.price) >= 0)
  );
}

export default function ProductsManager({ products, categories = [] }: { products: Product[]; categories?: string[] }) {
  const router = useRouter();
  const [items, setItems] = useState<Product[]>(products);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<Product | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setItems(products);
  }, [products]);

  const filterCategories = useMemo(() => ['All', ...Array.from(new Set(items.map((product) => product.category).filter(Boolean)))], [items]);
  const filtered = items.filter((product) => {
    const matchesCategory = category === 'All' || product.category === category;
    const text = `${product.product_name} ${product.product_id} ${product.category} ${product.description}`.toLowerCase();
    return matchesCategory && text.includes(query.trim().toLowerCase());
  });

  function openEdit(product: Product) {
    setFeedback(null);
    setEditing(product);
    setForm(toForm(product));
  }

  function closeEdit() {
    if (saving) return;
    setEditing(null);
    setForm(null);
  }

  async function handleSave() {
    if (!editing || !form || saving) return;
    if (!isValid(form)) {
      setFeedback({ type: 'error', text: 'Please complete all product fields correctly.' });
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      const options = buildWeightPriceOptions(form).map((item) => ({ weight: item.weight, price: Number(item.price) }));
      const payload = {
        product_id: editing.product_id,
        product_name: form.product_name.trim(),
        category: form.category.trim(),
        description: form.description.trim(),
        weight: options.map((item) => `${item.weight}=${item.price}`).join(','),
        price: options[0]?.price ?? 0,
        image_url: form.image_url.trim(),
      };
      await clientApi.updateProduct(payload);
      setItems((prev) => prev.map((p) => (p.product_id === editing.product_id ? { ...p, ...payload } : p)));
      setEditing(null);
      setForm(null);
      setFeedback({ type: 'success', text: 'Product updated successfully.' });
      router.refresh();
    } catch (error) {
      setFeedback({ type: 'error', text: error instanceof Error ? error.message : 'Unable to update product.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirming || deletingId) return;
    const target = confirming;
    setDeletingId(target.product_id);
    setDeleteError('');
    setFeedback(null);
    try {
      await clientApi.deleteProduct(target.product_id);
      setItems((prev) => prev.filter((p) => p.product_id !== target.product_id));
      setConfirming(null);
      setDeleteError('');
      setFeedback({ type: 'success', text: 'Product deleted successfully.' });
      router.refresh();
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Unable to delete product.');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <AdminNotice>
        Products are read from the live backend. Add, edit and delete actions update the catalog through the backend.
      </AdminNotice>

      {feedback && (
        <p
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border border-outline-variant px-gutter-lg py-gutter-md font-body text-body-md ${
            feedback.type === 'error' ? 'bg-surface text-primary' : 'bg-primary-container text-on-primary-container'
          }`}
        >
          {feedback.text}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {filterCategories.map((item) => (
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
              <th className="px-gutter-md py-3">Actions</th>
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
                <td className="px-gutter-md py-3 font-title text-title-md text-primary tabular-nums">{formatInr(getProductPriceForWeight(product))}</td>
                <td className="px-gutter-md py-3 font-mono text-mono-md text-on-surface-variant">{product.product_id}</td>
                <td className="px-gutter-md py-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(product)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary"
                      aria-label={`Edit ${product.product_name}`}
                      title="Edit product"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => { setFeedback(null); setDeleteError(''); setConfirming(product); }}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary"
                      aria-label={`Delete ${product.product_name}`}
                      title="Delete product"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!filtered.length && (
              <tr>
                <td colSpan={6} className="px-gutter-md py-gutter-xl text-center text-on-surface-variant">
                  No products match this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editing && form && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-black/40 p-4" role="dialog" aria-modal="true" aria-label="Edit product">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-outline-variant bg-surface p-gutter-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-label text-label-sm uppercase tracking-widest text-primary">Edit Product</p>
                <h2 className="mt-1 font-headline text-headline-md text-on-surface">{editing.product_name}</h2>
                <p className="mt-1 font-body text-body-sm text-on-surface-variant">Product ID: <span className="font-mono text-mono-md">{editing.product_id}</span></p>
              </div>
              <button
                type="button"
                onClick={closeEdit}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary"
                aria-label="Close edit dialog"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-gutter-lg grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="font-label text-label-lg">Product Name</span>
                <input
                  value={form.product_name}
                  onChange={(e) => setForm({ ...form, product_name: e.target.value })}
                  className="rounded border border-outline-variant px-4 py-2.5 font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg">Category</span>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="rounded border border-outline-variant px-4 py-2.5 font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  {Array.from(new Set([...categories.filter(Boolean), form.category].filter(Boolean))).map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg">Weight Options</span>
                <input
                  value={form.weight}
                  onChange={(e) => setForm({ ...form, weight: e.target.value })}
                  className="rounded border border-outline-variant px-4 py-2.5 font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
              <div className="flex flex-col gap-1 sm:col-span-2">
                <span className="font-label text-label-lg">Selling Price (₹)</span>
                <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
                  {buildWeightPriceOptions(form).length === 0 && (
                    <p className="font-body text-body-sm text-on-surface-variant">Enter weight options to set prices.</p>
                  )}
                  {buildWeightPriceOptions(form).map((item) => (
                    <label key={item.weight} className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-on-surface-variant">{item.weight} Price (₹)</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.price}
                        onChange={(e) => setForm({ ...form, weightPrices: { ...form.weightPrices, [item.weight]: e.target.value } })}
                        className="rounded border border-outline-variant px-4 py-2.5 font-body text-body-md tabular-nums focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </label>
                  ))}
                </div>
              </div>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-lg">Image URL</span>
                <input
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  className="rounded border border-outline-variant px-4 py-2.5 font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="font-label text-label-lg">Description</span>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="rounded border border-outline-variant px-4 py-2.5 font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>
            </div>

            <div className="mt-gutter-lg flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={closeEdit}
                disabled={saving}
                className="inline-flex items-center justify-center rounded-full border border-outline px-5 py-2.5 font-label text-label-md text-on-surface hover:bg-surface disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-2.5 font-label text-label-md text-on-primary hover:bg-primary-deep disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirming && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-black/40 p-4" role="dialog" aria-modal="true" aria-label="Delete product confirmation">
          <div className="w-full max-w-md rounded-xl border border-outline-variant bg-surface p-gutter-xl">
            <p className="font-label text-label-sm uppercase tracking-widest text-primary">Delete Product</p>
            <h2 className="mt-1 font-headline text-headline-md text-on-surface">Are you sure you want to delete this product?</h2>
            <p className="mt-2 font-body text-body-md text-on-surface-variant">
              <span className="font-semibold text-on-surface">{confirming.product_name}</span> ({confirming.product_id}) will be removed from the catalog.
            </p>
            {deleteError && (
              <p role="alert" className="mt-gutter-md rounded border border-outline-variant bg-surface-container-low px-gutter-md py-3 font-body text-body-sm text-primary">
                {deleteError}
              </p>
            )}
            <div className="mt-gutter-lg flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => { if (!deletingId) { setConfirming(null); setDeleteError(''); } }}
                disabled={!!deletingId}
                className="inline-flex items-center justify-center rounded-full border border-outline px-5 py-2.5 font-label text-label-md text-on-surface hover:bg-surface disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={!!deletingId}
                className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-2.5 font-label text-label-md text-on-primary hover:bg-primary-deep disabled:opacity-60"
              >
                {deletingId ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
