'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Boxes,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquare,
  Settings,
  ShoppingBag,
  Store,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { logoutAdmin } from '@/app/admin/actions';

interface SidebarItem {
  label: string;
  href: string;
  icon: LucideIcon;
  count?: number;
}

export default function AdminSidebar({ productCount }: { productCount: number }) {
  const pathname = usePathname();
  const items: SidebarItem[] = [
    { label: 'Overview', href: '/admin', icon: LayoutDashboard },
    { label: 'Products', href: '/admin/products', icon: Boxes, count: productCount },
    { label: 'Orders', href: '/admin/orders', icon: ShoppingBag },
    { label: 'Customers', href: '/admin/customers', icon: Users },
    { label: 'Reviews', href: '/admin/reviews', icon: MessageSquare },
    { label: 'Enquiries', href: '/admin/enquiries', icon: Mail },
    { label: 'Sales Reports', href: '/admin/reports', icon: BarChart3 },
    { label: 'Store Settings', href: '/admin/settings', icon: Settings },
  ];

  return (
    <aside className="w-full shrink-0 flex flex-col justify-between bg-brand-black text-on-brand-black lg:w-64">
      <div className="p-gutter-lg">
        <div className="mb-8">
          <span className="font-headline text-title-lg text-on-brand-black">
            ATHITHI <span className="text-primary">ACHAR</span>
          </span>
          <p className="font-label text-label-sm text-outline-variant">Admin Control Center</p>
        </div>
        <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
          {items.map(({ label, href, icon: Icon, count }) => {
            const active = href === '/admin' ? pathname === '/admin' : pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 font-label text-label-lg transition-colors ${
                  active ? 'bg-primary text-on-primary' : 'text-outline-variant hover:bg-dark-surface'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                {label}
                {typeof count === 'number' && <span className="tabular-nums">({count})</span>}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="flex flex-row gap-2 border-t border-dark-surface p-gutter-lg lg:flex-col">
        <Link
          href="/"
          className="flex w-full items-center justify-center gap-2 rounded-full border border-outline px-4 py-2.5 font-label text-label-lg text-on-brand-black hover:border-primary hover:bg-primary"
        >
          <Store className="h-4 w-4" aria-hidden="true" />
          View Storefront
        </Link>
        <form action={logoutAdmin}>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-full border border-outline px-4 py-2.5 font-label text-label-lg text-on-brand-black hover:border-primary hover:bg-primary"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Logout
          </button>
        </form>
      </div>
    </aside>
  );
}
