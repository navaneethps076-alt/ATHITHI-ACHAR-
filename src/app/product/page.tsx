import { notFound } from 'next/navigation';
import ProductDetailClient from '@/components/products/ProductDetailClient';
import { fetchProductsFromBackend } from '@/lib/api';
import type { Product } from '@/types';

export const dynamic = 'force-dynamic';

export default async function ProductPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  const products = await fetchProductsFromBackend().catch((): Product[] => []);
  const product = products.find((item) => item.product_id === id);

  if (!product) notFound();

  return <ProductDetailClient product={product} />;
}
