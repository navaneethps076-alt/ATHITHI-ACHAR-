import { NextResponse } from 'next/server';
import { fetchCategoriesFromBackend } from '@/lib/category-api';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await fetchCategoriesFromBackend();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unable to load categories.' },
      { status: 502 },
    );
  }
}
