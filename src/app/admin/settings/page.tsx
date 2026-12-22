import { LockKeyhole, Settings2 } from 'lucide-react';
import { AdminNotice, AdminPageHeader } from '@/components/admin/AdminUI';
import { requireAdmin } from '@/lib/admin-auth';
import { DELIVERY_CHARGE, FREE_DELIVERY_THRESHOLD } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const inputClass = 'w-full rounded border border-outline-variant bg-surface-container-low px-4 py-2.5 font-body text-body-md text-on-surface-variant';

export default async function AdminSettingsPage() {
  await requireAdmin();

  return (
    <div className="flex max-w-4xl flex-col gap-gutter-lg">
      <AdminPageHeader
        eyebrow="Configuration"
        title="Store Settings"
        description="Current storefront values are read-only until a settings endpoint is available."
      />

      <AdminNotice>
        Saving settings is disabled because the current Apps Script backend has no settings endpoint. These values are read from the existing storefront configuration, not from editable backend records.
      </AdminNotice>

      <div className="grid grid-cols-1 gap-gutter-md rounded-xl border border-outline-variant bg-surface p-gutter-xl sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-lg">Contact Phone</span>
          <input readOnly value="Not configured in backend" className={inputClass} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-lg">WhatsApp Number</span>
          <input readOnly value="Not configured in backend" className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 sm:col-span-2">
          <span className="font-label text-label-lg">Business Email</span>
          <input readOnly value="hello@athithiachar.com" className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 sm:col-span-2">
          <span className="font-label text-label-lg">Kitchen / Store Address</span>
          <input readOnly value="Not configured in backend" className={inputClass} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-lg">Delivery Charge (₹)</span>
          <input readOnly value={DELIVERY_CHARGE} className={`${inputClass} tabular-nums`} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-lg">Free Delivery Threshold (₹)</span>
          <input readOnly value={FREE_DELIVERY_THRESHOLD} className={`${inputClass} tabular-nums`} />
        </label>
        <div className="flex items-center justify-between border-t border-outline-variant pt-3 sm:col-span-2">
          <div>
            <p className="font-title text-title-md">Cash on Delivery (COD)</p>
            <p className="font-body text-body-md text-on-surface-variant">Available through the current storefront checkout.</p>
          </div>
          <span className="rounded-full bg-brand-black px-3 py-1 font-label text-label-sm text-on-brand-black">Enabled</span>
        </div>
        <div className="pt-2 sm:col-span-2">
          <button
            type="button"
            disabled
            className="inline-flex cursor-not-allowed items-center gap-2 rounded-full bg-primary px-8 py-3 font-label text-label-lg text-on-primary opacity-50"
          >
            <LockKeyhole className="h-4 w-4" aria-hidden="true" />
            Save Store Settings
          </button>
        </div>
      </div>

      <p className="flex items-center gap-2 font-body text-body-sm text-on-surface-variant">
        <Settings2 className="h-4 w-4" aria-hidden="true" />
        Storefront configuration is controlled in the Next.js application until the backend supports settings.
      </p>
    </div>
  );
}
