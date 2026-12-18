import ReviewsClient from '@/components/reviews/ReviewsClient';
import { fetchProductsFromBackend, fetchReviewsFromBackend } from '@/lib/api';
import type { Product, Review } from '@/types';

export const dynamic = 'force-dynamic';

export default async function ReviewsPage() {
  const [reviews, products] = await Promise.all([
    fetchReviewsFromBackend().catch((): Review[] => []),
    fetchProductsFromBackend().catch((): Product[] => []),
  ]);

  return <ReviewsClient initialReviews={reviews} productNames={products.map((p) => p.product_name)} />;
}
