import { NextResponse } from 'next/server';
import { fetchReviewsFromBackend, submitReviewToBackend } from '@/lib/api';
import { isRequired, isValidRating } from '@/lib/validations';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await fetchReviewsFromBackend();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unable to load reviews.' },
      { status: 502 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      customer_name?: string;
      product_name?: string;
      rating?: number;
      review?: string;
    };
    const customer_name = String(body.customer_name || '').trim();
    const product_name = String(body.product_name || '').trim();
    const rating = Number(body.rating);
    const review = String(body.review || '').trim();

    if (!isRequired(customer_name, 2) || !isRequired(product_name, 2) || !isRequired(review, 5) || !isValidRating(rating)) {
      return NextResponse.json({ success: false, error: 'Please complete all review fields correctly.' }, { status: 400 });
    }

    const review_id = await submitReviewToBackend({ customer_name, product_name, rating, review });
    return NextResponse.json({ success: true, data: { review_id } });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unable to submit review.' },
      { status: 502 },
    );
  }
}
