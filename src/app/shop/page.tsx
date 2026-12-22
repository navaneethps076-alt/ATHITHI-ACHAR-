import ShopClient from '@/components/products/ShopClient';
import { fetchProductsFromBackend } from '@/lib/api';
import { fetchCategoriesFromBackend } from '@/lib/category-api';
import type { Product } from '@/types';

export const dynamic = 'force-dynamic';

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const params = await searchParams;
  const products = await fetchProductsFromBackend().catch((): Product[] => []);
  const categories = await fetchCategoriesFromBackend().catch(() => []);

  return (
    <ShopClient
      products={products}
      savedCategories={categories.map((category) => category.category_name)}
      initialQuery={params.q || ''}
      initialCategory={params.category || ''}
    />
  );
}
