'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { ADMIN_COOKIE_NAME, createAdminSessionValue, isAdminPasswordConfigured, requireAdmin, verifyAdminPassword } from '@/lib/admin-auth';
import { submitProductToBackend } from '@/lib/api';
import { isRequired } from '@/lib/validations';

export async function loginAdmin(formData: FormData) {
  if (!isAdminPasswordConfigured()) {
    redirect('/admin/login?error=config');
  }

  const providedPassword = String(formData.get('password') || '');
  if (!verifyAdminPassword(providedPassword)) {
    redirect('/admin/login?error=invalid');
  }

  const cookieStore = await cookies();
  cookieStore.set({
    name: ADMIN_COOKIE_NAME,
    value: createAdminSessionValue(),
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  });
  redirect('/admin');
}

export async function logoutAdmin() {
  const cookieStore = await cookies();
  cookieStore.set({
    name: ADMIN_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  redirect('/admin/login');
}

function parseSubmittedWeightOptions(raw: string): Array<{ weight: string; price: number }> {
  return raw
    .split(',')
    .map((token) => token.trim())
    .filter(Boolean)
    .map((token) => {
      const match = token.match(/^(.+?)(?:\s*[:=]\s*)(\d+(?:\.\d+)?)\s*$/);
      if (!match) return null;
      const weight = match[1].trim();
      const price = Number(match[2]);
      if (!weight || !Number.isFinite(price) || price < 0) return null;
      return { weight, price };
    })
    .filter((item): item is { weight: string; price: number } => Boolean(item));
}

export async function addProductAdmin(formData: FormData) {
  await requireAdmin();

  const product_name = String(formData.get('product_name') || '').trim();
  const category = String(formData.get('category') || '').trim();
  const description = String(formData.get('description') || '').trim();
  const weight = String(formData.get('weight') || '').trim();
  const image_url = String(formData.get('image_url') || '').trim();
  const rawPrice = Number(formData.get('price'));
  const weightOptions = parseSubmittedWeightOptions(weight);
  const hasEncodedWeights = weight.includes('=');
  const price = weightOptions.length > 0 ? weightOptions[0].price : rawPrice;
  const validWeightPricing = hasEncodedWeights
    ? weightOptions.length > 0 && weightOptions.every((item) => item.weight && Number.isFinite(item.price) && item.price >= 0)
    : Number.isFinite(rawPrice) && rawPrice > 0;

  if (
    !isRequired(product_name, 2) ||
    !isRequired(category, 2) ||
    !isRequired(description, 5) ||
    !isRequired(weight) ||
    !isRequired(image_url, 5) ||
    !validWeightPricing
  ) {
    redirect('/admin/products/new?error=invalid');
  }

  try {
    await submitProductToBackend({ product_name, category, description, weight, price, image_url });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to add product.';
    redirect(`/admin/products/new?error=${encodeURIComponent(message)}`);
  }

  revalidatePath('/admin');
  revalidatePath('/admin/products');
  redirect('/admin/products?added=1');
}
