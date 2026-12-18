'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { ADMIN_COOKIE_NAME, getAdminToken, requireAdmin, safeEqual } from '@/lib/admin-auth';
import { submitProductToBackend } from '@/lib/api';
import { isRequired } from '@/lib/validations';

export async function loginAdmin(formData: FormData) {
  const configuredPassword = process.env.ADMIN_PASSWORD;
  if (!configuredPassword) {
    redirect('/admin/login?error=config');
  }

  const providedPassword = String(formData.get('password') || '');
  if (!safeEqual(providedPassword, configuredPassword)) {
    redirect('/admin/login?error=invalid');
  }

  const cookieStore = await cookies();
  cookieStore.set({
    name: ADMIN_COOKIE_NAME,
    value: getAdminToken(configuredPassword),
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 8,
  });
  redirect('/admin');
}

export async function logoutAdmin() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  redirect('/admin/login');
}

export async function addProductAdmin(formData: FormData) {
  await requireAdmin();

  const product_name = String(formData.get('product_name') || '').trim();
  const category = String(formData.get('category') || '').trim();
  const description = String(formData.get('description') || '').trim();
  const weight = String(formData.get('weight') || '').trim();
  const image_url = String(formData.get('image_url') || '').trim();
  const price = Number(formData.get('price'));

  if (
    !isRequired(product_name, 2) ||
    !isRequired(category, 2) ||
    !isRequired(description, 5) ||
    !isRequired(weight) ||
    !isRequired(image_url, 5) ||
    !Number.isFinite(price) ||
    price <= 0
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
