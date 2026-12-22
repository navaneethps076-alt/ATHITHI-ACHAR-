import { NextResponse } from 'next/server';
import { isAdminApiRequest } from '@/lib/admin-auth';
import { addCategoryInBackend, deleteCategoryInBackend, updateCategoryInBackend } from '@/lib/category-api';
import { isRequired } from '@/lib/validations';

export const dynamic = 'force-dynamic';

async function ensureAdmin() {
  if (!(await isAdminApiRequest())) {
    return NextResponse.json({ success: false, error: 'Invalid administrator credentials.' }, { status: 401 });
  }
  return null;
}

export async function POST(request: Request) {
  const authError = await ensureAdmin();
  if (authError) return authError;
  try {
    const body = (await request.json()) as { category_name?: string };
    const category_name = String(body.category_name || '').trim();
    if (!isRequired(category_name, 2)) {
      return NextResponse.json({ success: false, error: 'Enter a category name.' }, { status: 400 });
    }
    const category = await addCategoryInBackend(category_name);
    return NextResponse.json({ success: true, data: category });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unable to add category.' },
      { status: 502 },
    );
  }
}

export async function PATCH(request: Request) {
  const authError = await ensureAdmin();
  if (authError) return authError;
  try {
    const body = (await request.json()) as { category_id?: string; category_name?: string };
    const category_id = String(body.category_id || '').trim();
    const category_name = String(body.category_name || '').trim();
    if (!category_id || !isRequired(category_name, 2)) {
      return NextResponse.json({ success: false, error: 'Enter a valid category name.' }, { status: 400 });
    }
    const category = await updateCategoryInBackend(category_id, category_name);
    return NextResponse.json({ success: true, data: category });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unable to update category.' },
      { status: 502 },
    );
  }
}

export async function DELETE(request: Request) {
  const authError = await ensureAdmin();
  if (authError) return authError;
  try {
    const body = (await request.json()) as { category_id?: string };
    const category_id = String(body.category_id || '').trim();
    if (!category_id) {
      return NextResponse.json({ success: false, error: 'Category ID is required.' }, { status: 400 });
    }
    const category = await deleteCategoryInBackend(category_id);
    return NextResponse.json({ success: true, data: category });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unable to delete category.' },
      { status: 502 },
    );
  }
}
