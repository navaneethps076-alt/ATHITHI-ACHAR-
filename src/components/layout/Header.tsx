'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { Menu, Search, ShieldCheck, ShoppingCart, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import MobileNavigation from './MobileNavigation';

const links = [
  { href: '/', label: 'Home Page' },
  { href: '/shop', label: 'Shop / All Products' },
  { href: '/cart', label: 'Shopping Cart' },
  { href: '/my-orders', label: 'My Orders' },
  { href: '/reviews', label: 'Reviews' },
  { href: '/contact', label: 'Contact Us' },
];

function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex min-w-0 items-center gap-2 group">
      <svg
        className={`${compact ? 'w-8 h-8' : 'w-8 h-8 sm:w-9 sm:h-9'} shrink-0 text-primary-container`}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path d="M20 5C16.5 11.5 16.5 19.5 20 26C23.5 19.5 23.5 11.5 20 5Z" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.25" />
        <path d="M20 26C13.5 23.5 8 18 6 11C12.5 11.5 17.5 16.5 20 26Z" stroke="currentColor" strokeWidth="2" />
        <path d="M20 26C26.5 23.5 32 18 34 11C27.5 11.5 22.5 16.5 20 26Z" stroke="currentColor" strokeWidth="2" />
        <path d="M9 28C14 31 26 31 31 28" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      </svg>
      <div className="flex min-w-0 flex-col">
        <span className="font-headline text-title-lg leading-none tracking-wide text-on-brand-black">
          ATHITHI <span className="text-primary-container">ACHAR</span>
        </span>
        <span className="truncate font-headline text-label-sm italic tracking-wide text-outline-variant">Taste Beyond Tradition.</span>
      </div>
    </Link>
  );
}

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { count, hydrated } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = query.trim();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
    setSearchOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-dark-surface bg-brand-black text-on-brand-black">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-2 px-3 sm:px-gutter-lg">
        <BrandLogo />

        <nav aria-label="Main Navigation" className="hidden items-center gap-gutter-xs lg:flex">
          {links.map((link) => {
            const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap rounded-full px-3.5 py-2 font-label text-label-lg transition-colors duration-state-change ${
                  active ? 'bg-primary text-on-primary' : 'text-on-brand-black hover:text-primary-container'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search products"
            className="flex h-10 w-10 items-center justify-center rounded-full text-on-brand-black transition-colors duration-state-change hover:bg-dark-surface"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>
          <Link
            href="/cart"
            aria-label="Shopping Cart"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-on-brand-black transition-colors duration-state-change hover:bg-dark-surface"
          >
            <ShoppingCart className="h-5 w-5" aria-hidden="true" />
            <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 font-label text-label-sm tabular-nums text-on-primary">
              {hydrated ? count : 0}
            </span>
          </Link>
          <Link
            href="/admin/login"
            aria-label="Admin Login"
            title="Admin Login"
            className="flex h-9 w-9 items-center justify-center rounded-full text-on-brand-black transition-colors duration-state-change hover:bg-dark-surface sm:h-10 sm:w-10"
          >
            <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full text-on-brand-black hover:bg-dark-surface lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <MobileNavigation open={mobileOpen} pathname={pathname} links={links} onClose={() => setMobileOpen(false)} />

      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-brand-black/75 px-gutter-md pt-24" onClick={() => setSearchOpen(false)}>
          <div
            className="w-full max-w-xl rounded-xl border border-outline-variant bg-surface p-gutter-lg text-on-surface shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-gutter-md flex items-center justify-between">
              <h3 className="font-headline text-headline-md">Search Pickles</h3>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-surface-container-low"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={submitSearch} className="flex gap-gutter-sm">
              <input
                autoFocus
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search Mango, Prawn, Tender Mango..."
                className="w-full rounded border border-outline-variant px-4 py-2.5 font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary"
              />
              <button type="submit" className="rounded-full bg-primary px-6 py-2.5 font-label text-label-lg text-on-primary hover:bg-primary-deep">
                Search
              </button>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
