import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminSessionGuard from '@/components/admin/AdminSessionGuard';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { fetchProductsFromBackend } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return <>{children}</>;
  }

  let productCount = 0;
  try {
    productCount = (await fetchProductsFromBackend()).length;
  } catch {
    productCount = 0;
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface-container-low font-body text-on-surface antialiased lg:flex-row">
      <AdminSessionGuard />
      <AdminSidebar productCount={productCount} />
      <main className="flex-1 overflow-y-auto p-gutter-md sm:p-gutter-xl">{children}</main>
    </div>
  );
}
