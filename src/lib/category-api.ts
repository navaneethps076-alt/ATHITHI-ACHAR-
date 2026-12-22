import { createHash } from 'node:crypto';
import type { Category } from '@/types';
import { getAppsScriptUrl } from './api';

function getAdminKey(): string {
  const override = (process.env.APPS_SCRIPT_ADMIN_KEY || '').trim();
  if (override) return override;
  const password = process.env.ADMIN_PASSWORD || '';
  if (!password) {
    throw new Error('Admin password is not configured on this server.');
  }
  return createHash('sha256').update(`athithi-category-admin-v1:${password}`).digest('hex');
}

async function parseResponse(response: Response): Promise<Category | Category[] | { valid?: boolean; logged_out?: boolean }> {
  const text = await response.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('The backend returned an invalid response. Please try again.');
  }
  if (!parsed || typeof parsed !== 'object' || !('success' in parsed)) {
    throw new Error('Unexpected response from the backend.');
  }
  const body = parsed as { success: boolean; data?: unknown; error?: string };
  if (!body.success) throw new Error(body.error || 'The backend request was rejected.');
  return body.data as Category | Category[] | { valid?: boolean; logged_out?: boolean };
}

async function appsScriptGetCategory(action: string): Promise<Category | Category[] | { valid?: boolean; logged_out?: boolean }> {
  const url = new URL(getAppsScriptUrl());
  url.searchParams.set('action', action);
  let response: Response;
  try {
    response = await fetch(url.toString(), { method: 'GET', redirect: 'follow', cache: 'no-store' });
  } catch {
    throw new Error('Unable to reach the Google Sheets backend.');
  }
  if (!response.ok) throw new Error(`Backend returned HTTP ${response.status}.`);
  return parseResponse(response);
}

async function appsScriptPostCategory(payload: Record<string, unknown>): Promise<Category | Category[] | { valid?: boolean; logged_out?: boolean }> {
  let response: Response;
  try {
    response = await fetch(getAppsScriptUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      redirect: 'follow',
      cache: 'no-store',
    });
  } catch {
    throw new Error('Unable to reach the Google Sheets backend.');
  }
  if (!response.ok) throw new Error(`Backend returned HTTP ${response.status}.`);
  return parseResponse(response);
}

function normalizeCategory(value: unknown): Category | null {
  if (!value || typeof value !== 'object') return null;
  const item = value as Record<string, unknown>;
  const category_name = String(item.category_name || '').trim();
  if (!category_name) return null;
  return {
    category_id: String(item.category_id || '').trim(),
    category_name,
    product_count: Number(item.product_count || 0),
  };
}

export async function fetchCategoriesFromBackend(): Promise<Category[]> {
  const data = await appsScriptGetCategory('getcategories');
  if (!Array.isArray(data)) return [];
  return data.map(normalizeCategory).filter((item): item is Category => Boolean(item));
}

export async function addCategoryInBackend(category_name: string): Promise<Category> {
  const data = await appsScriptPostCategory({ action: 'addcategory', admin_key: getAdminKey(), category_name });
  const category = normalizeCategory(data);
  if (!category) throw new Error('Category was not confirmed by the backend.');
  return category;
}

export async function updateCategoryInBackend(category_id: string, category_name: string): Promise<Category> {
  const data = await appsScriptPostCategory({ action: 'updatecategory', admin_key: getAdminKey(), category_id, category_name });
  const category = normalizeCategory(data);
  if (!category) throw new Error('Category update was not confirmed by the backend.');
  return category;
}

export async function deleteCategoryInBackend(category_id: string): Promise<Category> {
  const data = await appsScriptPostCategory({ action: 'deletecategory', admin_key: getAdminKey(), category_id });
  const category = normalizeCategory(data);
  if (!category) throw new Error('Category deletion was not confirmed by the backend.');
  return category;
}
