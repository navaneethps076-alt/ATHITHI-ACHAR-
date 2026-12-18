import Hero from '@/components/home/Hero';
import TrustFeatures from '@/components/home/TrustFeatures';
import FeaturedProducts from '@/components/home/FeaturedProducts';
import AboutSection from '@/components/home/AboutSection';
import HomeReviews from '@/components/home/HomeReviews';
import { fetchProductsFromBackend, fetchReviewsFromBackend } from '@/lib/api';
import type { Product, Review } from '@/types';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [products, reviews] = await Promise.all([
    fetchProductsFromBackend().catch((): Product[] => []),
    fetchReviewsFromBackend().catch((): Review[] => []),
  ]);

  return (
    <>
      <Hero />
      <TrustFeatures />
      <FeaturedProducts products={products} />
      <AboutSection />
      <HomeReviews reviews={reviews} />
    </>
  );
}
