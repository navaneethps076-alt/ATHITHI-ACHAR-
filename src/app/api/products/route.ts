import { NextResponse } from 'next/server';
import { fetchProductsFromBackend } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await fetchProductsFromBackend();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unable to load products.' },
      { status: 502 },
    );
  }
}
