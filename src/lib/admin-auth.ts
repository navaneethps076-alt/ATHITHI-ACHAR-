import { createHmac, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export const ADMIN_COOKIE_NAME = 'athithi_admin_session';
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours (session cookie; cleared on logout and browser close)

const ADMIN_TOKEN_MESSAGE = 'athithi-achar-admin-session';

function safeEqualString(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.length !== rightBuffer.length) return false;
  return timingSafeEqual(leftBuffer, rightBuffer);
}

function getConfiguredPasswordHash(): string {
  const hash = (process.env.ADMIN_PASSWORD_HASH || '').trim();
  if (!hash) return '';
  const parts = hash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt' || !parts[1] || !parts[2]) return '';
  return hash;
}

function getConfiguredPassword(): string {
  return process.env.ADMIN_PASSWORD || '';
}

function getAuthSecret(): string {
  const hash = getConfiguredPasswordHash();
  if (hash) return hash;
  const password = getConfiguredPassword();
  if (password) return `plain:${password}`;
  return '';
}

export function isAdminPasswordConfigured(): boolean {
  return Boolean(getAuthSecret());
}

export function verifyAdminPassword(password: string): boolean {
  if (!password) return false;
  const configuredHash = getConfiguredPasswordHash();
  if (configuredHash) {
    const [, salt, expected] = configuredHash.split('$');
    const actual = scryptSync(password, salt, 64).toString('hex');
    return safeEqualString(actual, expected);
  }
  const configuredPassword = getConfiguredPassword();
  if (!configuredPassword) return false;
  return safeEqualString(password, configuredPassword);
}

function signSession(expiresAt: number): string {
  const secret = getAuthSecret();
  return createHmac('sha256', secret).update(`${ADMIN_TOKEN_MESSAGE}.${expiresAt}`).digest('hex');
}

export function createAdminSessionValue(): string {
  const expiresAt = Date.now() + ADMIN_SESSION_MAX_AGE * 1000;
  return `${expiresAt}.${signSession(expiresAt)}`;
}

export function verifyAdminSessionValue(value: string): boolean {
  if (!isAdminPasswordConfigured() || !value) return false;
  const [expiresAtRaw, sig] = value.split('.');
  if (!expiresAtRaw || !sig || !/^\d+$/.test(expiresAtRaw)) return false;
  const expiresAt = Number(expiresAtRaw);
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) return false;
  const expected = signSession(expiresAt);
  return safeEqualString(sig, expected);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  if (!isAdminPasswordConfigured()) return false;
  const cookieStore = await cookies();
  const value = cookieStore.get(ADMIN_COOKIE_NAME)?.value || '';
  if (!value) return false;
  return verifyAdminSessionValue(value);
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdminAuthenticated())) {
    redirect('/admin/login');
  }
}

export async function isAdminApiRequest(): Promise<boolean> {
  return isAdminAuthenticated();
}
