'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatInr } from '@/lib/admin-data';
import type { DailySalesEntry } from '@/types/admin';

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function monthLabel(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
}

function fullDateLabel(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
}

export default function AdminDailyCalendar({ entries }: { entries: DailySalesEntry[] }) {
  const latestDate = entries.length ? entries[entries.length - 1].date : new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState(latestDate);
  const [month, setMonth] = useState(() => new Date(`${latestDate}T00:00:00Z`));

  const byDate = useMemo(() => new Map(entries.map((entry) => [entry.date, entry])), [entries]);
  const selected = byDate.get(selectedDate);

  const firstDay = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), 1));
  const leadingBlanks = firstDay.getUTCDay();
  const daysInMonth = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0)).getUTCDate();
  const cells = [
    ...Array.from({ length: leadingBlanks }, (_, index) => `blank-${index}`),
    ...Array.from({ length: daysInMonth }, (_, index) =>
      new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), index + 1)).toISOString().slice(0, 10),
    ),
  ];

  function changeMonth(offset: number) {
    const next = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + offset, 1));
    setMonth(next);
    setSelectedDate(next.toISOString().slice(0, 10));
  }

  return (
    <div className="rounded-xl border border-outline-variant bg-surface p-gutter-lg">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-headline-md">Daily Sales &amp; Order Calendar</h2>
          <p className="mt-1 font-body text-body-md text-on-surface-variant">Select a date to inspect recorded orders and sales.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => changeMonth(-1)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant hover:bg-surface-container-low"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="min-w-36 text-center font-title text-title-md">{monthLabel(month)}</span>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => changeMonth(1)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant hover:bg-surface-container-low"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <input
            type="date"
            aria-label="Jump to date"
            value={selectedDate}
            onChange={(event) => {
              if (!event.target.value) return;
              setSelectedDate(event.target.value);
              setMonth(new Date(`${event.target.value}T00:00:00Z`));
            }}
            className="rounded-full border border-outline-variant bg-surface px-3 py-1.5 font-label text-label-sm focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-gutter-lg xl:grid-cols-12">
        <div className="xl:col-span-7">
          <div className="mb-2 grid grid-cols-7 gap-1.5 text-center font-label text-label-sm text-on-surface-variant">
            {weekdays.map((day) => <span key={day}>{day}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((cell) => {
              if (cell.startsWith('blank-')) {
                return <div key={cell} className="h-14 rounded-lg bg-surface-container-low/40 sm:h-16" />;
              }
              const entry = byDate.get(cell);
              const active = selectedDate === cell;
              return (
                <button
                  key={cell}
                  type="button"
                  aria-label={`${fullDateLabel(cell)}${entry ? `, ${formatInr(entry.sales)}` : ', no recorded sales'}`}
                  onClick={() => setSelectedDate(cell)}
                  className={`flex h-14 flex-col justify-between rounded-lg border p-1.5 text-left transition-colors sm:h-16 ${
                    active
                      ? 'border-primary bg-primary text-on-primary shadow-sm'
                      : entry
                        ? 'border-outline-variant bg-surface text-on-surface hover:border-primary'
                        : 'border-outline-variant/60 bg-surface-container-low/60 text-on-surface-variant hover:border-outline'
                  }`}
                >
                  <span className="font-label text-label-sm font-semibold tabular-nums">{Number(cell.slice(-2))}</span>
                  {entry ? (
                    <>
                      <span className={`hidden font-label text-label-sm tabular-nums sm:inline ${active ? 'text-on-primary' : 'text-primary'}`}>
                        {formatInr(entry.sales)}
                      </span>
                      <span className={`h-2 w-2 rounded-full sm:hidden ${active ? 'bg-on-primary' : 'bg-primary'}`} />
                    </>
                  ) : (
                    <span className="text-label-sm">—</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-gutter-md rounded-xl border border-outline-variant bg-surface-container-low p-gutter-lg xl:col-span-5">
          <div className="flex items-center justify-between gap-2 border-b border-outline-variant pb-3">
            <div>
              <p className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">Daily Report</p>
              <h3 className="font-headline text-title-lg">{fullDateLabel(selectedDate)}</h3>
            </div>
            <span className="rounded-full bg-brand-black px-3 py-1 font-label text-label-sm text-on-brand-black">
              {selected ? `${selected.orders} Order${selected.orders === 1 ? '' : 's'}` : 'No Orders'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 tabular-nums">
            <div className="rounded-lg border border-outline-variant bg-surface p-3">
              <p className="font-label text-label-sm text-on-surface-variant">Sales</p>
              <p className="mt-1 font-title text-title-md text-primary">{formatInr(selected?.sales || 0)}</p>
            </div>
            <div className="rounded-lg border border-outline-variant bg-surface p-3">
              <p className="font-label text-label-sm text-on-surface-variant">Orders</p>
              <p className="mt-1 font-title text-title-md">{selected?.orders || 0}</p>
            </div>
            <div className="rounded-lg border border-outline-variant bg-surface p-3">
              <p className="font-label text-label-sm text-on-surface-variant">Lines</p>
              <p className="mt-1 font-title text-title-md">{selected?.lines || 0}</p>
            </div>
          </div>

          <div>
            <h4 className="mb-2 font-label text-label-sm uppercase tracking-wider text-on-surface-variant">Day Breakdown</h4>
            {selected?.items.length ? (
              <div className="flex flex-col gap-2">
                {selected.items.map((item, index) => (
                  <div
                    key={`${item.label}-${index}`}
                    className="flex items-center justify-between rounded-lg border border-outline-variant bg-surface px-3 py-2 font-body text-body-md"
                  >
                    <span>{item.label}</span>
                    <span className="flex items-center gap-2 font-label text-label-md text-primary tabular-nums">
                      {formatInr(item.amount)}
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="font-body text-body-md text-on-surface-variant">No sales recorded on this date.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
