import AdminAddProductForm from '@/components/admin/AdminAddProductForm';
import { requireAdmin } from '@/lib/admin-auth';
import { fetchCategoriesFromBackend } from '@/lib/category-api';

export const dynamic = 'force-dynamic';

export default async function AdminAddProductPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const error = Array.isArray(params.error) ? params.error[0] : params.error;
  const categories = await fetchCategoriesFromBackend().catch(() => []);
  return <AdminAddProductForm error={error} categories={categories.map((category) => category.category_name)} />;
}
