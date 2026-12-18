import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export const ADMIN_COOKIE_NAME = 'athithi_admin_session';

const ADMIN_TOKEN_MESSAGE = 'athithi-achar-admin';

export function safeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.length !== rightBuffer.length) return false;
  return timingSafeEqual(leftBuffer, rightBuffer);
}

export function getAdminToken(secret: string): string {
  return createHmac('sha256', secret).update(ADMIN_TOKEN_MESSAGE).digest('hex');
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const configuredPassword = process.env.ADMIN_PASSWORD;
  if (!configuredPassword) return false;
  const cookieStore = await cookies();
  return safeEqual(cookieStore.get(ADMIN_COOKIE_NAME)?.value || '', getAdminToken(configuredPassword));
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdminAuthenticated())) {
    redirect('/admin/login');
  }
}

export async function isAdminApiRequest(providedPassword: string): Promise<boolean> {
  const configuredPassword = process.env.ADMIN_PASSWORD;
  if (!configuredPassword) return false;
  if (safeEqual(providedPassword, configuredPassword)) return true;
  const cookieStore = await cookies();
  return safeEqual(cookieStore.get(ADMIN_COOKIE_NAME)?.value || '', getAdminToken(configuredPassword));
}
