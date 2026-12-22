import { Boxes, CircleCheck, PackageX, ShoppingBasket } from 'lucide-react';
import ProductsManager from '@/components/admin/ProductsManager';
import { AdminNotice, AdminPageHeader, AdminStatCard } from '@/components/admin/AdminUI';
import { requireAdmin } from '@/lib/admin-auth';
import { fetchProductsFromBackend } from '@/lib/api';
import { fetchCategoriesFromBackend } from '@/lib/category-api';
import type { Product } from '@/types';

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ added?: string; error?: string | string[] }>;
}) {
  await requireAdmin();
  const params = await searchParams;

  let products: Product[] = [];
  let loadError = '';
  try {
    products = await fetchProductsFromBackend();
  } catch {
    loadError = 'Products could not be loaded from the backend.';
  }
  const categories = await fetchCategoriesFromBackend().catch(() => []);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <AdminPageHeader
        eyebrow="Catalog Inventory"
        title="Product Management"
        description="Browse the live pickle catalog and add new varieties."
        action={{ label: '+ Add Product', href: '/admin/products/new' }}
      />

      {params.added === '1' && <AdminNotice>Product added successfully. The catalog has been refreshed.</AdminNotice>}
      {loadError && <AdminNotice>{loadError}</AdminNotice>}

      <div className="grid grid-cols-2 gap-gutter-md lg:grid-cols-4">
        <AdminStatCard label="Total Varieties" value={products.length} icon={Boxes} emphasized />
        <AdminStatCard label="Active in Store" value={products.length} icon={CircleCheck} />
        <AdminStatCard label="Low Stock (<15)" value="Not tracked" icon={PackageX} />
        <AdminStatCard label="Jars in Stock" value="Not tracked" icon={ShoppingBasket} />
      </div>

      <ProductsManager products={products} categories={categories.map((category) => category.category_name)} />
    </div>
  );
}
