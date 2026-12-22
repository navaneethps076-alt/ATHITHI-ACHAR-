import type { Product } from '@/types';

export const DELIVERY_CHARGE = 60;
export const FREE_DELIVERY_THRESHOLD = 999;

export const LOCAL_PRODUCT_IMAGES: Record<string, string> = {
  'mango pickle': '/images/mango-pickle.png',
  'lemon pickle': '/images/lemon-pickle.png',
  'garlic pickle': '/images/garlic-pickle.png',
  'dates pickle': '/images/dates-pickle.png',
  'nellikka pickle': '/images/nellikka-pickle.png',
  'prawn pickle': '/images/prawn-pickle.png',
  'fish pickle': '/images/fish-pickle.png',
  'beef pickle': '/images/beef-pickle.png',
  'beetroot pickle': '/images/beetroot-pickle.png',
  'tender mango pickle': '/images/tender-mango-pickle.png',
  'pineapple pickle': '/images/pineapple-pickle.png',
};

export function localProductImage(name: string): string {
  return LOCAL_PRODUCT_IMAGES[name.trim().toLowerCase()] || '/images/mango-pickle.png';
}

export function stitchProductImage(name: string): string | null {
  return LOCAL_PRODUCT_IMAGES[name.trim().toLowerCase()] || null;
}

export const FEATURED_PRODUCT_NAMES = ['Mango Pickle', 'Lemon Pickle', 'Garlic Pickle', 'Tender Mango Pickle'];

export const FEATURED_PRODUCT_RATINGS: Record<string, { rating: number; reviewsCount: number }> = {
  'Mango Pickle': { rating: 4.8, reviewsCount: 1200 },
  'Lemon Pickle': { rating: 4.8, reviewsCount: 980 },
  'Garlic Pickle': { rating: 4.9, reviewsCount: 740 },
  'Tender Mango Pickle': { rating: 4.8, reviewsCount: 742 },
};

export function cleanImageUrl(url: string | undefined | null, productName?: string): string {
  if (!url) return productName ? localProductImage(productName) : '/images/mango-pickle.png';
  const trimmed = url.trim();
  if (!trimmed) return productName ? localProductImage(productName) : '/images/mango-pickle.png';
  return trimmed;
}

export function parsePrice(price: string | number): number {
  if (typeof price === 'number') return Number.isFinite(price) ? price : 0;
  const match = String(price).replace(/,/g, '').match(/\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : 0;
}

export function inr(amount: number): string {
  return `₹${amount}`;
}

export type WeightPriceOption = { weight: string; price: number };

function parseWeightToken(token: string): { weight: string; price: number | null } | null {
  const raw = String(token || '').trim();
  if (!raw) return null;
  const match = raw.match(/^(.+?)(?:\s*[:=]\s*|\s+)(\d+(?:\.\d+)?)\s*$/);
  if (match) {
    const weight = match[1].trim();
    const price = Number(match[2]);
    if (weight && Number.isFinite(price)) return { weight, price };
  }
  return { weight: raw, price: null };
}

function parsePriceList(value: string | number | undefined): number[] {
  if (typeof value === 'number') return Number.isFinite(value) ? [value] : [];
  const raw = String(value || '').trim();
  if (!raw) return [];
  const matches = raw.match(/\d+(?:\.\d+)?/g);
  if (!matches) return [];
  return matches.map((item) => Number(item)).filter((item) => Number.isFinite(item));
}

export function parseWeightOptions(weight: string, fallbackPrice?: string | number): WeightPriceOption[] {
  const tokens = String(weight || '')
    .split(',')
    .map((token) => parseWeightToken(token))
    .filter((item): item is { weight: string; price: number | null } => Boolean(item?.weight));

  const explicitPrices = tokens.every((item) => item.price !== null);
  const prices = parsePriceList(fallbackPrice);
  const fallback = prices[0] ?? 0;

  return tokens.map((item, index) => ({
    weight: item.weight,
    price: item.price ?? prices[index] ?? (explicitPrices ? fallback : fallback),
  }));
}

export function parseWeights(weight: string): string[] {
  return parseWeightOptions(weight).map((item) => item.weight);
}

export function getProductPriceForWeight(product: Pick<Product, 'weight' | 'price'>, selectedWeight?: string): number {
  const options = parseWeightOptions(product.weight, product.price);
  if (!options.length) return parsePrice(product.price);
  if (selectedWeight) {
    const match = options.find((item) => item.weight === selectedWeight);
    if (match) return match.price;
  }
  return options[0].price;
}

export function formatWeightOptions(options: WeightPriceOption[]): string {
  return options
    .map((item) => `${item.weight.trim()}=${Math.round(item.price * 100) / 100}`)
    .join(',');
}

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function isTestProduct(product: Product): boolean {
  const name = product.product_name?.toLowerCase() || '';
  const image = product.image_url || '';
  return name.includes('api test') || image.includes('example.com');
}

export function normalizeProducts(products: Product[]): Product[] {
  return products.filter((p) => p && p.product_name && !isTestProduct(p));
}

export function productHref(product: Product): string {
  return `/product?id=${encodeURIComponent(product.product_id)}`;
}
