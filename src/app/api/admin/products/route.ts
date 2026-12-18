import { NextResponse } from 'next/server';
import { isAdminApiRequest } from '@/lib/admin-auth';
import { submitProductToBackend } from '@/lib/api';
import { isRequired } from '@/lib/validations';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const configuredPassword = process.env.ADMIN_PASSWORD;
  const providedPassword = request.headers.get('x-admin-password') || '';

  if (!configuredPassword) {
    return NextResponse.json({ success: false, error: 'Admin access is not configured on this server.' }, { status: 503 });
  }
  if (!(await isAdminApiRequest(providedPassword))) {
    return NextResponse.json({ success: false, error: 'Invalid administrator credentials.' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      product_name?: string;
      category?: string;
      description?: string;
      weight?: string;
      price?: number;
      image_url?: string;
    };
    const product_name = String(body.product_name || '').trim();
    const category = String(body.category || '').trim();
    const description = String(body.description || '').trim();
    const weight = String(body.weight || '100g,500g,1kg').trim();
    const image_url = String(body.image_url || '').trim();
    const price = Number(body.price);

    if (!isRequired(product_name, 2) || !isRequired(category, 2) || !isRequired(description, 5) || !isRequired(weight) || !Number.isFinite(price) || price <= 0 || !isRequired(image_url, 5)) {
      return NextResponse.json({ success: false, error: 'Please complete all product fields correctly.' }, { status: 400 });
    }

    const product_id = await submitProductToBackend({ product_name, category, description, weight, price, image_url });
    return NextResponse.json({ success: true, data: { product_id } });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unable to add product.' },
      { status: 502 },
    );
  }
}
