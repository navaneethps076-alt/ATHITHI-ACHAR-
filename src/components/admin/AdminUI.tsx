import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { ArrowUpRight } from 'lucide-react';

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: { label: string; href: string };
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <span className="font-label text-label-sm uppercase tracking-widest text-primary">{eyebrow}</span>
        <h1 className="mt-1 font-headline text-headline-lg text-on-surface">{title}</h1>
        {description && <p className="mt-1 font-body text-body-md text-on-surface-variant">{description}</p>}
      </div>
      {action && (
        <Link
          href={action.href}
          className="inline-flex items-center gap-2 rounded-full border border-outline px-5 py-2.5 font-label text-label-md text-on-surface hover:bg-surface"
        >
          {action.label}
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

export function AdminStatCard({
  label,
  value,
  icon: Icon,
  emphasized = false,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  emphasized?: boolean;
}) {
  return (
    <div className="rounded-xl border border-outline-variant bg-surface p-gutter-md">
      <Icon className="mb-gutter-sm h-5 w-5 text-primary" aria-hidden="true" />
      <p className="font-label text-label-sm text-on-surface-variant">{label}</p>
      <p className={`mt-1 font-headline text-headline-md tabular-nums ${emphasized ? 'text-primary' : 'text-on-surface'}`}>{value}</p>
    </div>
  );
}

export function AdminCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-outline-variant bg-surface p-gutter-lg ${className}`}>{children}</div>;
}

export function AdminNotice({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-outline-variant bg-primary-container px-gutter-lg py-gutter-md font-body text-body-md text-on-primary-container">
      {children}
    </div>
  );
}

export function AdminEmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="rounded-xl border border-outline-variant bg-surface p-gutter-xl text-center">
      <p className="font-title text-title-md text-on-surface">{title}</p>
      {description && <p className="mt-1 font-body text-body-md text-on-surface-variant">{description}</p>}
    </div>
  );
}

export function AdminFilterPill({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-1.5 rounded-full font-label text-label-sm transition-colors ${
        active ? 'bg-brand-black text-on-brand-black' : 'border border-outline-variant bg-surface text-on-surface hover:border-primary'
      }`}
    >
      {children}
    </button>
  );
}
