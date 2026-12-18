import { Activity, Boxes, ShoppingBag, Sparkles, TriangleAlert } from 'lucide-react';
import AdminDailyCalendar from '@/components/admin/AdminDailyCalendar';
import { AdminCard, AdminNotice, AdminPageHeader, AdminStatCard, AdminEmptyState } from '@/components/admin/AdminUI';
import { requireAdmin } from '@/lib/admin-auth';
import { buildDailySales, buildWeeklyTrend, formatInr, loadAdminSnapshot, sumOrderValue } from '@/lib/admin-data';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  await requireAdmin();
  const snapshot = await loadAdminSnapshot();
  const daily = buildDailySales(snapshot.orderRows);
  const weekly = buildWeeklyTrend(daily);
  const maxSales = Math.max(...weekly.map((day) => day.sales), 1);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <AdminPageHeader
        eyebrow="Overview"
        title="Dashboard Overview"
        description="Live store data from the ATHITHI ACHAR backend."
        action={{ label: 'View Storefront', href: '/' }}
      />

      {snapshot.errors.length > 0 && (
        <AdminNotice>{snapshot.errors.join(' ')}</AdminNotice>
      )}

      <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <AdminStatCard label="Total Orders" value={snapshot.orderRows.length} icon={ShoppingBag} emphasized />
        <AdminStatCard label="Total Sales" value={formatInr(sumOrderValue(snapshot.orderRows))} icon={Activity} emphasized />
        <AdminStatCard label="Total Products" value={snapshot.products.length} icon={Boxes} />
        <AdminStatCard label="Customer Reviews" value={snapshot.reviews.length} icon={Sparkles} />
        <AdminStatCard label="Low Stock (<15)" value="Not tracked" icon={TriangleAlert} />
      </div>

      <AdminNotice>
        Stock levels, review moderation and order statuses are not available in the current Google Apps Script backend, so those fields are not estimated.
      </AdminNotice>

      <AdminCard>
        <h2 className="font-headline text-headline-md">Weekly Sales Trend (₹)</h2>
        {snapshot.orderRows.length ? (
          <div className="mt-gutter-lg grid h-44 grid-cols-7 items-end gap-3">
            {weekly.map((day) => (
              <div key={day.date} className="flex h-full flex-col items-center justify-end gap-2">
                <span className="font-label text-label-sm text-on-surface-variant tabular-nums">{formatInr(day.sales)}</span>
                <div
                  className={`w-full rounded-t ${day.sales ? 'bg-primary' : 'bg-surface-container'}`}
                  style={{ height: `${Math.max((day.sales / maxSales) * 100, 3)}%` }}
                />
                <span className="font-label text-label-sm text-on-surface-variant">{day.label}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-gutter-md"><AdminEmptyState title="No sales data available" /></div>
        )}
      </AdminCard>

      <AdminDailyCalendar entries={daily} />
    </div>
  );
}
