import { NextResponse } from 'next/server';
import { isAdminApiRequest } from '@/lib/admin-auth';
import { deleteProductInBackend, submitProductToBackend, updateProductInBackend } from '@/lib/api';
import { isRequired } from '@/lib/validations';

export const dynamic = 'force-dynamic';

function unauthorized() {
  return NextResponse.json({ success: false, error: 'Invalid administrator credentials.' }, { status: 401 });
}

function notConfigured() {
  return NextResponse.json({ success: false, error: 'Admin access is not configured on this server.' }, { status: 503 });
}

async function ensureAdmin() {
  if (!process.env.ADMIN_PASSWORD_HASH && !process.env.ADMIN_PASSWORD) return notConfigured();
  if (!(await isAdminApiRequest())) return unauthorized();
  return null;
}

function parseProduct(body: Record<string, unknown>) {
  const product_name = String(body.product_name || '').trim();
  const category = String(body.category || '').trim();
  const description = String(body.description || '').trim();
  const weight = String(body.weight || '100g,500g,1kg').trim();
  const image_url = String(body.image_url || '').trim();
  const price = Number(body.price);
  if (!isRequired(product_name, 2) || !isRequired(category, 2) || !isRequired(description, 5) || !isRequired(weight) || !Number.isFinite(price) || price <= 0 || !isRequired(image_url, 5)) {
    return null;
  }
  return { product_name, category, description, weight, price, image_url };
}

export async function POST(request: Request) {
  const authError = await ensureAdmin();
  if (authError) return authError;

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const product = parseProduct(body);
    if (!product) {
      return NextResponse.json({ success: false, error: 'Please complete all product fields correctly.' }, { status: 400 });
    }

    const product_id = await submitProductToBackend(product);
    return NextResponse.json({ success: true, data: { product_id } });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unable to add product.' },
      { status: 502 },
    );
  }
}

export async function PATCH(request: Request) {
  const authError = await ensureAdmin();
  if (authError) return authError;

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const product_id = String(body.product_id || '').trim();
    const product = parseProduct(body);
    if (!product_id || !product) {
      return NextResponse.json({ success: false, error: 'Please complete all product fields correctly.' }, { status: 400 });
    }

    const updatedId = await updateProductInBackend({ product_id, ...product });
    return NextResponse.json({ success: true, data: { product_id: updatedId } });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unable to update product.' },
      { status: 502 },
    );
  }
}

export async function DELETE(request: Request) {
  const authError = await ensureAdmin();
  if (authError) return authError;

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const product_id = String(body.product_id || '').trim();
    if (!product_id) {
      return NextResponse.json({ success: false, error: 'Product ID is required.' }, { status: 400 });
    }

    const deletedId = await deleteProductInBackend(product_id);
    return NextResponse.json({ success: true, data: { product_id: deletedId } });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unable to delete product.' },
      { status: 502 },
    );
  }
}
