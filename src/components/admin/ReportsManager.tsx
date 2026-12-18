'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, Copy, Table2, X } from 'lucide-react';
import AdminDailyCalendar from '@/components/admin/AdminDailyCalendar';
import { AdminEmptyState } from '@/components/admin/AdminUI';
import { formatInr } from '@/lib/admin-data';
import type { AdminProductSummary, DailySalesEntry } from '@/types/admin';

function csvCell(value: string | number): string {
  const text = String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

export default function ReportsManager({ entries, topProducts }: { entries: DailySalesEntry[]; topProducts: AdminProductSummary[] }) {
  const [csvOpen, setCsvOpen] = useState(false);
  const [copyMessage, setCopyMessage] = useState('');

  const csv = useMemo(() => {
    const rows: Array<Array<string | number>> = [['Date', 'Sales', 'Orders', 'Order Lines']];
    entries.forEach((entry) => rows.push([entry.date, entry.sales, entry.orders, entry.lines]));
    topProducts.forEach((product) => rows.push(['Top Product', product.name, product.lines, product.revenue]));
    return rows.map((row) => row.map(csvCell).join(',')).join('\n');
  }, [entries, topProducts]);

  async function copyCsv() {
    try {
      await navigator.clipboard.writeText(csv);
      setCopyMessage('CSV report copied to clipboard.');
    } catch {
      setCopyMessage('Clipboard access was blocked. Select and copy the text manually.');
    }
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-headline-md">Sales Report</h2>
          <p className="mt-1 font-body text-body-md text-on-surface-variant">All figures are calculated from live backend orders.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCopyMessage('');
            setCsvOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-full bg-brand-black px-6 py-2.5 font-label text-label-lg text-on-brand-black hover:bg-primary"
        >
          <Table2 className="h-4 w-4" aria-hidden="true" />
          View &amp; Copy CSV Report
        </button>
      </div>

      <AdminDailyCalendar entries={entries} />

      <div className="rounded-xl border border-outline-variant bg-surface p-gutter-lg">
        <h2 className="font-headline text-headline-md">Top Selling Varieties</h2>
        {topProducts.length ? (
          <div className="mt-gutter-md grid grid-cols-1 gap-gutter-md md:grid-cols-3">
            {topProducts.slice(0, 3).map((product) => (
              <div key={product.name} className="flex items-center justify-between rounded-lg border border-outline-variant p-4">
                <div>
                  <p className="font-title text-title-md">{product.name}</p>
                  <p className="font-label text-label-sm text-on-surface-variant">{product.lines} order line{product.lines === 1 ? '' : 's'}</p>
                </div>
                <span className="font-label text-label-lg text-primary tabular-nums">{formatInr(product.revenue)}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-gutter-md">
            <AdminEmptyState title="No product sales available" description="Top sellers appear once orders are recorded." />
          </div>
        )}
      </div>

      {csvOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-black/70 p-gutter-md">
          <div className="flex w-full max-w-2xl flex-col gap-4 rounded-xl border border-outline-variant bg-surface p-gutter-xl text-on-surface shadow-2xl">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-headline text-headline-md">Daily Sales CSV</h2>
              <button
                type="button"
                aria-label="Close CSV report"
                onClick={() => setCsvOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant hover:bg-surface-container-low"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <textarea readOnly rows={9} value={csv} className="w-full rounded border border-outline-variant bg-surface-container-low p-3 font-mono text-mono-md" />
            {copyMessage && <p className="font-body text-body-sm text-primary">{copyMessage}</p>}
            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setCsvOpen(false)}
                className="rounded-full border border-outline-variant px-6 py-2 font-label text-label-lg hover:bg-surface-container-low"
              >
                Close
              </button>
              <button
                type="button"
                onClick={copyCsv}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2 font-label text-label-lg text-on-primary hover:bg-primary-deep"
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copy CSV
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
