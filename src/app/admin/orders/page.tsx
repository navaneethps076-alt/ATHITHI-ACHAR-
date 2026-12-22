import { Banknote, PackageCheck, ShoppingBag, Users } from 'lucide-react';
import OrdersManager from '@/components/admin/OrdersManager';
import { AdminNotice, AdminPageHeader, AdminStatCard } from '@/components/admin/AdminUI';
import { requireAdmin } from '@/lib/admin-auth';
import { buildCustomers, formatInr, loadAdminSnapshot, sumOrderValue } from '@/lib/admin-data';

export const dynamic = 'force-dynamic';

export default async function AdminOrdersPage() {
  await requireAdmin();
  const snapshot = await loadAdminSnapshot();
  const customers = buildCustomers(snapshot.orderRows);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <AdminPageHeader
        eyebrow="Fulfillment"
        title="Order Management"
        description="Review order rows recorded by the live store backend."
      />

      {snapshot.errors.length > 0 && <AdminNotice>{snapshot.errors.join(' ')}</AdminNotice>}

      <div className="grid grid-cols-2 gap-gutter-md lg:grid-cols-4">
        <AdminStatCard label="Total Orders" value={snapshot.orderRows.length} icon={ShoppingBag} emphasized />
        <AdminStatCard label="Unique Customers" value={customers.length} icon={Users} />
        <AdminStatCard label="Order Lines" value={snapshot.orderRows.length} icon={PackageCheck} />
        <AdminStatCard label="Order Value" value={formatInr(sumOrderValue(snapshot.orderRows))} icon={Banknote} emphasized />
      </div>

      <OrdersManager orders={snapshot.orderRows} />
    </div>
  );
}
