'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { Instagram, Mail, MessageCircle } from 'lucide-react';
import { useToast } from '@/context/ToastContext';

const quickLinks = [
  { href: '/', label: 'Home Page' },
  { href: '/shop', label: 'Shop / All Products' },
  { href: '/my-orders', label: 'My Orders' },
  { href: '/reviews', label: 'Reviews' },
  { href: '/contact', label: 'Contact Us' },
];

export default function Footer() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');

  function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) return;
    showToast('Thank you for subscribing to Athithi Achar!');
    setEmail('');
  }

  return (
    <footer className="border-t border-dark-surface bg-brand-black text-on-brand-black">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-gutter-xl px-gutter-md py-12 sm:px-gutter-lg md:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <svg className="h-8 w-8 shrink-0 text-primary" viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <path d="M20 5C16.5 11.5 16.5 19.5 20 26C23.5 19.5 23.5 11.5 20 5Z" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.25" />
              <path d="M20 26C13.5 23.5 8 18 6 11C12.5 11.5 17.5 16.5 20 26Z" stroke="currentColor" strokeWidth="2" />
              <path d="M20 26C26.5 23.5 32 18 34 11C27.5 11.5 22.5 16.5 20 26Z" stroke="currentColor" strokeWidth="2" />
            </svg>
            <span className="font-headline text-title-lg text-on-brand-black">ATHITHI <span className="text-primary-container">ACHAR</span></span>
          </div>
          <p className="font-headline italic text-body-md text-outline-variant">Taste Beyond Tradition.</p>
          <p className="font-body text-body-md text-outline-variant">Authentic Kerala homemade pickles crafted with pure ingredients.</p>
        </div>

        <div>
          <h3 className="mb-gutter-md font-title text-title-md text-on-brand-black">Quick Links</h3>
          <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-outline-variant">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition-colors hover:text-on-brand-black">{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-gutter-md font-title text-title-md text-on-brand-black">Follow Us</h3>
          <div className="flex items-center gap-gutter-sm">
            <Link href="/contact" aria-label="Instagram" className="flex h-10 w-10 items-center justify-center rounded-full bg-dark-surface text-on-brand-black transition-colors hover:bg-primary">
              <Instagram className="h-5 w-5" aria-hidden="true" />
            </Link>
            <Link href="/contact" aria-label="WhatsApp" className="flex h-10 w-10 items-center justify-center rounded-full bg-dark-surface text-on-brand-black transition-colors hover:bg-primary">
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </Link>
            <Link href="/contact" aria-label="Email" className="flex h-10 w-10 items-center justify-center rounded-full bg-dark-surface text-on-brand-black transition-colors hover:bg-primary">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div>
          <h3 className="mb-gutter-md font-title text-title-md text-on-brand-black">Subscribe to Our Newsletter</h3>
          <p className="mb-gutter-sm font-body text-body-md text-outline-variant">Get updates on new batches and seasonal pickles.</p>
          <form onSubmit={subscribe} className="flex items-center gap-gutter-sm">
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Your Email Address"
              aria-label="Your Email Address"
              className="w-full rounded border border-outline bg-dark-surface px-3 py-2 font-body text-body-md text-on-brand-black placeholder:text-outline-variant focus:border-primary focus:ring-1 focus:ring-primary"
            />
            <button type="submit" className="shrink-0 rounded bg-primary px-4 py-2 font-label text-label-lg text-on-primary transition-colors hover:bg-primary-deep">
              Subscribe
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-dark-surface">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-gutter-sm px-gutter-md py-gutter-md font-label text-label-sm text-outline-variant sm:flex-row sm:px-gutter-lg">
          <span>© 2026 Athithi Achar. All Rights Reserved.</span>
          <div className="flex items-center gap-gutter-md">
            <Link href="/contact" className="hover:text-on-brand-black">Privacy Policy</Link>
            <Link href="/contact" className="hover:text-on-brand-black">Terms &amp; Conditions</Link>
            <Link href="/contact" className="hover:text-on-brand-black">Shipping Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
