import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import AdminClient from '@/components/admin/AdminClient';
import { isAdminAuthenticated } from '@/lib/admin-auth';

export const metadata: Metadata = {
  title: 'Admin Login — ATHITHI ACHAR',
  description: 'Administrator access for the ATHITHI ACHAR store.',
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  if (await isAdminAuthenticated()) {
    redirect('/admin');
  }

  const params = await searchParams;
  const error = Array.isArray(params.error) ? params.error[0] : params.error;
  return <AdminClient error={error} />;
}
