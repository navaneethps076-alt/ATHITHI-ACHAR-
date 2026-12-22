import { CircleDollarSign, RefreshCcw, Users } from 'lucide-react';
import CustomersManager from '@/components/admin/CustomersManager';
import { AdminNotice, AdminPageHeader, AdminStatCard } from '@/components/admin/AdminUI';
import { requireAdmin } from '@/lib/admin-auth';
import { buildCustomers, formatInr, loadAdminSnapshot } from '@/lib/admin-data';

export const dynamic = 'force-dynamic';

export default async function AdminCustomersPage() {
  await requireAdmin();
  const snapshot = await loadAdminSnapshot();
  const customers = buildCustomers(snapshot.orderRows);
  const repeatBuyers = customers.filter((customer) => customer.orders > 1).length;
  const lifetimeRevenue = customers.reduce((sum, customer) => sum + customer.spent, 0);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <AdminPageHeader
        eyebrow="CRM"
        title="Customer Directory"
        description="Customer records derived from recorded orders."
      />

      {snapshot.errors.length > 0 && <AdminNotice>{snapshot.errors.join(' ')}</AdminNotice>}

      <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
        <AdminStatCard label="Total Customers" value={customers.length} icon={Users} emphasized />
        <AdminStatCard label="Repeat Buyers" value={repeatBuyers} icon={RefreshCcw} />
        <AdminStatCard label="Lifetime Revenue" value={formatInr(lifetimeRevenue)} icon={CircleDollarSign} emphasized />
      </div>

      <CustomersManager customers={customers} />
    </div>
  );
}
