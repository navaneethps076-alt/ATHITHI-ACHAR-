'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

function isProtectedAdmin(pathname: string) {
  return pathname.startsWith('/admin') && pathname !== '/admin/login';
}

function logoutKeepalive() {
  try {
    const body = new Blob([], { type: 'application/json' });
    if (navigator.sendBeacon('/api/admin/logout', body)) return;
  } catch {}
  void fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin', keepalive: true }).catch(() => {});
}

export default function AdminSessionGuard() {
  const pathname = usePathname();
  const prev = useRef(pathname);

  useEffect(() => {
    const was = isProtectedAdmin(prev.current);
    const now = isProtectedAdmin(pathname);
    if (was && !now) logoutKeepalive();
    prev.current = pathname;
  }, [pathname]);

  useEffect(() => {
    const onPageHide = () => {
      if (isProtectedAdmin(window.location.pathname)) logoutKeepalive();
    };
    window.addEventListener('pagehide', onPageHide);
    return () => window.removeEventListener('pagehide', onPageHide);
  }, []);

  return null;
}
