'use client';

import { LockKeyhole } from 'lucide-react';
import { loginAdmin } from '@/app/admin/actions';

function errorMessage(error?: string): string {
  if (error === 'invalid') return 'Invalid administrator password.';
  if (error === 'config') return 'Admin access is not configured on this server.';
  if (error) return decodeURIComponent(error);
  return '';
}

export default function AdminClient({ error }: { error?: string }) {
  const message = errorMessage(error);

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-black p-gutter-md text-on-brand-black">
      <form action={loginAdmin} className="w-full max-w-md rounded-xl border border-outline-variant bg-surface p-gutter-xl text-on-surface shadow-2xl">
        <span className="font-label text-label-sm uppercase tracking-widest text-primary">Private Portal • /admin</span>
        <h1 className="mt-2 font-headline text-headline-md">ATHITHI ACHAR</h1>
        <p className="mt-2 font-body text-body-md text-on-surface-variant">Sign in with your administrator password.</p>

        <label className="mt-gutter-lg block">
          <span className="mb-1 block font-label text-label-md uppercase tracking-wider text-outline">Password</span>
          <input
            type="password"
            id="adm-pass"
            name="password"
            autoComplete="current-password"
            className="w-full rounded border border-outline-variant px-4 py-2.5 font-body text-body-md"
            placeholder="Administrator password"
            required
          />
        </label>

        {message && <p role="alert" className="mt-gutter-sm font-body text-body-sm text-primary">{message}</p>}

        <button type="submit" className="mt-gutter-lg w-full rounded-full bg-primary px-6 py-3 font-label text-label-lg text-on-primary hover:bg-primary-deep">
          Login to Admin Dashboard
        </button>
        <p className="mt-gutter-md text-center font-body text-body-sm text-outline">The password is checked on the server and is never embedded in browser JavaScript.</p>
      </form>
    </div>
  );
}
