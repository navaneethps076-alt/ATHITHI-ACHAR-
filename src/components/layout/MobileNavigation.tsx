'use client';

import Link from 'next/link';

interface LinkItem {
  href: string;
  label: string;
}

export default function MobileNavigation({
  open,
  pathname,
  links,
  onClose,
}: {
  open: boolean;
  pathname: string;
  links: LinkItem[];
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div className="border-t border-dark-surface bg-brand-black px-gutter-md py-gutter-md lg:hidden">
      <nav className="flex flex-col gap-gutter-xs">
        {links.map((link) => {
          const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onClose}
              className={`rounded-md px-4 py-2.5 font-label text-label-lg ${
                active ? 'bg-primary text-on-primary' : 'text-on-brand-black hover:bg-dark-surface'
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
