import { Banknote, Package, ShoppingBag, Users } from 'lucide-react';
import ReportsManager from '@/components/admin/ReportsManager';
import { AdminNotice, AdminPageHeader, AdminStatCard } from '@/components/admin/AdminUI';
import { requireAdmin } from '@/lib/admin-auth';
import { buildCustomers, buildDailySales, buildTopProducts, formatInr, loadAdminSnapshot, sumOrderValue } from '@/lib/admin-data';

export const dynamic = 'force-dynamic';

export default async function AdminReportsPage() {
  await requireAdmin();
  const snapshot = await loadAdminSnapshot();
  const daily = buildDailySales(snapshot.orderRows);
  const topProducts = buildTopProducts(snapshot.orderRows);
  const customers = buildCustomers(snapshot.orderRows);
  const totalSales = sumOrderValue(snapshot.orderRows);
  const averageOrderValue = snapshot.orderRows.length ? totalSales / snapshot.orderRows.length : 0;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <AdminPageHeader
        eyebrow="Analytics"
        title="Sales Reports"
        description="Revenue, order and product performance calculated from live orders."
      />

      {snapshot.errors.length > 0 && <AdminNotice>{snapshot.errors.join(' ')}</AdminNotice>}

      <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard label="Total Sales" value={formatInr(totalSales)} icon={Banknote} emphasized />
        <AdminStatCard label="Total Orders" value={snapshot.orderRows.length} icon={ShoppingBag} />
        <AdminStatCard label="Average Order Value" value={formatInr(averageOrderValue)} icon={Package} />
        <AdminStatCard label="Unique Customers" value={customers.length} icon={Users} />
      </div>

      <ReportsManager entries={daily} topProducts={topProducts} />
    </div>
  );
}
