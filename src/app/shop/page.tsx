import ShopClient from '@/components/products/ShopClient';
import { fetchProductsFromBackend } from '@/lib/api';
import type { Product } from '@/types';

export const dynamic = 'force-dynamic';

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const params = await searchParams;
  const products = await fetchProductsFromBackend().catch((): Product[] => []);

  return (
    <ShopClient
      products={products}
      initialQuery={params.q || ''}
      initialCategory={params.category || ''}
    />
  );
}
