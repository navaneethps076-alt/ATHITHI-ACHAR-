import { Inbox, Mail } from 'lucide-react';
import { AdminEmptyState, AdminNotice, AdminPageHeader, AdminStatCard } from '@/components/admin/AdminUI';
import { requireAdmin } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export default async function AdminEnquiriesPage() {
  await requireAdmin();

  return (
    <div className="flex flex-col gap-gutter-lg">
      <AdminPageHeader
        eyebrow="Support Inbox"
        title="Contact Enquiries"
        description="Inbox for messages submitted through the contact page."
      />

      <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
        <AdminStatCard label="Open Enquiries" value="Not available" icon={Inbox} emphasized />
        <AdminStatCard label="Total Enquiries" value="Not available" icon={Mail} />
        <AdminStatCard label="Replied" value="Not available" icon={Mail} />
      </div>

      <AdminNotice>
        The current Google Apps Script backend has no enquiries endpoint. No enquiry records are shown here rather than displaying placeholder data.
      </AdminNotice>

      <AdminEmptyState
        title="No enquiries available"
        description="Add an enquiries action to the Apps Script backend to display real submissions in this inbox."
      />
    </div>
  );
}
